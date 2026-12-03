/**
 * Owner, 3 December 2026: an agent sees only their own records (and those their role hierarchy allows).
 * Typing a record in used to keep it visible to its creator for ever, even after it was handed to somebody
 * else, so other agents' tasks showed in the creator's queue. Now the creator keeps it for a few minutes
 * only, so create-then-assign still works.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { db } from '../../src/db/pool.js';
import { recordService } from '../../src/core/entity/recordService.js';
import { adminContext, authUser, contextFor, SEEDED } from './fixtures.js';

let recordId: string;
const name = `Creator Scope ${Date.now()}`;

beforeAll(async () => {
  const creator = await authUser(SEEDED.executiveA);
  const other = await authUser(SEEDED.executiveB);
  const lead = await recordService.createRecord(await adminContext(), 'leads', { full_name: name, mobile: '9811500077' });
  recordId = lead.id;
  await db.query(`UPDATE ipy_record SET owner_id = $1, created_by = $2 WHERE id = $3`, [other.id, creator.id, recordId]);
});
afterAll(async () => { if (recordId) await db.query(`DELETE FROM ipy_record WHERE id = $1`, [recordId]); });

const sees = async (email: string) =>
  (await recordService.listRecords(await contextFor(email), 'leads', { search: name, pageSize: 50 })).rows.some((r) => r.id === recordId);

describe('a record somebody else owns', () => {
  it('is still the creator\'s for a few minutes, so create-then-assign works', async () => {
    expect(await sees(SEEDED.executiveA)).toBe(true);
  });

  it('is no longer the creator\'s once the grace has passed', async () => {
    await db.query(`UPDATE ipy_record SET created_at = now() - interval '2 hours' WHERE id = $1`, [recordId]);
    expect(await sees(SEEDED.executiveA)).toBe(false);
    await expect(recordService.getRecord(await contextFor(SEEDED.executiveA), 'leads', recordId)).rejects.toThrow();
  });

  it('stays visible to its owner', async () => {
    expect(await sees(SEEDED.executiveB)).toBe(true);
  });
});
