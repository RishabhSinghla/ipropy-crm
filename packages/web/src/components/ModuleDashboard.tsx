/**
 * One module's dashboard tab (owner, 3 December 2026): Locality, Contact Type, Source, Call Log, Task,
 * Lost Reason, Status and Agent, each with its own date range, chart shape, grouping and date field.
 * The questions come from the server (`/api/dashboards/modules/:module`, worked out from the module's own
 * fields); the drawing is the dashboard's existing cards. Choices are kept in this browser, per person.
 */
import { useEffect, useMemo, useRef, useState, type JSX } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ChevronDown } from 'lucide-react';
import { DATE_PRESETS, dateRangeFor, type DashboardWidget, type DatePreset, type FieldMeta, type WidgetConfig } from '@ipropy/shared';
import { api } from '../lib/api';
import { useApp } from '../lib/store';
import { cn } from '../lib/utils';
import { applyChartKind, CHART_KINDS, kindOfType, type ChartKind } from '../lib/chartKinds';
import { WidgetContent } from '../pages/Dashboard';
import { Skeleton } from './ui';

interface Choice { kind?: ChartKind; preset?: DatePreset; dateField?: string; groupBy?: string; splitBy?: string }
type Chart = { key: string; title: string; type: string; config: Record<string, unknown> };

const storeKey = (userId: string | undefined, module: string, chart: string): string => `ipropy.moduleChart.${userId ?? 'anon'}.${module}.${chart}`;
function readChoice(key: string): Choice {
  try { return JSON.parse(localStorage.getItem(key) ?? '{}') as Choice; } catch { return {}; }
}
function saveChoice(key: string, choice: Choice): void {
  try { localStorage.setItem(key, JSON.stringify(choice)); } catch { /* A blocked store only means the choice is not remembered. */ }
}

const DATE_FIELDS = [{ value: 'created_at', label: 'Created' }, { value: 'updated_at', label: 'Updated' }];

/** Fields that make sense to group by: dropdowns, people, and the like. */
function groupable(fields: FieldMeta[]): FieldMeta[] {
  return fields.filter((f) => f.isActive && (f.options?.length || ['owner', 'user', 'boolean'].includes(f.uitype)));
}

function ChartMenu({ label, shown, options, onPick }: {
  label: string; shown: string; options: { value: string; label: string }[]; onPick: (value: string) => void;
}): JSX.Element {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return undefined;
    const away = (event: MouseEvent): void => { if (!box.current?.contains(event.target as Node)) setOpen(false); };
    const escape = (event: KeyboardEvent): void => { if (event.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', away);
    document.addEventListener('keydown', escape);
    return () => { document.removeEventListener('mousedown', away); document.removeEventListener('keydown', escape); };
  }, [open]);
  return (
    <div ref={box} className="relative">
      <button type="button" aria-label={label} aria-haspopup="listbox" aria-expanded={open} onClick={() => setOpen((v) => !v)}
        className="inline-flex max-w-[9rem] items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface-muted)] px-2.5 py-1 text-[11px] font-medium text-[var(--text)] hover:border-brand-400">
        <span className="truncate">{shown}</span><ChevronDown className="h-3 w-3 shrink-0" aria-hidden />
      </button>
      {open && (
        <ul role="listbox" aria-label={label} className="popover absolute right-0 z-30 mt-1 max-h-64 min-w-[10rem] overflow-auto py-1 text-xs">
          {options.map((option) => (
            <li key={option.value} role="option" aria-selected={option.label === shown} tabIndex={0}
              onClick={() => { onPick(option.value); setOpen(false); }}
              onKeyDown={(event) => { if (event.key === 'Enter') { onPick(option.value); setOpen(false); } }}
              className={cn('cursor-pointer px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800', option.label === shown && 'font-semibold text-brand-700 dark:text-brand-300')}>
              {option.label}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** The number a chart adds up to, whatever its shape. */
function totalOf(data: Record<string, unknown> | undefined): number {
  if (!data) return 0;
  const meta = data.meta as { counted?: number } | undefined;
  if (typeof meta?.counted === 'number') return meta.counted;
  const stacked = data.stacked as { segments: { value: number }[] }[] | undefined;
  if (stacked) return stacked.reduce((n, g) => n + g.segments.reduce((m, s) => m + s.value, 0), 0);
  const series = data.series as { value: number }[] | undefined;
  if (series) return series.reduce((n, s) => n + s.value, 0);
  return typeof data.total === 'number' ? data.total : 0;
}

function ModuleChart({ module, chart, groupFields }: { module: string; chart: Chart; groupFields: FieldMeta[] }): JSX.Element {
  const user = useApp((state) => state.user);
  const key = storeKey(user?.id, module, chart.key);
  const [choice, setChoice] = useState<Choice>(() => readChoice(key));
  const change = (patch: Choice): void => { const next = { ...choice, ...patch }; setChoice(next); saveChoice(key, next); };

  const kind = choice.kind ?? kindOfType(chart.type);
  const preset = choice.preset ?? 'all_time';
  const base = chart.config as WidgetConfig;
  const groupBy = choice.groupBy ?? (base.groupBy as string);
  const splitCandidates = groupFields.filter((f) => f.name !== groupBy);
  const splitBy = choice.splitBy ?? splitCandidates.find((f) => f.uitype === 'owner')?.name ?? splitCandidates[0]?.name;
  const canGroup = Boolean(splitBy);

  const asked = useMemo(() => {
    const config = { ...base, groupBy, datePreset: preset, dateField: choice.dateField ?? 'created_at' } as WidgetConfig;
    return applyChartKind(config, kind === 'grouped' && !canGroup ? 'column' : kind, { splitBy });
  }, [base, groupBy, preset, choice.dateField, chart.key, kind, canGroup, splitBy]);

  const { data, isLoading, error } = useQuery({
    queryKey: ['module-chart', module, chart.key, asked.type, asked.config],
    queryFn: () => api.previewWidget(asked.type, asked.config as Record<string, unknown>),
    staleTime: 60_000,
  });

  // The drill-through must carry the date range, or a click would open a bigger list than the bar showed.
  const range = dateRangeFor(preset, new Date(), user?.timezone || 'Asia/Kolkata');
  const field = choice.dateField ?? 'created_at';
  const filter = range
    ? { logic: 'AND' as const, conditions: [
      ...(asked.config.filter ? [asked.config.filter] : []),
      { field, operator: 'greater_or_equal' as const, value: range.from },
      { field, operator: 'less_than' as const, value: range.to },
    ] }
    : asked.config.filter;
  const widget: DashboardWidget = {
    id: `${module}-${chart.key}`, dashboardId: '', type: asked.type, title: chart.title, x: 0, y: 0, w: 4, h: 4, sequence: 0,
    config: { ...asked.config, filter, datePreset: undefined },
  };

  const kindLabel = CHART_KINDS.find((k) => k.key === kind)?.label ?? 'Column';
  const kindOptions = CHART_KINDS.filter((k) => k.key !== 'grouped' || canGroup).map((k) => ({ value: k.key, label: k.label }));
  const groupOptions = groupFields.map((f) => ({ value: f.name, label: f.label }));
  const currentGroup = groupFields.find((f) => f.name === groupBy)?.label;

  return (
    <section data-testid={`module-chart-${chart.key}`} data-chart-kind={kind} data-chart-total={isLoading || error ? '' : String(totalOf(data))}
      className="min-w-0 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3">
      <div className="mb-2 flex flex-wrap items-center gap-1.5">
        <h3 className="mr-auto min-w-0 truncate text-sm font-semibold">{chart.title}</h3>
        <ChartMenu label={`Date range for ${chart.title}`} shown={DATE_PRESETS.find((p) => p.key === preset)!.label}
          options={DATE_PRESETS.map((p) => ({ value: p.key, label: p.label }))} onPick={(value) => change({ preset: value as DatePreset })} />
        <ChartMenu label={`Date field for ${chart.title}`} shown={`By ${DATE_FIELDS.find((d) => d.value === field)?.label ?? 'Created'}`}
          options={DATE_FIELDS.map((d) => ({ value: d.value, label: `By ${d.label}` }))} onPick={(value) => change({ dateField: value })} />
        <ChartMenu label={`Chart type for ${chart.title}`} shown={kindLabel} options={kindOptions} onPick={(value) => change({ kind: value as ChartKind })} />
        {chart.key !== 'task' && chart.key !== 'call_log' && groupOptions.length > 1 && (
          <ChartMenu label={`Group ${chart.title} by`} shown={`Group: ${currentGroup ?? 'field'}`} options={groupOptions} onPick={(value) => change({ groupBy: value })} />
        )}
        {kind === 'grouped' && (
          <ChartMenu label={`Split ${chart.title} by`} shown={`Split: ${splitCandidates.find((f) => f.name === splitBy)?.label ?? 'field'}`}
            options={splitCandidates.map((f) => ({ value: f.name, label: f.label }))} onPick={(value) => change({ splitBy: value })} />
        )}
      </div>
      <div className="h-[340px] min-w-0 [&>.card]:border-0 [&>.card]:p-0 [&>.card]:shadow-none [&>.card>p:first-child]:sr-only">
        {isLoading ? <Skeleton className="h-full w-full" />
          : error ? <p className="p-3 text-xs text-negative">{(error as Error).message}</p>
            : <WidgetContent widget={widget} data={(data ?? {}) as Record<string, unknown>} />}
      </div>
    </section>
  );
}

export default function ModuleDashboard({ module }: { module: string }): JSX.Element {
  const { data, isLoading, error } = useQuery({ queryKey: ['module-charts', module], queryFn: () => api.moduleCharts(module), staleTime: 5 * 60_000 });
  const { data: meta } = useQuery({ queryKey: ['module', module], queryFn: () => api.module(module), staleTime: 5 * 60_000 });
  const groupFields = useMemo(() => groupable(meta?.fields ?? []), [meta]);

  if (isLoading) return <Skeleton className="h-64 w-full" />;
  if (error || !data) return <p className="text-sm text-negative">Could not load these charts{error ? `: ${(error as Error).message}` : '.'}</p>;
  return (
    <div>
      <p className="mb-3 text-xs text-muted">Every chart has its own date range, shape and grouping. Click a bar to open those records.</p>
      <div className="grid min-w-0 gap-4 md:grid-cols-2 2xl:grid-cols-3">
        {data.charts.map((chart) => <ModuleChart key={`${module}-${chart.key}`} module={module} chart={chart} groupFields={groupFields} />)}
      </div>
    </div>
  );
}
