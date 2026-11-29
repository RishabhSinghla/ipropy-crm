/**
 * Import the Greenfields floor sheet (owner's rules, 29 November 2026).
 *
 *   DATABASE_URL=… npx tsx src/scripts/importGfFloors.ts <rows.json>          # look only, writes nothing
 *   DATABASE_URL=… npx tsx src/scripts/importGfFloors.ts <rows.json> --apply  # write
 *
 * The one key is the mobile number (last ten digits). For each row:
 *   - found in Inventories  -> update that record
 *   - found in Associates   -> update only
 *   - found in Contacts     -> move it to Inventories, then update
 *   - found nowhere         -> create it in Inventories, status New
 * "Fill" fields (name, size, category, floor, portion, facing, house no.) are written only when the
 * record's own value is blank. "Set" fields (locality, assigned to, contact type) always overwrite.
 * Bedrooms and status of an existing record are never touched.
 *
 * Everything goes through recordService, so each change is validated and audited. `ipy_gf_import_log`
 * remembers what happened to each record so it can be traced or undone.
 */
import { readFileSync } from 'node:fs';
import { db, pool } from '../db/pool.js';
import { loadUser } from '../middleware/auth.js';
import { registry } from '../core/metadata/registry.js';
import {
  createRecord, getRecord, moveRecord, updateRecord, type ServiceContext,
} from '../core/entity/recordService.js';

type SheetRow = {
  name: string | null; mobile: string; size: number | null; floor: string | null; portion: string | null;
  facing: string | null; house: string | null;
};

const LOCALITY = 'Greenfields Colony';
const CATEGORY = 'Builder Floor';
const CONTACT_TYPE = 'Seller';
const SIZE_UNIT = 'Sq. Yd.';

/** Words in the sheet that are not spelled like the CRM's own dropdown. Anything else must match exactly. */
const FLOOR_WORDS: Record<string, string> = {
  '1st Floor': '1st', '2nd Floor': '2nd', '3rd Floor': '3rd', '4th Floor': '4th',
};
const PORTION_WORDS: Record<string, string> = { 'Single Unit (Lift)': 'Single (Lift)' };

/** Field names for each module. Contacts and Associates call the same facts by slightly different names. */
const FIELDS: Record<string, { house: string; portion: string }> = {
  properties: { house: 'unit_number', portion: 'portion_type' },
  associates: { house: 'unit_no', portion: 'portion' },
  leads: { house: 'unit_no', portion: 'portion' },
};

function tenDigits(raw: string): string | null {
  let digits = String(raw).replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) digits = digits.slice(2);
  if (digits.length === 11 && digits.startsWith('0')) digits = digits.slice(1);
  return /^[6-9]\d{9}$/.test(digits) ? digits : null;
}

const blank = (value: unknown): boolean => value === null || value === undefined || value === '' || (Array.isArray(value) && value.length === 0);

async function main(): Promise<void> {
  const file = process.argv[2];
  const apply = process.argv.includes('--apply');
  if (!file) throw new Error('Usage: importGfFloors <rows.json> [--apply]');
  const all = JSON.parse(readFileSync(file, 'utf8')) as SheetRow[];
  const limit = Number(process.env.GF_LIMIT) || all.length;
  const sheet = all.slice(0, limit);
  const started = Date.now();

  const admin = await db.queryOne<{ id: string }>(`SELECT id FROM ipy_user WHERE is_admin AND is_active AND deleted_at IS NULL ORDER BY created_at LIMIT 1`);
  const deepak = await db.queryOne<{ id: string }>(
    `SELECT id FROM ipy_user WHERE first_name = 'Deepak' AND last_name = 'Goswami' AND is_active AND deleted_at IS NULL`,
  );
  if (!admin || !deepak) throw new Error('Could not find the admin or Deepak Goswami');
  const user = await loadUser(admin.id);
  if (!user) throw new Error('Admin user would not load');
  const ctx: ServiceContext = { user, subordinateIds: [], groupIds: [], system: true, source: 'gf_floor_import' };

  // Which dropdown words this CRM actually has.
  const options = async (picklist: string): Promise<Set<string>> => new Set((await db.query<{ value: string }>(
    `SELECT v.value FROM ipy_picklist_value v JOIN ipy_picklist p ON p.id = v.picklist_id WHERE p.name = $1 AND v.is_active`, [picklist],
  )).rows.map((r) => r.value));
  const known = {
    floor: await options('floor'), portion: await options('portion_type'), facing: await options('facing'),
    category: await options('category'), locality: await options('locality'), contact: await options('contact_type'),
    status: await options('property_status'),
  };
  for (const [label, set, word] of [['locality', known.locality, LOCALITY], ['category', known.category, CATEGORY],
    ['contact type', known.contact, CONTACT_TYPE], ['status', known.status, 'New']] as const) {
    if (!set.has(word)) throw new Error(`The ${label} dropdown has no "${word}"`);
  }

  // Words in the sheet that the dropdown does not have yet are added as new options (owner's yes, 29 Nov 2026),
  // before any record is written, so every record can then be saved with them.
  const wanted: [string, Set<string>, (row: SheetRow) => string | null][] = [
    ['floor', known.floor, (row) => (row.floor ? (FLOOR_WORDS[row.floor] ?? row.floor) : null)],
    ['portion_type', known.portion, (row) => (row.portion ? (PORTION_WORDS[row.portion] ?? row.portion) : null)],
    ['facing', known.facing, (row) => row.facing],
  ];
  for (const [picklist, set, pick] of wanted) {
    const missing = [...new Set(sheet.map(pick).filter((word): word is string => Boolean(word) && !set.has(word as string)))];
    for (const word of missing) {
      console.log(`${apply ? 'adding' : 'would add'} "${word}" to the ${picklist} dropdown`);
      if (apply) {
        await db.query(
          `INSERT INTO ipy_picklist_value (picklist_id, value, label, sequence, is_active)
           SELECT p.id, $2, $2, COALESCE((SELECT max(sequence) FROM ipy_picklist_value WHERE picklist_id = p.id), 0) + 1, true
           FROM ipy_picklist p WHERE p.name = $1
           ON CONFLICT DO NOTHING`, [picklist, word],
        );
      }
      set.add(word);
    }
  }

  await registry.requireModule('properties');

  // Every live record that already carries one of these numbers, per module.
  const tens = new Set<string>();
  for (const row of sheet) { const t = tenDigits(row.mobile); if (t) tens.add(t); }
  const found = new Map<string, { module: string; id: string }[]>();
  for (const [module, table] of [['properties', 'ipy_e_properties'], ['associates', 'ipy_e_associates'], ['leads', 'ipy_e_leads']] as const) {
    const { rows } = await db.query<{ id: string; ten: string }>(
      `SELECT r.id, right(regexp_replace(p.mobile, '\\D', '', 'g'), 10) AS ten
       FROM ${table} p JOIN ipy_record r ON r.id = p.record_id
       WHERE r.is_deleted = false AND p.mobile IS NOT NULL
         AND right(regexp_replace(p.mobile, '\\D', '', 'g'), 10) = ANY($1::text[])
       ORDER BY r.created_at`, [[...tens]],
    );
    for (const row of rows) {
      const list = found.get(row.ten) ?? [];
      list.push({ module, id: row.id });
      found.set(row.ten, list);
    }
  }
  const order = ['properties', 'associates', 'leads'];

  if (apply) {
    await db.query(`CREATE TABLE IF NOT EXISTS ipy_gf_import_log (
      record_id UUID NOT NULL, action TEXT NOT NULL, from_module TEXT, mobile TEXT, at TIMESTAMPTZ NOT NULL DEFAULT now())`);
  }

  const count = new Map<string, number>();
  const bump = (key: string, by = 1): void => { count.set(key, (count.get(key) ?? 0) + by); };
  const unmapped = new Map<string, number>();
  const notAnOption = (what: string, value: string): void => { const k = `${what}: ${value}`; unmapped.set(k, (unmapped.get(k) ?? 0) + 1); };
  const failures: string[] = [];
  const createdThisRun = new Map<string, string>();

  let done = 0;
  const handle = async (row: SheetRow): Promise<void> => {
    if (++done % 500 === 0) console.log(`... ${done} of ${sheet.length} rows`);
    const ten = tenDigits(row.mobile);
    if (!ten) { bump('skipped: mobile is not a valid 10-digit number'); return; }

    // The sheet's words, translated to this CRM's dropdown words.
    const floor = row.floor ? (FLOOR_WORDS[row.floor] ?? row.floor) : null;
    const portion = row.portion ? (PORTION_WORDS[row.portion] ?? row.portion) : null;
    const facing = row.facing ?? null;
    const usable = {
      floor: floor && known.floor.has(floor) ? floor : null,
      portion: portion && known.portion.has(portion) ? portion : null,
      facing: facing && known.facing.has(facing) ? facing : null,
    };
    if (floor && !usable.floor) notAnOption('floor', floor);
    if (portion && !usable.portion) notAnOption('portion', portion);
    if (facing && !usable.facing) notAnOption('facing', facing);

    const matches = (found.get(ten) ?? []).slice();
    const already = createdThisRun.get(ten);
    if (already) matches.unshift({ module: 'properties', id: already });
    matches.sort((a, b) => order.indexOf(a.module) - order.indexOf(b.module));
    const target = matches[0];

    try {
      if (!target) {
        bump('created in Inventories');
        const values: Record<string, unknown> = {
          full_name: row.name || null, mobile: ten, preferred_locations: LOCALITY, category: CATEGORY,
          assigned_to: deepak.id, contact_type: CONTACT_TYPE, status: 'New',
        };
        if (row.size) { values.area_size = row.size; values.area_size_unit = SIZE_UNIT; }
        if (usable.floor) values.floor = usable.floor;
        if (usable.portion) values.portion_type = usable.portion;
        if (usable.facing) values.facing = usable.facing;
        if (row.house) values.unit_number = row.house;
        if (!row.name) bump('created with no name in the sheet');
        if (!apply) return;
        let made;
        try {
          made = await createRecord(ctx, 'properties', values, { skipWorkflow: true });
        } catch (error) {
          if (row.name || !/required/i.test(String((error as Error).message))) throw error;
          made = await createRecord(ctx, 'properties', { ...values, full_name: 'Name not given' }, { skipWorkflow: true });
        }
        createdThisRun.set(ten, made.id);
        await db.query(`INSERT INTO ipy_gf_import_log (record_id, action, mobile) VALUES ($1,'created',$2)`, [made.id, ten]);
        return;
      }

      bump(`found in ${target.module}`);
      if (matches.length > 1) bump('found in more than one module (the first one in the rule order is used)');
      let module = target.module;
      let id = target.id;
      if (module === 'leads') {
        bump('moved from Contacts to Inventories');
        if (apply) {
          const moved = await moveRecord(ctx, 'leads', id, 'properties');
          await db.query(`INSERT INTO ipy_gf_import_log (record_id, action, from_module, mobile) VALUES ($1,'moved',$2,$3)`, [moved.id, 'leads', ten]);
          id = moved.id;
          module = 'properties';
        } else {
          module = 'properties';
        }
      } else if (apply) {
        await db.query(`INSERT INTO ipy_gf_import_log (record_id, action, from_module, mobile) VALUES ($1,'updated',$2,$3)`, [id, module, ten]);
      }

      // In a look-only run a Contact has not been moved yet, so it is read as the Contacts record it still is.
      const readModule = target.module === 'leads' && !apply ? 'leads' : module;
      const names = FIELDS[readModule]!;
      const now = (await getRecord(ctx, readModule, id, { withDisplay: false })).values;
      const patch: Record<string, unknown> = {};
      const fillIfBlank = (field: string, value: unknown, label: string): void => {
        if (!blank(value) && blank(now[field])) { patch[field] = value; bump(`filled blank ${label}`); }
      };
      fillIfBlank('full_name', row.name, 'name');
      if (row.size && blank(now.area_size)) { patch.area_size = row.size; patch.area_size_unit = SIZE_UNIT; bump('filled blank size'); }
      fillIfBlank('category', CATEGORY, 'category');
      fillIfBlank('floor', usable.floor, 'floor');
      fillIfBlank(names.portion, usable.portion, 'portion');
      fillIfBlank('facing', usable.facing, 'facing');
      fillIfBlank(names.house, row.house, 'house no.');
      if (now.preferred_locations !== LOCALITY) { patch.preferred_locations = LOCALITY; bump('locality set'); }
      if (now.assigned_to !== deepak.id) { patch.assigned_to = deepak.id; bump('assigned to Deepak Goswami (changed)'); }
      if (now.contact_type !== CONTACT_TYPE) { patch.contact_type = CONTACT_TYPE; bump('contact type set to Seller'); }
      if (Object.keys(patch).length === 0) { bump('nothing to change'); return; }
      if (apply) await updateRecord(ctx, module, id, patch, { skipWorkflow: true });
    } catch (error) {
      failures.push(`${ten}: ${String((error as Error).message).slice(0, 160)}`);
      bump('FAILED rows');
    }
  };

  // Rows run side by side in a few lanes. A number always goes to the same lane, so two rows with
  // the same mobile still run one after the other.
  const LANES = Number(process.env.GF_LANES) || 6;
  const lanes: SheetRow[][] = Array.from({ length: LANES }, () => []);
  for (const row of sheet) {
    const ten = tenDigits(row.mobile) ?? '0';
    lanes[Number(ten.slice(-4)) % LANES]!.push(row);
  }
  await Promise.all(lanes.map(async (lane) => { for (const row of lane) await handle(row); }));

  console.log(apply ? '=== APPLIED ===' : '=== LOOK ONLY (nothing written) ===');
  console.log(`rows in the sheet: ${sheet.length} (took ${Math.round((Date.now() - started) / 1000)}s)`);
  for (const [key, value] of [...count.entries()].sort()) console.log(`  ${key}: ${value}`);
  if (unmapped.size) {
    console.log('values that are not an option in this CRM (left blank on those records):');
    for (const [key, value] of [...unmapped.entries()].sort((a, b) => b[1] - a[1])) console.log(`  ${key}  x${value}`);
  }
  if (failures.length) { console.log(`first failures (${failures.length} in all):`); failures.slice(0, 15).forEach((line) => console.log(`  ${line}`)); }
}

main().then(() => pool.end(), (error) => { console.error(error); void pool.end(); process.exit(1); });
