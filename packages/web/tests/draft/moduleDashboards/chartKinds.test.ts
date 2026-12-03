/**
 * The chart-type switch on every chart. All eight shapes the owner named must be offered, each must
 * turn a chart's question into the right kind of widget, and none may change what is being counted.
 */
import { describe, expect, it } from 'vitest';
import { CHART_KINDS, applyChartKind } from '../../../src/lib/chartKinds';

const question = { module: 'leads', aggregate: 'count', groupBy: 'status', dateField: 'created_at', datePreset: 'this_month' } as const;

describe('chart kinds', () => {
  it('offers every shape the owner asked for', () => {
    expect(CHART_KINDS.map((k) => k.key)).toEqual(['column', 'bar', 'grouped', 'pie', 'donut', 'funnel', 'line', 'radial']);
    for (const kind of CHART_KINDS) expect(kind.label.length).toBeGreaterThan(2);
  });

  it('switching shape never changes the question', () => {
    for (const kind of CHART_KINDS) {
      const { config } = applyChartKind({ ...question }, kind.key, { splitBy: 'owner_id' });
      expect(config.module).toBe('leads');
      expect(config.groupBy).toBe('status');
      expect(config.datePreset).toBe('this_month');
    }
  });

  it('each shape becomes the widget type that draws it', () => {
    const type = (key: string) => applyChartKind({ ...question }, key as never, { splitBy: 'owner_id' }).type;
    expect(type('column')).toBe('bar');
    expect(type('bar')).toBe('leaderboard');
    expect(type('grouped')).toBe('grouped_bar');
    expect(type('pie')).toBe('pie');
    expect(type('donut')).toBe('donut');
    expect(type('funnel')).toBe('funnel');
    expect(type('line')).toBe('line');
    expect(type('radial')).toBe('radial');
  });

  it('a grouped bar needs a second field and says so rather than drawing nonsense', () => {
    expect(() => applyChartKind({ ...question }, 'grouped', {})).toThrow(/second field/i);
  });
});
