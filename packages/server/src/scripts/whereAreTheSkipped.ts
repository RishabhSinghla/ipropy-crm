/**
 * Read-only. For the Greenfields sheet: which numbers are NOT the main mobile of any record, yet are
 * already held somewhere else (a second-phone field), which is why the CRM refused to create them.
 * Prints where each one sits. Writes nothing.
 *
 *   DATABASE_URL=… npx tsx src/scripts/whereAreTheSkipped.ts <rows.json>
 */
import { readFileSync } from 'node:fs';
import { db, pool } from '../db/pool.js';
import { registry } from '../core/metadata/registry.js';
import { fieldExpr } from '../core/query/builder.js';
import { identitySql } from '../core/entity/mobileIdentity.js';

type SheetRow = { name: string | null; mobile: string };

function tenDigits(raw: string): string | null {
  let digits = String(raw).replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) digits = digits.slice(2);
  if (digits.length === 11 && digits.startsWith('0')) digits = digits.slice(1);
  return /^[6-9]\d{9}$/.test(digits) ? digits : null;
}

async function main(): Promise<void> {
  const sheet = JSON.parse(readFileSync(process.argv[2]!, 'utf8')) as SheetRow[];
  const nameOf = new Map<string, string | null>();
  for (const row of sheet) { const t = tenDigits(row.mobile); if (t && !nameOf.has(t)) nameOf.set(t, row.name); }
  const tens = [...nameOf.keys()];

  type Hit = { module: string; field: string; id: string; fullName: string | null; ten: string };
  const hits: Hit[] = [];
  for (const name of ['properties', 'associates', 'leads']) {
    const module = await registry.requireModule(name);
    for (const field of module.fields.filter((f) => f.isActive && f.uitype === 'phone')) {
      const expr = identitySql(fieldExpr(field));
      const { rows } = await db.query<{ id: string; full_name: string | null; ten: string }>(
        `SELECT r.id, e.full_name, ${expr} AS ten
         FROM ipy_record r JOIN ${module.tableName.replace(/[^A-Za-z0-9_]/g, '')} e ON e.record_id = r.id
         WHERE r.module_id = $1 AND r.is_deleted = false AND ${expr} = ANY($2::text[])`,
        [module.id, tens],
      );
      for (const row of rows) hits.push({ module: name, field: field.name, id: row.id, fullName: row.full_name, ten: row.ten });
    }
  }

  const heldAsMain = new Set(hits.filter((h) => h.field === 'mobile').map((h) => h.ten));
  const oddOnes = hits.filter((h) => !heldAsMain.has(h.ten));
  const byTen = new Map<string, Hit[]>();
  for (const hit of oddOnes) byTen.set(hit.ten, [...(byTen.get(hit.ten) ?? []), hit]);

  console.log(`sheet numbers: ${tens.length}; held as a main mobile somewhere: ${heldAsMain.size}`);
  console.log(`held ONLY in some other phone field: ${byTen.size}`);
  const tally = new Map<string, number>();
  for (const list of byTen.values()) for (const hit of list) { const k = `${hit.module} / ${hit.field}`; tally.set(k, (tally.get(k) ?? 0) + 1); }
  for (const [key, value] of tally) console.log(`  ${key}: ${value}`);
  console.log('number | sheet name | where it sits (module/field, record name, record id)');
  for (const [ten, list] of byTen) {
    console.log(`${ten} | ${nameOf.get(ten) ?? '-'} | ${list.map((h) => `${h.module}/${h.field} "${h.fullName ?? ''}" ${h.id}`).join('; ')}`);
  }
}

main().then(() => pool.end(), (error) => { console.error(error); void pool.end(); process.exit(1); });
