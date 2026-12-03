/**
 * Read-only. Why does one agent see another agent's records? Counts and role names only: no customer data.
 *   DATABASE_URL=… AGENT="Shikha Jha" npx tsx src/scripts/whoSeesWhat.ts
 */
import { db, pool } from '../db/pool.js';
import { loadUser } from '../middleware/auth.js';
import { registry } from '../core/metadata/registry.js';
import { buildScopeContext, hasCapability, hierarchyVisibleOwnerIds } from '../core/permissions/index.js';

async function main(): Promise<void> {
  await registry.warmup();
  const name = process.env.AGENT ?? '';
  const row = await db.queryOne<{ id: string }>(`SELECT id FROM ipy_user WHERE trim(first_name || ' ' || last_name) ILIKE $1 AND deleted_at IS NULL`, [name]);
  if (!row) throw new Error('agent not found');
  const user = await loadUser(row.id);
  if (!user) throw new Error('cannot load');
  const ctx = await buildScopeContext(user);
  const role = await db.queryOne<{ name: string; path: string[] }>(`SELECT name, path FROM ipy_role WHERE id=$1`, [user.roleId]);
  const chain = role ? (await db.query<{ name: string }>(`SELECT name FROM ipy_role WHERE id = ANY($1::uuid[])`, [role.path])).rows.map((r) => r.name) : [];
  console.log(`admin: ${user.isAdmin}; role: ${role?.name}; roles above (incl. own): ${chain.join(' > ')}`);
  for (const cap of ['records.view_all', 'records.view_lower_hierarchy', 'records.view_upper_hierarchy', 'records.view_same_hierarchy']) console.log(`  ${cap}: ${await hasCapability(user, cap)}`);
  const org = await db.query<{ module: string; access: string }>(`SELECT m.name AS module, s.access FROM ipy_module_sharing s JOIN ipy_module m ON m.id=s.module_id`);
  console.log(`org default sharing: ${org.rows.map((r) => `${r.module}=${r.access}`).join(', ')}`);
  const rules = await db.query(`SELECT m.name AS module, sr.from_type, sr.to_type, sr.access, sr.is_active FROM ipy_sharing_rule sr JOIN ipy_module m ON m.id=sr.module_id`);
  console.log(`sharing rules in the CRM: ${rules.rows.length}`);
  for (const r of rules.rows) console.log(`  ${r.module}: from ${r.from_type} to ${r.to_type} (${r.access}) active=${r.is_active}`);
  const hier = await hierarchyVisibleOwnerIds(ctx, 'leads');
  console.log(`people her hierarchy settings let her read: ${hier.length}; people under her: ${ctx.subordinateIds.length}; groups she is in: ${ctx.groupIds.length}`);
  const n = async (sql: string, p: unknown[]) => (await db.queryOne<{ c: number }>(sql, p))!.c;
  const base = `FROM ipy_record r WHERE r.module_name='leads' AND r.is_deleted=false`;
  console.log(`contacts she owns: ${await n(`SELECT count(*)::int c ${base} AND r.owner_id=$1`, [user.id])}`);
  console.log(`owned by others but created by her: ${await n(`SELECT count(*)::int c ${base} AND r.owner_id<>$1 AND r.created_by=$1`, [user.id])}`);
  console.log(`owned by others but shared with her record by record: ${await n(`SELECT count(*)::int c ${base} AND r.owner_id<>$1 AND EXISTS (SELECT 1 FROM ipy_record_share rs WHERE rs.record_id=r.id AND rs.subject_id=$1)`, [user.id])}`);
  console.log(`owned by people in her hierarchy: ${await n(`SELECT count(*)::int c ${base} AND r.owner_id=ANY($1::uuid[])`, [hier])}`);
}
main().then(() => pool.end(), (e) => { console.error(e); void pool.end(); process.exit(1); });
