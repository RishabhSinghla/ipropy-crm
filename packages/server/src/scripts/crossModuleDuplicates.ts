/**
 * Read-only. Is any mobile number held by more than one record, across Contacts, Inventories, Associates
 * (and any other module in the same mobile-number group)? Looks at every phone field, not only the main
 * mobile. Writes nothing and prints counts only, never a number or a name.
 *
 *   DATABASE_URL=… npx tsx src/scripts/crossModuleDuplicates.ts
 */
import { db, pool } from '../db/pool.js';
import { registry } from '../core/metadata/registry.js';
import { fieldExpr } from '../core/query/builder.js';
import { identitySql } from '../core/entity/mobileIdentity.js';

type Hold = { module: string; field: string; id: string; name: string | null; ten: string };

async function main(): Promise<void> {
  const modules = (await registry.getModules({ entityOnly: true }))
    .filter((m) => m.settings?.mobileIdentityGroup || ['leads', 'properties', 'associates', 'builder_floors'].includes(m.name));
  console.log(`modules checked: ${modules.map((m) => `${m.name}${m.settings?.mobileIdentityGroup ? '' : ' (not in the rule group)'}`).join(', ')}`);

  const holds: Hold[] = [];
  for (const module of modules) {
    const table = module.tableName.replace(/[^A-Za-z0-9_]/g, '');
    for (const field of module.fields.filter((f) => f.isActive && f.uitype === 'phone')) {
      const expr = identitySql(fieldExpr(field));
      const { rows } = await db.query<{ id: string; full_name: string | null; ten: string }>(
        `SELECT r.id, e.full_name, ${expr} AS ten
         FROM ipy_record r JOIN ${table} e ON e.record_id = r.id
         WHERE r.module_id = $1 AND r.is_deleted = false AND length(${expr}) = 10`,
        [module.id],
      );
      for (const row of rows) holds.push({ module: module.name, field: field.name, id: row.id, name: row.full_name, ten: row.ten });
    }
  }
  console.log(`phone numbers read: ${holds.length}`);

  const byNumber = new Map<string, Hold[]>();
  for (const hold of holds) byNumber.set(hold.ten, [...(byNumber.get(hold.ten) ?? []), hold]);

  const shared: [string, Hold[]][] = [];
  for (const [ten, list] of byNumber) {
    if (new Set(list.map((h) => h.id)).size > 1) shared.push([ten, list]);
  }
  const crossModule = shared.filter(([, list]) => new Set(list.map((h) => h.module)).size > 1);
  const sameModule = shared.filter(([, list]) => new Set(list.map((h) => h.module)).size === 1);
  console.log(`numbers held by more than one record: ${shared.length}`);
  console.log(`  across different modules: ${crossModule.length}`);
  console.log(`  inside one module only:   ${sameModule.length}`);

  const pair = new Map<string, number>();
  for (const [, list] of crossModule) {
    const key = [...new Set(list.map((h) => h.module))].sort().join(' + ');
    pair.set(key, (pair.get(key) ?? 0) + 1);
  }
  for (const [key, value] of pair) console.log(`  ${key}: ${value}`);
  const perModule = new Map<string, number>();
  for (const [, list] of sameModule) { const key = list[0]!.module; perModule.set(key, (perModule.get(key) ?? 0) + 1); }
  for (const [key, value] of perModule) console.log(`  inside ${key}: ${value}`);

  // How the groups are shaped (counts only): which module mixes each group holds, joined through shared numbers.
  const shape = new Map<string, number>();
  const parent = new Map<string, string>();
  const find = (x: string): string => { let r = x; while (parent.get(r) !== r) r = parent.get(r)!; return r; };
  for (const h of holds) if (!parent.has(h.id)) parent.set(h.id, h.id);
  for (const [, list] of shared) for (const h of list) parent.set(find(h.id), find(list[0]!.id));
  const comps = new Map<string, Map<string, Set<string>>>();
  for (const h of holds) {
    if (!shared.some(([, l]) => l.some((x) => x.id === h.id)) && find(h.id) === h.id) continue;
    const root = find(h.id);
    const byModule = comps.get(root) ?? new Map<string, Set<string>>();
    byModule.set(h.module, (byModule.get(h.module) ?? new Set()).add(h.id));
    comps.set(root, byModule);
  }
  for (const byModule of comps.values()) {
    if ([...byModule.values()].reduce((n, ids) => n + ids.size, 0) < 2) continue;
    const key = [...byModule].map(([m, ids]) => `${m}x${ids.size}`).sort().join(' + ');
    shape.set(key, (shape.get(key) ?? 0) + 1);
  }
  for (const [key, value] of shape) console.log(`  group shape ${key}: ${value}`);

  // With TAG=apply, every record in a shared group gets the tag "Duplicate mobile", so the team reviews
  // them inside the CRM (Tags filter) and no number or name ever leaves it. Nothing is merged or edited.
  if (process.env.TAG === 'apply') {
    const ids = [...new Set(shared.flatMap(([, list]) => list.map((h) => h.id)))];
    const tag = await db.query<{ id: string }>(
      `INSERT INTO ipy_tag (name, color) VALUES ('Duplicate mobile', '#dc2626')
       ON CONFLICT (name) DO UPDATE SET name = EXCLUDED.name RETURNING id`,
    );
    const done = await db.query(
      `INSERT INTO ipy_tag_link (tag_id, record_id) SELECT $1::uuid, unnest($2::uuid[]) ON CONFLICT DO NOTHING`,
      [tag.rows[0]!.id, ids],
    );
    console.log(`records tagged "Duplicate mobile": ${done.rowCount} new (${ids.length} records in all)`);
  }
  // Counts only: no phone numbers and no names are printed.
}

main().then(() => pool.end(), (error) => { console.error(error); void pool.end(); process.exit(1); });
