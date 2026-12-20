/**
 * Blank the follow-up date on every record whose follow-up is already overdue, in the modules named.
 *
 *   npm run followups:clear -- properties associates           # look only: counts per module
 *   npm run followups:clear -- properties associates --apply   # write
 *
 * "Overdue" is what the Task queue means: a follow-up date before today, today being the date in India.
 * Only the date is blanked. Nothing else on the record changes, not even "recently updated", so lists keep
 * their order, and no workflow is triggered. Each old date is kept in `ipy_cleared_followup` first, so this
 * can be undone. One transaction: a failure leaves the database exactly as it was.
 */
import { db, pool, transaction } from '../db/pool.js';
import { registry } from '../core/metadata/registry.js';

const TIMEZONE = 'Asia/Kolkata';

/** Where a module keeps its follow-up date: a real column, or a key inside custom_fields (admin-made fields). */
function dateExpr(storage: string, column: string): string {
  return storage === 'column'
    ? `e.${column}::date`
    : `(CASE WHEN e.custom_fields ->> '${column}' ~ '^\\d{4}-\\d{2}-\\d{2}' THEN left(e.custom_fields ->> '${column}', 10)::date END)`;
}
function blankSet(storage: string, column: string): string {
  return storage === 'column' ? `${column} = NULL` : `custom_fields = custom_fields - '${column}'`;
}

async function main(): Promise<void> {
  const names = process.argv.slice(2).filter((arg) => !arg.startsWith('--'));
  const apply = process.argv.includes('--apply');
  if (names.length === 0) throw new Error('Usage: clearOverdueFollowUps <module>... [--apply]');
  const today = (await db.queryOne<{ d: string }>(`SELECT (now() AT TIME ZONE $1)::date::text AS d`, [TIMEZONE]))!.d;
  console.log(`today in India: ${today}`);

  const targets: { name: string; table: string; storage: string; column: string }[] = [];
  for (const name of names) {
    const module = await registry.getModule(name);
    if (!module) throw new Error(`Unknown module '${name}'`);
    // The same way the Task queue finds it: by column first, then by a name that reads "next follow up".
    const field = registry.fieldPlaying(module, 'next_followup_at')
      ?? module.fields.find((f) => /next.*follow.*up/i.test(f.name));
    if (!field) throw new Error(`${name} has no follow-up date field to clear.`);
    const table = module.tableName.replace(/[^A-Za-z0-9_]/g, '');
    const column = field.columnName.replace(/[^A-Za-z0-9_]/g, '');
    const row = await db.queryOne<{ n: number }>(
      `SELECT count(*)::int AS n FROM ${table} e JOIN ipy_record r ON r.id = e.record_id
        WHERE r.is_deleted = false AND ${dateExpr(field.storage, column)} < $1::date`, [today]);
    targets.push({ name, table, storage: field.storage, column });
    console.log(`${name}: follow-up field "${field.name}" (${field.storage})`);
    console.log(`${name}: ${row?.n ?? 0} overdue follow-ups`);
  }
  if (!apply) { console.log('looked only. Add --apply to write.'); return; }

  await transaction(async (tx) => {
    await tx.query(`CREATE TABLE IF NOT EXISTS ipy_cleared_followup (
      module TEXT NOT NULL, record_id UUID NOT NULL, old_date DATE NOT NULL, cleared_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      PRIMARY KEY (module, record_id))`);
    for (const t of targets) {
      await tx.query(
        `INSERT INTO ipy_cleared_followup (module, record_id, old_date)
         SELECT $1, e.record_id, ${dateExpr(t.storage, t.column)} FROM ${t.table} e JOIN ipy_record r ON r.id = e.record_id
          WHERE r.is_deleted = false AND ${dateExpr(t.storage, t.column)} < $2::date
         ON CONFLICT DO NOTHING`, [t.name, today]);
      const done = await tx.query(
        `UPDATE ${t.table} e SET ${blankSet(t.storage, t.column)} FROM ipy_record r
          WHERE r.id = e.record_id AND r.is_deleted = false AND ${dateExpr(t.storage, t.column)} < $1::date`, [today]);
      console.log(`${t.name}: cleared ${done.rowCount}`);
    }
  });
  for (const t of targets) {
    const left = await db.queryOne<{ n: number }>(
      `SELECT count(*)::int AS n FROM ${t.table} e JOIN ipy_record r ON r.id = e.record_id
        WHERE r.is_deleted = false AND ${dateExpr(t.storage, t.column)} < $1::date`, [today]);
    console.log(`${t.name}: overdue left ${left?.n}`);
  }
}

main().then(() => pool.end()).catch(async (err) => { console.error(err.message ?? err); await pool.end(); process.exit(1); });
