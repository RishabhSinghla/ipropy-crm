/**
 * Owner, 30 December 2026: every agent may move their own record between Contacts, Inventories and
 * Associates without an admin. The right is a per-profile switch, so the promise is that no ordinary
 * profile ships without it, and that an agent without admin rights really can do the move.
 */
import { describe, expect, it } from 'vitest';
import { db } from '../../src/db/pool.js';
import { invalidatePermissions } from '../../src/core/permissions/index.js';
import { registry } from '../../src/core/metadata/registry.js';
import { recordService } from '../../src/core/entity/recordService.js';
import { SEEDED, contextFor, leadInput } from './fixtures.js';

const CAP = 'records.move_between_modules';

describe('every agent may move their own record', () => {
  it('every profile holds the move right', async () => {
    const without = await db.query<{ name: string }>(
      `SELECT name FROM ipy_profile WHERE NOT (capabilities @> $1::jsonb)`, [JSON.stringify(CAP)]);
    expect(without.rows.map((r) => r.name)).toEqual([]);
  });

  it('a Sales Executive (not an admin) moves a contact of their own into Inventories', async () => {
    await registry.warmup();
    /*
      Production's Sales Executive profile may view, create and edit all three modules (read off production,
      30 December 2026); the demo seed is stricter on Inventories. Match production so the move itself is what
      this test exercises, and put the seed back afterwards.
    */
    const before = await db.query(
      `SELECT pm.profile_id, pm.module_id, pm.can_view, pm.can_create, pm.can_edit
         FROM ipy_profile_module_perm pm JOIN ipy_profile p ON p.id = pm.profile_id
         JOIN ipy_module m ON m.id = pm.module_id
        WHERE p.name = 'Sales Executive' AND m.name IN ('properties','associates')`);
    await db.query(
      `UPDATE ipy_profile_module_perm pm SET can_view = true, can_create = true, can_edit = true
         FROM ipy_profile p, ipy_module m
        WHERE p.id = pm.profile_id AND m.id = pm.module_id AND p.name = 'Sales Executive' AND m.name IN ('properties','associates')`);
    invalidatePermissions();
    const ctx = await contextFor(SEEDED.executiveA);
    expect(ctx.user.isAdmin).toBe(false);
    const mine = await recordService.createRecord(ctx, 'leads', leadInput());
    try {
      const moved = await recordService.moveRecord(ctx, 'leads', mine.id, 'properties');
      expect(moved.module).toBe('properties');
    } finally {
      for (const r of before.rows as { profile_id: string; module_id: string; can_view: boolean; can_create: boolean; can_edit: boolean }[]) {
        await db.query(
          `UPDATE ipy_profile_module_perm SET can_view = $3, can_create = $4, can_edit = $5 WHERE profile_id = $1 AND module_id = $2`,
          [r.profile_id, r.module_id, r.can_view, r.can_create, r.can_edit]);
      }
      invalidatePermissions();
    }
  });
});
