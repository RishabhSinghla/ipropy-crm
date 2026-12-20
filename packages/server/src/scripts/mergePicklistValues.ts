/**
 * Merge several dropdown options into one: every record holding an old option is pointed at the
 * kept one, the old options are deleted, and a tombstone keeps the seed from putting them back.
 *
 *   npm run picklists:merge -- locality "Ashoka Enclave" "Ashoka Enclave I" "Ashoka Enclave II"          # look only
 *   npm run picklists:merge -- locality "Ashoka Enclave" "Ashoka Enclave I" "Ashoka Enclave II" --apply  # write
 *
 * The first value after the dropdown is the one that stays. Which records held which old option is
 * written to `ipy_merged_picklist_value` first, because a merge is otherwise impossible to undo.
 * One transaction: a failure leaves the database exactly as it was. The running server keeps the
 * dropdown in memory, so the old options leave the screen after the next deploy or restart.
 */
import { db, pool, transaction } from '../db/pool.js';
import {
  countRecordsWithValue, fieldsUsingPicklist, matchExpr, replaceValueInRecords, valueUsedInCode,
} from '../core/metadata/picklists.js';

async function main(): Promise<void> {
  const [name, keep, ...oldValues] = process.argv.slice(2).filter((arg) => !arg.startsWith('--'));
  const apply = process.argv.includes('--apply');
  if (!name || !keep || oldValues.length === 0) throw new Error('Usage: mergePicklistValues <picklist> "<value to keep>" "<old value>"... [--apply]');
  if (oldValues.includes(keep)) throw new Error('The value to keep cannot also be one to merge away.');

  const picklist = await db.queryOne<{ id: string }>(`SELECT id FROM ipy_picklist WHERE name = $1`, [name]);
  if (!picklist) throw new Error(`Unknown picklist '${name}'`);
  const kept = await db.queryOne(`SELECT 1 FROM ipy_picklist_value WHERE picklist_id = $1 AND value = $2`, [picklist.id, keep]);
  if (!kept) throw new Error(`The option to keep, "${keep}", does not exist in '${name}'.`);

  const counts = new Map<string, number>();
  for (const old of [keep, ...oldValues]) {
    const exists = await db.queryOne(`SELECT 1 FROM ipy_picklist_value WHERE picklist_id = $1 AND value = $2`, [picklist.id, old]);
    const usage = await countRecordsWithValue(name, old);
    counts.set(old, usage.total);
    console.log(`"${old}"${old === keep ? ' (kept)' : ''}: option exists ${Boolean(exists)}, records ${usage.total}${usage.byField.length ? ` (${usage.byField.map((f) => `${f.module} ${f.count}`).join(', ')})` : ''}`);
    const inCode = valueUsedInCode(name, old);
    if (inCode && old !== keep) throw new Error(`"${old}" is named in code (${inCode}); not merging it.`);
    if (old !== keep && !exists) throw new Error(`"${old}" is not an option of '${name}'.`);
  }
  if (!apply) { console.log('looked only. Add --apply to write.'); return; }

  await transaction(async (tx) => {
    await tx.query(`CREATE TABLE IF NOT EXISTS ipy_merged_picklist_value (
      picklist TEXT NOT NULL, old_value TEXT NOT NULL, new_value TEXT NOT NULL, module TEXT NOT NULL, field TEXT NOT NULL,
      record_id UUID NOT NULL, merged_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      PRIMARY KEY (picklist, old_value, field, record_id))`);
    for (const old of oldValues) {
      for (const use of await fieldsUsingPicklist(name)) {
        await tx.query(
          `INSERT INTO ipy_merged_picklist_value (picklist, old_value, new_value, module, field, record_id)
           SELECT $2, $1, $5, $3, $4, record_id FROM ${use.tableName.replace(/[^A-Za-z0-9_]/g, '')} WHERE ${matchExpr(use)}
           ON CONFLICT DO NOTHING`,
          [old, name, use.module, use.field, keep],
        );
      }
      if ((counts.get(old) ?? 0) > 0) await replaceValueInRecords(name, old, keep, tx);
      await tx.query(`DELETE FROM ipy_picklist_value WHERE picklist_id = $1 AND value = $2`, [picklist.id, old]);
      await tx.query(
        `INSERT INTO ipy_picklist_tombstone (picklist_name, value, had_records, replaced_with)
         VALUES ($1,$2,$3,$4)
         ON CONFLICT (picklist_name, value) DO UPDATE SET deleted_at = now(), had_records = EXCLUDED.had_records, replaced_with = EXCLUDED.replaced_with`,
        [name, old, counts.get(old) ?? 0, keep],
      );
    }
  });
  for (const old of oldValues) console.log(`"${old}": records still holding it ${(await countRecordsWithValue(name, old)).total}`);
  console.log(`"${keep}": records now ${(await countRecordsWithValue(name, keep)).total}`);
}

main().then(() => pool.end()).catch(async (err) => { console.error(err.message ?? err); await pool.end(); process.exit(1); });
