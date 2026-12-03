/**
 * The ready-made charts of each module's dashboard tab. The list is worked out from the module's own
 * fields, so a module without a Source field simply has no Source chart, and every chart it does list
 * must answer.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import request from 'supertest';
import { createApp } from '../../../../src/app.js';
import { registry } from '../../../../src/core/metadata/registry.js';
import { runWidget } from '../../../../src/core/analytics/widgets.js';
import { adminContext, adminEmail, signIn } from '../../fixtures.js';

const KEYS = ['locality', 'contact_type', 'source', 'call_log', 'task', 'lost_reason', 'status', 'agent'];
let app: ReturnType<typeof createApp>;
let token = '';

beforeAll(async () => {
  await registry.warmup();
  app = createApp();
  token = await signIn(app, await adminEmail());
});

const charts = async (module: string) => {
  const res = await request(app).get(`/api/dashboards/modules/${module}`).set('Authorization', `Bearer ${token}`);
  expect(res.status, module).toBe(200);
  return res.body.charts as { key: string; title: string; type: string; config: Record<string, unknown> }[];
};

describe('the dashboard tab of each module', () => {
  for (const module of ['leads', 'properties', 'associates']) {
    it(`${module}: only known charts, always Status and Agent, and every one of them answers`, async () => {
      const list = await charts(module);
      const keys = list.map((c) => c.key);
      expect(keys).toContain('status');
      expect(keys).toContain('agent');
      for (const key of keys) expect(KEYS).toContain(key);
      expect(new Set(keys).size).toBe(keys.length);
      const admin = await adminContext();
      for (const chart of list) {
        const result = await runWidget(admin, chart.type, { ...chart.config, datePreset: 'all_time' });
        expect(result.series ?? result.stages ?? result.stacked, `${module} / ${chart.key}`).toBeDefined();
      }
    });
  }

  it('Contacts has the full set the owner asked for', async () => {
    const keys = (await charts('leads')).map((c) => c.key);
    for (const key of ['status', 'agent', 'source', 'lost_reason', 'task', 'call_log']) expect(keys, key).toContain(key);
  });

  it('an unknown module is a clear refusal', async () => {
    const res = await request(app).get('/api/dashboards/modules/not_a_module').set('Authorization', `Bearer ${token}`);
    expect([400, 404]).toContain(res.status);
  });

  it('needs a signed-in person', async () => {
    const res = await request(app).get('/api/dashboards/modules/leads');
    expect(res.status).toBe(401);
  });
});
