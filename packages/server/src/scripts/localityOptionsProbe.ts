/** Read-only. How many Locality dropdown options are blank, and how many are used by no record? */
import { db, pool } from '../db/pool.js';
import { countRecordsWithValue } from '../core/metadata/picklists.js';

async function main(): Promise<void> {
  const lists = await db.query<{ id: string; name: string }>(`SELECT id, name FROM ipy_picklist WHERE name ILIKE '%locality%'`);
  for (const list of lists.rows) {
    const values = await db.query<{ value: string; label: string }>(`SELECT value, label FROM ipy_picklist_value WHERE picklist_id = $1`, [list.id]);
    const blank = values.rows.filter((v) => !v.value.trim() || !v.label.trim());
    console.log(`picklist ${list.name}: ${values.rows.length} options; blank value or label: ${blank.length}`);
    const unused: string[] = [];
    for (const v of values.rows) {
      if (!v.value.trim()) continue;
      if ((await countRecordsWithValue(list.name, v.value)).total === 0) unused.push(v.value);
    }
    console.log(`  options no record uses: ${unused.length}`);
    console.log(`  first unused: ${unused.slice(0, 40).join(' | ')}`);
  }
}
main().then(() => pool.end(), (e) => { console.error(e); void pool.end(); process.exit(1); });
