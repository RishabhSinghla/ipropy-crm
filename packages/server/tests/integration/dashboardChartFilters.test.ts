/**
 * What a dashboard chart may be asked, against a real database: a date preset narrows only that chart,
 * a second field splits the bars without changing the total, and an agent's chart counts only what they
 * could list. Every record here carries a unique marker, so nothing depends on what is already stored.
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { db } from '../../src/db/pool.js';
import { registry } from '../../src/core/metadata/registry.js';
import { recordService } from '../../src/core/entity/recordService.js';
import { runWidget } from '../../src/core/analytics/widgets.js';
import { adminContext, authUser, contextFor, SEEDED } from './fixtures.js';

const marker = `ChartCheck${Date.now()}`;
const ids: string[] = [];
let sequence = 0;
const mobile = () => `98${String(Date.now()).slice(-6)}${String(sequence++).padStart(2, '0')}`;
const sum = (series?: { value: number }[]) => (series ?? []).reduce((n, row) => n + row.value, 0);
const marked = { logic: 'AND' as const, conditions: [{ field: 'full_name', operator: 'contains', value: marker }] };

beforeAll(async () => {
  await registry.warmup();
  const admin = await adminContext();
  const owner = await authUser(SEEDED.executiveB);
  for (const [i, ageDays] of [0, 0, 10].entries()) {
    const lead = await recordService.createRecord(admin, 'leads', { full_name: `${marker} ${i}`, mobile: mobile() });
    ids.push(lead.id);
    await db.query(`UPDATE ipy_record SET created_at = now() - ($2::int * interval '1 day'), owner_id = $3 WHERE id = $1`, [lead.id, ageDays, owner.id]);
  }
});
afterAll(async () => { if (ids.length) await db.query(`DELETE FROM ipy_record WHERE id = ANY($1::uuid[])`, [ids]); });

const base = { module: 'leads', aggregate: 'count', groupBy: 'owner_id', dateField: 'created_at', filter: marked } as const;

describe('a chart with its own date range', () => {
  it('Today counts only what was created today', async () => {
    const result = await runWidget(await adminContext(), 'bar', { ...base, datePreset: 'today' });
    expect(sum(result.series)).toBe(2);
  });

  it('All time counts everything, including the older record', async () => {
    const result = await runWidget(await adminContext(), 'bar', { ...base, datePreset: 'all_time' });
    expect(sum(result.series)).toBe(3);
  });

  it('Yesterday finds nothing here, without failing', async () => {
    const result = await runWidget(await adminContext(), 'bar', { ...base, datePreset: 'yesterday' });
    expect(sum(result.series)).toBe(0);
  });

  it('a chart with no preset behaves exactly as it did before', async () => {
    const result = await runWidget(await adminContext(), 'bar', { ...base });
    expect(sum(result.series)).toBe(3);
  });

  it('a preset that does not exist is refused, not ignored', async () => {
    await expect(runWidget(await adminContext(), 'bar', { ...base, datePreset: 'fortnight' })).rejects.toThrow();
  });
});

describe('a grouped bar (a second field splits each bar)', () => {
  it('adds up to the same total as the plain bar', async () => {
    const admin = await adminContext();
    const plain = await runWidget(admin, 'bar', { ...base });
    const leads = await registry.requireModule('leads');
    const split = leads.fields.find((f) => f.isActive && f.uitype === 'picklist' && (f.options?.length ?? 0) > 1)!.name;
    const grouped = await runWidget(admin, 'grouped_bar', { ...base, splitBy: split });
    const groupedTotal = (grouped.stacked ?? []).reduce((n, bar) => n + sum(bar.segments), 0);
    expect(groupedTotal).toBe(sum(plain.series));
    expect((grouped.stacked ?? []).length).toBeGreaterThan(0);
  });
});

describe('a grouped bar split by a person', () => {
  it('names the agents, not their ids', async () => {
    const grouped = await runWidget(await adminContext(), 'grouped_bar', { ...base, groupBy: 'full_name', splitBy: 'owner_id' });
    const labels = (grouped.stacked ?? []).flatMap((bar) => bar.segments.map((segment) => segment.label));
    expect(labels.length).toBeGreaterThan(0);
    for (const label of labels) expect(label).not.toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-/);
  });
});

describe('who a chart counts', () => {
  it('an agent\'s chart covers the records they own, no more', async () => {
    const owner = await contextFor(SEEDED.executiveB);
    const other = await contextFor(SEEDED.executiveA);
    const mine = await runWidget(owner, 'bar', { ...base, datePreset: 'all_time' });
    const theirs = await runWidget(other, 'bar', { ...base, datePreset: 'all_time' });
    expect(sum(mine.series)).toBe(3);
    expect(sum(theirs.series)).toBe(0);
  });

  it('matches the list the same person would see', async () => {
    const owner = await contextFor(SEEDED.executiveB);
    const chart = await runWidget(owner, 'bar', { ...base, datePreset: 'all_time' });
    const list = await recordService.listRecords(owner, 'leads', { search: marker, pageSize: 1 });
    expect(sum(chart.series)).toBe(list.total);
  });
});
