/**
 * "Move to Leads / Inventories / Associates" used to show only for somebody
 * who could both edit AND delete a record, while the server only asks for the
 * move capability plus edit. A Sales Manager without Delete never saw the menu
 * items although the server would have let the move through.
 *
 * The record now carries `can.move`: edit on this record plus the capability,
 * and nothing about delete. The server's own checks in `moveRecord` stay the
 * real enforcement; this only tells the screen what to offer.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import request from 'supertest';
import { createApp } from '../../src/app.js';
import { db } from '../../src/db/pool.js';
import { registry } from '../../src/core/metadata/registry.js';
import { recordService } from '../../src/core/entity/recordService.js';
import { invalidatePermissions } from '../../src/core/permissions/index.js';
import { contextFor, signIn } from './fixtures.js';

const CAP = 'records.move_between_modules';
let app: ReturnType<typeof createApp>;
let token = '';
let profileId = '';
let hadCapability = false;
let leadId = '';

async function setCapability(on: boolean): Promise<void> {
  await db.query(
    `UPDATE ipy_profile
        SET capabilities = (SELECT COALESCE(jsonb_agg(c), '[]'::jsonb)
                              FROM jsonb_array_elements_text(capabilities) c WHERE c <> $2)
                           || CASE WHEN $3::boolean THEN to_jsonb($2::text) ELSE '[]'::jsonb END
      WHERE id = $1`,
    [profileId, CAP, on],
  );
  invalidatePermissions();
}

async function canFor(id: string): Promise<{ move?: boolean; edit: boolean }> {
  const res = await request(app).get(`/api/records/leads/${id}`).set('Authorization', `Bearer ${token}`).expect(200);
  return res.body.can;
}

beforeAll(async () => {
  await registry.warmup();
  app = createApp();
  const user = await db.queryOne<{ email: string; profile_id: string }>(
    `SELECT email, profile_id FROM ipy_user
      WHERE is_admin = false AND password_hash IS NOT NULL AND profile_id IS NOT NULL
      ORDER BY created_at LIMIT 1`);
  profileId = user!.profile_id;
  const row = await db.queryOne<{ has: boolean }>(
    `SELECT capabilities ? $2 AS has FROM ipy_profile WHERE id = $1`, [profileId, CAP]);
  hadCapability = !!row?.has;
  token = await signIn(app, user!.email);
  // A record this person created, so they may edit it whatever their scope.
  const ctx = await contextFor(user!.email);
  const lead = await recordService.createRecord(ctx, 'leads', {
    full_name: `Move menu ${Date.now()}`,
    mobile: String(9811590000 + (Date.now() % 1000)),
  });
  leadId = lead.id;
});

afterAll(async () => {
  await setCapability(hadCapability);
  if (leadId) await db.query(`DELETE FROM ipy_record WHERE id = $1`, [leadId]).catch(() => undefined);
});

describe('can.move on a record', () => {
  it('is true with the move capability and edit access, whatever delete says', async () => {
    await setCapability(true);
    const can = await canFor(leadId);
    expect(can.edit).toBe(true);
    expect(can.move).toBe(true);
  });

  it('is false once the profile loses the move capability', async () => {
    await setCapability(false);
    expect((await canFor(leadId)).move).toBe(false);
  });
});
