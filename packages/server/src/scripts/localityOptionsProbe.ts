/** Read-only. Locality dropdown: blank/unused options, and the records held by each locality, biggest first. */
import { db, pool } from '../db/pool.js';
import { countRecordsWithValue } from '../core/metadata/picklists.js';

async function main(): Promise<void> {
  const lists = await db.query<{ id: string; name: string }>(`SELECT id, name FROM ipy_picklist WHERE name ILIKE '%locality%'`);
  for (const list of lists.rows) {
    const values = await db.query<{ value: string; label: string }>(`SELECT value, label FROM ipy_picklist_value WHERE picklist_id = $1`, [list.id]);
    const blank = values.rows.filter((v) => !v.value.trim() || !v.label.trim());
    console.log(`picklist ${list.name}: ${values.rows.length} options; blank value or label: ${blank.length}`);
    const unused: string[] = [];
    const used: { value: string; total: number; byModule: string }[] = [];
    for (const v of values.rows) {
      if (!v.value.trim()) continue;
      const usage = await countRecordsWithValue(list.name, v.value);
      if (usage.total === 0) unused.push(v.value);
      else used.push({ value: v.value, total: usage.total, byModule: usage.byField.map((r) => `${r.module} ${r.count}`).join(', ') });
    }
    used.sort((a, b) => b.total - a.total);
    for (const row of used.slice(0, 30)) console.log(`  LOCALITY ${row.value}: ${row.total} (${row.byModule})`);
    console.log(`  records with a locality in all: ${used.reduce((n, r) => n + r.total, 0)}`);
    console.log(`  options no record uses: ${unused.length}`);
    console.log(`  first unused: ${unused.slice(0, 40).join(' | ')}`);
  }
}
main().then(() => pool.end(), (e) => { console.error(e); void pool.end(); process.exit(1); });
