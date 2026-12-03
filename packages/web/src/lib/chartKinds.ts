/**
 * The chart-type switch on every dashboard chart: the eight shapes, and what each one asks of the server.
 * Switching a shape never changes the question being asked (module, what is counted, how it is grouped,
 * the date range); only the widget type, and for two shapes one extra setting, change.
 */
import type { WidgetConfig, WidgetType } from '@ipropy/shared';

export type ChartKind = 'column' | 'bar' | 'grouped' | 'pie' | 'donut' | 'funnel' | 'line' | 'radial';

export const CHART_KINDS: { key: ChartKind; label: string; type: WidgetType }[] = [
  { key: 'column', label: 'Column', type: 'bar' },
  { key: 'bar', label: 'Horizontal bar', type: 'leaderboard' },
  { key: 'grouped', label: 'Grouped bar', type: 'grouped_bar' },
  { key: 'pie', label: 'Pie', type: 'pie' },
  { key: 'donut', label: 'Donut', type: 'donut' },
  { key: 'funnel', label: 'Funnel', type: 'funnel' },
  { key: 'line', label: 'Line', type: 'line' },
  { key: 'radial', label: 'Radial', type: 'radial' },
];

/** Time-series buckets that suit the date range: days inside a month, months beyond it. */
function intervalFor(preset: unknown): 'day' | 'month' {
  return preset === 'this_year' || preset === 'all_time' ? 'month' : 'day';
}

export function kindOfType(type: string): ChartKind {
  return CHART_KINDS.find((k) => k.type === type)?.key ?? 'column';
}

export function applyChartKind(
  config: WidgetConfig, kind: ChartKind, options: { splitBy?: string },
): { type: WidgetType; config: WidgetConfig } {
  const found = CHART_KINDS.find((k) => k.key === kind)!;
  if (kind === 'grouped') {
    if (!options.splitBy) throw new Error('A grouped bar needs a second field to split each bar by.');
    return { type: found.type, config: { ...config, splitBy: options.splitBy } };
  }
  if (kind === 'line') return { type: found.type, config: { ...config, interval: intervalFor(config.datePreset) } };
  return { type: found.type, config };
}
