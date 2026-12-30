/**
 * Read-only. For every profile: how many people use it, whether it holds the "move between modules" right,
 * and what it may do on Contacts, Inventories and Associates. Profile names and counts only, no customer data.
 */
import { db, pool } from '../db/pool.js';

async function main(): Promise<void> {
  const profiles = await db.query<{ id: string; name: string; capabilities: unknown; users: number }>(
    `SELECT p.id, p.name, p.capabilities, (SELECT count(*)::int FROM ipy_user u WHERE u.profile_id = p.id AND u.deleted_at IS NULL AND u.is_active) AS users
       FROM ipy_profile p ORDER BY p.name`);
  for (const p of profiles.rows) {
    const caps = Array.isArray(p.capabilities) ? (p.capabilities as string[]) : [];
    const perms = await db.query<{ module: string; v: boolean; c: boolean; e: boolean }>(
      `SELECT m.name AS module, pm.can_view AS v, pm.can_create AS c, pm.can_edit AS e
         FROM ipy_profile_module_perm pm JOIN ipy_module m ON m.id = pm.module_id
        WHERE pm.profile_id = $1 AND m.name IN ('leads','properties','associates') ORDER BY m.name`, [p.id]);
    const have = new Map(perms.rows.map((r) => [r.module, `view ${r.v ? 'Y' : 'n'} create ${r.c ? 'Y' : 'n'} edit ${r.e ? 'Y' : 'n'}`]));
    console.log(`PROFILE "${p.name}": ${p.users} active people; move right: ${caps.includes('records.move_between_modules') ? 'YES' : 'no'}`);
    for (const m of ['leads', 'properties', 'associates']) console.log(`    ${m}: ${have.get(m) ?? 'no row (no access)'}`);
  }
  const noProfile = await db.queryOne<{ n: number }>(`SELECT count(*)::int AS n FROM ipy_user WHERE profile_id IS NULL AND deleted_at IS NULL AND is_active AND NOT is_admin`);
  console.log(`active non-admin people with no profile: ${noProfile?.n}`);
}
main().then(() => pool.end(), (e) => { console.error(e); void pool.end(); process.exit(1); });
