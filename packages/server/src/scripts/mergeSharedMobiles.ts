/**
 * Merge the records that share a mobile number (owner, 3 December 2026), through the CRM's own audited
 * merge (`mergeContactGroup`): every original is archived, nothing is lost.
 *
 *   DATABASE_URL=… npx tsx src/scripts/mergeSharedMobiles.ts            # look: counts only
 *   MERGE=apply MERGE_LIMIT=1 …                                          # merge only the first group
 *   MERGE=apply …                                                        # merge every group
 *
 * Also removes the temporary "Duplicate mobile" tag when applying. Prints counts only, never a number or name.
 */
import { db, pool } from '../db/pool.js';
import { loadUser } from '../middleware/auth.js';
import { registry } from '../core/metadata/registry.js';
import { previewContactMerge, mergeContactGroup, mergeTargetFor } from '../core/entity/contactMerge.js';
import type { ServiceContext } from '../core/entity/recordService.js';

async function main(): Promise<void> {
  await registry.warmup();
  const admin = await db.queryOne<{ id: string }>(`SELECT id FROM ipy_user WHERE is_admin AND is_active AND deleted_at IS NULL ORDER BY created_at LIMIT 1`);
  if (!admin) throw new Error('No administrator found');
  const user = await loadUser(admin.id);
  if (!user) throw new Error('Could not load the administrator');
  const ctx: ServiceContext = { user, subordinateIds: [], groupIds: [], system: true, source: 'duplicate-merge' };

  const { groups, review } = await previewContactMerge(ctx);
  const byTarget = new Map<string, number>();
  for (const g of groups) byTarget.set(String(mergeTargetFor(g.members)), (byTarget.get(String(mergeTargetFor(g.members))) ?? 0) + 1);
  console.log(`groups: ${groups.length}; numbers needing review (not 10-digit mobiles): ${review}`);
  for (const [key, count] of byTarget) console.log(`  merge into ${key}: ${count}`);
  if (process.env.MERGE !== 'apply') return;

  const limit = Number(process.env.MERGE_LIMIT) || groups.length;
  let merged = 0; let skipped = 0; let failed = 0;
  for (const group of groups.slice(0, limit)) {
    if (!mergeTargetFor(group.members)) { skipped++; continue; }
    try { await mergeContactGroup(ctx, group); merged++; }
    catch (error) { failed++; console.log(`  failed: ${(error as Error).message}`); }
  }
  console.log(`merged: ${merged}; left for a person: ${skipped}; failed: ${failed}`);

  const tag = await db.query(`DELETE FROM ipy_tag WHERE name = 'Duplicate mobile'`);
  console.log(`temporary tag removed: ${tag.rowCount}`);
}

main().then(() => pool.end(), (error) => { console.error(error); void pool.end(); process.exit(1); });
