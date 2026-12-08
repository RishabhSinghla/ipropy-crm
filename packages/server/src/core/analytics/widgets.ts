/**
 * Widget query engine.
 *
 * One function turns a WidgetConfig (module + aggregate + groupBy + filter)
 * into a result, so dashboards and the AI's data tools share the same code
 * path and the same permission scoping.
 */
import { dateRangeFor, isDatePreset, type FilterGroup, type WidgetConfig, type WidgetType } from '@ipropy/shared';
import { db, type Tx } from '../../db/pool.js';
import { BadRequestError } from '../../utils/errors.js';
import { registry } from '../metadata/registry.js';
import {
  ENTITY_ALIAS, RECORD_ALIAS, SqlParams, buildWhere, buildSearchClause, fieldExpr,
  quoteIdent, resolveFieldPath, type BuildContext,
} from '../query/builder.js';
import { recordScopeSql, type ScopeContext } from '../permissions/index.js';

export interface WidgetResult {
  type: WidgetType | string;
  title?: string;
  /** scalar widgets */
  value?: number;
  previousValue?: number;
  changePercent?: number;
  target?: number;
  /** series widgets */
  series?: { key: string; label: string; value: number; color?: string | null; secondary?: number }[];
  /** multi-series (stacked) */
  stacked?: { key: string; label: string; segments: { key: string; label: string; value: number; color?: string | null }[] }[];
  /** Why this tile has nothing to show, when that is a state rather than a fault. */
  note?: string;
  /** table/list widgets */
  rows?: Record<string, unknown>[];
  columns?: string[];
  /** funnel */
  stages?: { key: string; label: string; value: number; conversionFromPrevious: number; conversionFromFirst: number }[];
  /** funnel: ordered stage keys, for cumulative "reached this stage or later" drill-through */
  keys?: string[];
  format?: string;
  total?: number;
  meta?: Record<string, unknown>;
}

const AGGREGATES = new Set(['count', 'sum', 'avg', 'min', 'max']);

function aggregateExpr(agg: string, expr: string | null): string {
  if (agg === 'count' || !expr) return 'COUNT(*)::numeric';
  if (!AGGREGATES.has(agg)) throw new BadRequestError(`Unsupported aggregate '${agg}'`);
  return `COALESCE(${agg.toUpperCase()}(${expr}), 0)::numeric`;
}

interface QueryPieces {
  from: string;
  where: string;
  params: SqlParams;
  moduleTable: string;
}

async function baseQuery(
  ctx: ScopeContext,
  moduleName: string,
  filter: WidgetConfig['filter'],
  extraJoins: Map<string, string> = new Map(),
  search?: string,
): Promise<QueryPieces> {
  const module = await registry.requireModule(moduleName);
  const params = new SqlParams();
  const buildCtx: BuildContext = {
    userId: ctx.user.id,
    groupIds: ctx.groupIds,
    subordinateIds: ctx.subordinateIds,
    timezone: ctx.user.timezone,
  };

  const clauses = [
    `${RECORD_ALIAS}.module_id = ${params.add(module.id)}::uuid`,
    `${RECORD_ALIAS}.is_deleted = false`,
    `${RECORD_ALIAS}.archived_at IS NULL`,
  ];

  if (filter) {
    const w = await buildWhere(module, filter, params, buildCtx);
    if (w.sql) clauses.push(w.sql);
    for (const j of w.joins) extraJoins.set(j, j);
  }
  if (search?.trim()) clauses.push(buildSearchClause(search, params, true));

  const scope = await recordScopeSql(ctx, moduleName, params);
  if (scope) clauses.push(scope);

  return {
    from: `FROM ipy_record ${RECORD_ALIAS}
           JOIN ${quoteIdent(module.tableName)} ${ENTITY_ALIAS} ON ${ENTITY_ALIAS}.record_id = ${RECORD_ALIAS}.id
           ${[...extraJoins.values()].join('\n')}`,
    where: `WHERE ${clauses.join(' AND ')}`,
    params,
    moduleTable: module.tableName,
  };
}

export async function runWidget(
  ctx: ScopeContext,
  type: WidgetType | string,
  config: WidgetConfig,
  conn: Tx = db,
): Promise<WidgetResult> {
  // Dashboard configurations are meant to contain field *names*. A handful
  // of older builders persisted field UUIDs instead, which left charts showing
  // UUIDs or failing to resolve after a metadata refresh. Accept both shapes
  // on read so existing dashboards immediately become understandable; all
  // current editors continue to save the canonical names.
  config = withDatePreset(await normaliseConfigFieldNames(config), ctx.user.timezone);
  switch (type) {
    case 'metric':
    case 'gauge':
      return runMetric(ctx, config, conn, type);
    case 'bar':
    case 'pie':
    case 'donut':
    case 'radial':
    case 'leaderboard':
      return runGrouped(ctx, config, conn, type);
    case 'grouped_bar':
      return runStacked(ctx, { ...config, stackBy: config.splitBy ?? config.stackBy }, conn, 'grouped_bar');
    case 'line':
    case 'area':
      return runTimeSeries(ctx, config, conn, type);
    case 'funnel':
      return runFunnel(ctx, config, conn);
    case 'table':
    case 'list':
    case 'tasks':
      return runTable(ctx, config, conn, type);
    case 'inventory_status':
      return runStacked(ctx, config, conn, 'inventory_status');
    case 'pipeline_forecast':
      return runForecast(ctx, config, conn);
    case 'heatmap':
      return runHeatmap(ctx, config, conn);
    // Both are record lists with an opinionated sort, so they run through the
    // same permission-scoped path as `table` rather than reading ipy_audit
    // directly — an audit-backed feed would have to re-derive record
    // visibility per row, and would leak the existence of records the viewer
    // cannot open.
    case 'activity_feed':
      return runTable(ctx, {
        module: 'leads', sortBy: 'last_activity_at', sortDir: 'desc', limit: 12,
        columns: ['status', 'owner_id', 'last_activity_at'],
        ...config,
      }, conn, type);
    case 'calendar':
      return runTable(ctx, {
        module: 'leads', sortBy: 'next_followup_at', sortDir: 'asc', limit: 15,
        columns: ['next_followup_at', 'full_name', 'owner_id', 'status'],
        ...config,
      }, conn, type);
    case 'markdown':
    case 'iframe':
    case 'ai_insights':
      // Purely client-rendered: no data query to run.
      return { type, meta: config as Record<string, unknown> };
    default:
      throw new BadRequestError(`Unknown widget type '${type}'`);
  }
}

/**
 * A chart's own date range. The preset becomes two ordinary conditions on the chart's date field (created
 * date unless the chart says otherwise), so lists, saved views and this engine all read dates one way.
 * A preset that does not exist is refused: ignoring it would show a chart that claims "Today" and counts
 * everything.
 */
function withDatePreset(config: WidgetConfig, timeZone: string | null | undefined): WidgetConfig {
  if (config.datePreset === undefined || config.datePreset === null || config.datePreset === '') return config;
  if (!isDatePreset(config.datePreset)) throw new BadRequestError(`Unknown date range '${String(config.datePreset)}'`);
  const range = dateRangeFor(config.datePreset, new Date(), timeZone || 'Asia/Kolkata');
  if (!range) return config;
  const field = config.dateField || 'created_at';
  const conditions = [
    { field, operator: 'greater_or_equal', value: range.from },
    { field, operator: 'less_than', value: range.to },
  ];
  const filter = config.filter
    ? { logic: 'AND' as const, conditions: [config.filter, ...conditions] }
    : { logic: 'AND' as const, conditions };
  return { ...config, filter } as WidgetConfig;
}

/**
 * Older dashboard builders stored a metadata field id in a few config slots.
 * The current builder has always stored field names.  Accept the older shape
 * at the API boundary too, so the rendered dashboard and its drill-through
 * links agree on the same canonical field names.
 */
export async function normaliseConfigFieldNames(config: WidgetConfig): Promise<WidgetConfig> {
  if (!config.module) return config;
  const module = await registry.requireModule(config.module);
  const resolve = (raw: unknown): unknown => {
    if (typeof raw !== 'string') return raw;
    return module.fields.find((field) => field.name === raw || field.id === raw)?.name ?? raw;
  };
  const normaliseFilter = (filter: FilterGroup | undefined): FilterGroup | undefined => {
    if (!filter) return filter;
    return {
      ...filter,
      conditions: filter.conditions.map((condition) => (
        'conditions' in condition
          ? normaliseFilter(condition as FilterGroup)!
          : { ...condition, field: resolve(condition.field) as string }
      )),
    };
  };
  return {
    ...config,
    groupBy: resolve(config.groupBy) as string | undefined,
    aggregateField: resolve(config.aggregateField) as string | undefined,
    dateField: resolve(config.dateField) as string | undefined,
    sortBy: resolve(config.sortBy) as string | undefined,
    columns: Array.isArray(config.columns) ? config.columns.map(resolve) as string[] : config.columns,
    stages: Array.isArray(config.stages) ? config.stages.map(resolve) as string[] : config.stages,
    stackBy: resolve(config.stackBy) as string | undefined,
    filter: normaliseFilter(config.filter),
  };
}

// ---------------------------------------------------------------------------

async function runMetric(ctx: ScopeContext, config: WidgetConfig, conn: Tx, type: string): Promise<WidgetResult> {
  if (!config.module) throw new BadRequestError('metric widget needs a module');
  const module = await registry.requireModule(config.module);
  const joins = new Map<string, string>();
  const { from, where, params } = await baseQuery(ctx, config.module, config.filter, joins);

  const aggField = config.aggregateField
    ? module.fields.find((f) => f.name === config.aggregateField)
    : null;
  const expr = aggField ? fieldExpr(aggField) : null;
  const agg = config.aggregate ?? 'count';

  const row = await conn.queryOne<{ value: number }>(
    `SELECT ${aggregateExpr(agg, expr)} AS value ${from} ${where}`,
    params.all(),
  );
  const value = Number(row?.value ?? 0);

  const result: WidgetResult = {
    type, value,
    format: config.format ?? (aggField?.uitype === 'currency' ? 'currency' : 'number'),
    target: config.target,
  };

  // Compare against the equivalent window one period back.
  if (config.comparePrevious && config.dateField) {
    const prevFilter = shiftFilterToPreviousPeriod(config.filter, config.dateField);
    if (prevFilter) {
      const prevJoins = new Map<string, string>();
      const prev = await baseQuery(ctx, config.module, prevFilter, prevJoins);
      const prevRow = await conn.queryOne<{ value: number }>(
        `SELECT ${aggregateExpr(agg, expr)} AS value ${prev.from} ${prev.where}`,
        prev.params.all(),
      );
      const previousValue = Number(prevRow?.value ?? 0);
      result.previousValue = previousValue;
      result.changePercent = previousValue === 0
        ? (value > 0 ? 100 : 0)
        : Math.round(((value - previousValue) / previousValue) * 1000) / 10;
    }
  }

  return result;
}

/**
 * Rewrite `this_month` → previous month, `last_n_days` → the n days before that,
 * so the comparison window is genuinely like-for-like.
 */
function shiftFilterToPreviousPeriod(
  filter: WidgetConfig['filter'],
  dateField: string,
): WidgetConfig['filter'] | null {
  if (!filter) return null;
  const now = new Date();
  const clone = JSON.parse(JSON.stringify(filter)) as NonNullable<WidgetConfig['filter']>;
  let changed = false;

  const walk = (group: NonNullable<WidgetConfig['filter']>): void => {
    for (const node of group.conditions) {
      if ('conditions' in node) { walk(node as NonNullable<WidgetConfig['filter']>); continue; }
      const cond = node as { field: string; operator: string; value?: unknown; value2?: unknown };
      if (cond.field !== dateField) continue;
      switch (cond.operator) {
        case 'this_month': {
          const start = new Date(now.getFullYear(), now.getMonth() - 1, 1);
          const end = new Date(now.getFullYear(), now.getMonth(), 1);
          cond.operator = 'between';
          cond.value = start.toISOString();
          cond.value2 = end.toISOString();
          changed = true;
          break;
        }
        case 'this_week': {
          const day = (now.getDay() + 6) % 7;
          const startThis = new Date(now); startThis.setHours(0, 0, 0, 0); startThis.setDate(startThis.getDate() - day);
          const start = new Date(startThis); start.setDate(start.getDate() - 7);
          cond.operator = 'between';
          cond.value = start.toISOString();
          cond.value2 = startThis.toISOString();
          changed = true;
          break;
        }
        case 'this_quarter': {
          const q = Math.floor(now.getMonth() / 3);
          const start = new Date(now.getFullYear(), (q - 1) * 3, 1);
          const end = new Date(now.getFullYear(), q * 3, 1);
          cond.operator = 'between';
          cond.value = start.toISOString();
          cond.value2 = end.toISOString();
          changed = true;
          break;
        }
        case 'this_year': {
          cond.operator = 'between';
          cond.value = new Date(now.getFullYear() - 1, 0, 1).toISOString();
          cond.value2 = new Date(now.getFullYear(), 0, 1).toISOString();
          changed = true;
          break;
        }
        case 'last_n_days': {
          const n = Number(cond.value) || 0;
          const end = new Date(Date.now() - n * 86_400_000);
          const start = new Date(end.getTime() - n * 86_400_000);
          cond.operator = 'between';
          cond.value = start.toISOString();
          cond.value2 = end.toISOString();
          changed = true;
          break;
        }
        default:
          break;
      }
    }
  };
  walk(clone);
  return changed ? clone : null;
}

// ---------------------------------------------------------------------------

async function runGrouped(ctx: ScopeContext, config: WidgetConfig, conn: Tx, type: string): Promise<WidgetResult> {
  if (!config.module || !config.groupBy) throw new BadRequestError('grouped widget needs module and groupBy');
  const module = await registry.requireModule(config.module);
  const joins = new Map<string, string>();
  const grouped = await resolveFieldPath(module, config.groupBy, joins);
  const { from, where, params } = await baseQuery(ctx, config.module, config.filter, joins, config.search);

  const aggField = config.aggregateField ? module.fields.find((f) => f.name === config.aggregateField) : null;
  const expr = aggField ? fieldExpr(aggField) : null;
  const agg = config.aggregate ?? 'count';
  const limit = config.limit ?? 25;

  // The Task chart: a chase date grouped into what a rep acts on, not one bar per calendar day.
  const dayBuckets = config.bucket === 'relative_day';
  const groupExpr = dayBuckets
    ? `(CASE WHEN ${grouped.expr} IS NULL THEN 'none'
             WHEN (${grouped.expr})::date < CURRENT_DATE THEN 'overdue'
             WHEN (${grouped.expr})::date = CURRENT_DATE THEN 'today'
             WHEN (${grouped.expr})::date = CURRENT_DATE + 1 THEN 'tomorrow'
             ELSE 'later' END)`
    : `${grouped.expr}::text`;
  // A dropdown that takes several values (a buyer's preferred localities): each value is its own bar, and a
  // record counts under every value it holds instead of the whole list being one odd label.
  const several = !dayBuckets && grouped.field?.uitype === 'multipicklist';
  const spread = several ? `LEFT JOIN LATERAL jsonb_array_elements_text(COALESCE(${grouped.expr}, '[]'::jsonb)) AS spread(v) ON true` : '';
  const keyExpr = several ? 'spread.v' : groupExpr;
  const res = await conn.query<{ key: string | null; value: number }>(
    `SELECT ${keyExpr} AS key, ${aggregateExpr(agg, expr)} AS value
     ${from} ${spread} ${where}
     GROUP BY 1
     ${dayBuckets ? '' : 'ORDER BY 2 DESC'}
     ${dayBuckets ? '' : `LIMIT ${params.add(limit)}`}`,
    params.all(),
  );
  if (dayBuckets) {
    const order = ['overdue', 'today', 'tomorrow', 'later', 'none'];
    const words: Record<string, string> = { overdue: 'Overdue', today: 'Today', tomorrow: 'Tomorrow', later: 'Later', none: 'No task' };
    const colours: Record<string, string> = { overdue: '#dc2626', today: '#d97706', tomorrow: '#2563eb', later: '#64748b', none: '#94a3b8' };
    const byKey = new Map(res.rows.map((r) => [r.key ?? '', Number(r.value)]));
    const series = order.map((key) => ({ key, label: words[key]!, value: byKey.get(key) ?? 0, color: colours[key] }));
    return { type, series, total: series.reduce((a, b) => a + b.value, 0), format: 'number' };
  }

  // Resolve labels: picklist labels, user names, or referenced record labels.
  const labels = await resolveGroupLabels(conn, grouped, res.rows.map((r) => r.key));

  const series = res.rows.map((r) => ({
    key: r.key ?? '',
    label: labels.get(r.key ?? '')?.label ?? (r.key || '(none)'),
    value: Number(r.value),
    color: labels.get(r.key ?? '')?.color ?? null,
  }));

  return {
    type,
    series,
    total: series.reduce((a, b) => a + b.value, 0),
    format: config.format ?? (aggField?.uitype === 'currency' ? 'currency' : 'number'),
  };
}

async function resolveGroupLabels(
  conn: Tx,
  grouped: Awaited<ReturnType<typeof resolveFieldPath>>,
  keys: (string | null)[],
): Promise<Map<string, { label: string; color?: string | null }>> {
  const out = new Map<string, { label: string; color?: string | null }>();
  const field = grouped.field;
  const clean = keys.filter((k): k is string => Boolean(k));

  if (field?.options?.length) {
    for (const o of field.options) out.set(o.value, { label: o.label, color: o.color });
    return out;
  }

  if (grouped.uitype === 'reference' || grouped.uitype === 'multireference') {
    if (!clean.length) return out;
    const recordIds = clean.filter(isUuid);
    if (!recordIds.length) return out;
    const res = await conn.query<{ id: string; label: string }>(
      `SELECT id, label FROM ipy_record WHERE id = ANY($1::uuid[])`, [recordIds],
    );
    for (const r of res.rows) out.set(r.id, { label: r.label });
  }

  if (grouped.uitype === 'owner' || grouped.uitype === 'user') {
    if (!clean.length) return out;
    const principalIds = clean.filter(isUuid);
    if (!principalIds.length) return out;
    const [users, groups] = await Promise.all([
      conn.query<{ id: string; name: string }>(
        `SELECT id, trim(first_name || ' ' || last_name) AS name FROM ipy_user WHERE id = ANY($1::uuid[])`, [principalIds],
      ),
      conn.query<{ id: string; name: string }>(`SELECT id, name FROM ipy_group WHERE id = ANY($1::uuid[])`, [principalIds]),
    ]);
    for (const r of [...users.rows, ...groups.rows]) out.set(r.id, { label: r.name });
  }

  // Historic custom field metadata was not always accurate about whether an
  // id referred to a CRM record, a user, or a team.  A raw UUID is not useful
  // in a chart, so resolve the remaining UUID-shaped keys defensively.  Values
  // that are not UUIDs are deliberately never sent to uuid[] SQL casts.
  const unresolved = clean.filter((key) => isUuid(key) && !out.has(key));
  if (!unresolved.length) return out;
  const [users, groups, records] = await Promise.all([
    conn.query<{ id: string; name: string }>(
      `SELECT id, trim(first_name || ' ' || last_name) AS name FROM ipy_user WHERE id = ANY($1::uuid[])`, [unresolved],
    ),
    conn.query<{ id: string; name: string }>(`SELECT id, name FROM ipy_group WHERE id = ANY($1::uuid[])`, [unresolved]),
    conn.query<{ id: string; label: string }>(`SELECT id, label FROM ipy_record WHERE id = ANY($1::uuid[])`, [unresolved]),
  ]);
  for (const row of users.rows) out.set(row.id, { label: row.name });
  for (const row of groups.rows) out.set(row.id, { label: row.name });
  for (const row of records.rows) out.set(row.id, { label: row.label });
  return out;
}

function isUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
}

// ---------------------------------------------------------------------------

async function runTimeSeries(ctx: ScopeContext, config: WidgetConfig, conn: Tx, type: string): Promise<WidgetResult> {
  if (!config.module) throw new BadRequestError('time series widget needs a module');
  const module = await registry.requireModule(config.module);
  const dateFieldName = config.dateField ?? 'created_at';
  const joins = new Map<string, string>();
  const dateResolved = await resolveFieldPath(module, dateFieldName, joins);
  const { from, where, params } = await baseQuery(ctx, config.module, config.filter, joins);

  const interval = config.interval ?? 'month';
  const allowed = ['day', 'week', 'month', 'quarter', 'year'];
  if (!allowed.includes(interval)) throw new BadRequestError(`Unsupported interval '${interval}'`);

  const aggField = config.aggregateField ? module.fields.find((f) => f.name === config.aggregateField) : null;
  const expr = aggField ? fieldExpr(aggField) : null;
  const agg = config.aggregate ?? 'count';
  const tzParam = params.add(ctx.user.timezone || 'Asia/Kolkata');

  const res = await conn.query<{ bucket: string; value: number }>(
    `SELECT date_trunc('${interval}', (${dateResolved.expr}) AT TIME ZONE ${tzParam})::date::text AS bucket,
            ${aggregateExpr(agg, expr)} AS value
     ${from} ${where} AND ${dateResolved.expr} IS NOT NULL
     GROUP BY 1
     ORDER BY 1 ASC`,
    params.all(),
  );

  const series = res.rows.map((r) => ({
    key: r.bucket,
    label: formatBucket(r.bucket, interval),
    value: Number(r.value),
  }));

  return {
    type, series,
    total: series.reduce((a, b) => a + b.value, 0),
    format: config.format ?? (aggField?.uitype === 'currency' ? 'currency' : 'number'),
    meta: { interval },
  };
}

function formatBucket(bucket: string, interval: string): string {
  const d = new Date(bucket);
  if (Number.isNaN(d.getTime())) return bucket;
  switch (interval) {
    case 'day': return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });
    case 'week': return `W/c ${d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}`;
    case 'month': return d.toLocaleDateString('en-IN', { month: 'short', year: '2-digit' });
    case 'quarter': return `Q${Math.floor(d.getMonth() / 3) + 1} ${d.getFullYear()}`;
    case 'year': return String(d.getFullYear());
    default: return bucket;
  }
}

// ---------------------------------------------------------------------------

async function runFunnel(ctx: ScopeContext, config: WidgetConfig, conn: Tx): Promise<WidgetResult> {
  if (!config.module || !config.groupBy) throw new BadRequestError('funnel widget needs module and groupBy');
  const grouped = await runGrouped(ctx, { ...config, limit: 100 }, conn, 'funnel');
  const byKey = new Map((grouped.series ?? []).map((s) => [s.key, s]));

  const module = await registry.requireModule(config.module);
  const field = module.fields.find((f) => f.name === config.groupBy);
  const order = config.stages ?? field?.options?.map((o) => o.value) ?? (grouped.series ?? []).map((s) => s.key);

  // A funnel counts everything that reached a stage *or later*, otherwise the
  // "conversion" numbers are nonsense once records move on.
  const cumulative = order.map((key, i) => {
    const reached = order.slice(i).reduce((sum, k) => sum + (byKey.get(k)?.value ?? 0), 0);
    return { key, reached };
  });

  const first = cumulative[0]?.reached ?? 0;
  const stages = cumulative.map((s, i) => {
    const prev = i === 0 ? s.reached : cumulative[i - 1].reached;
    return {
      key: s.key,
      // runGrouped has already resolved the display label — picklist labels,
      // user names, referenced record labels. Re-deriving it from the field's
      // options here only ever worked for dropdowns, so a funnel grouped by a
      // person printed raw uuids. Fall back to options for a configured stage
      // that no record has reached, and to the key only as a last resort.
      label: byKey.get(s.key)?.label ?? field?.options?.find((o) => o.value === s.key)?.label ?? s.key,
      value: s.reached,
      conversionFromPrevious: prev === 0 ? 0 : Math.round((s.reached / prev) * 1000) / 10,
      conversionFromFirst: first === 0 ? 0 : Math.round((s.reached / first) * 1000) / 10,
    };
  });

  return { type: 'funnel', stages, keys: order, total: first, meta: { counted: grouped.total } };
}

// ---------------------------------------------------------------------------

async function runTable(ctx: ScopeContext, config: WidgetConfig, conn: Tx, type: string): Promise<WidgetResult> {
  if (!config.module) throw new BadRequestError('table widget needs a module');
  const { listRecords } = await import('../entity/recordService.js');
  const result = await listRecords(
    { ...ctx, source: 'widget' },
    config.module,
    {
      filter: config.filter,
      view: config.view,
      sortBy: config.sortBy,
      sortDir: config.sortDir,
      pageSize: config.limit ?? 10,
      page: 1,
      columns: config.columns,
    },
    { conn },
  );

  const columns = config.columns ?? [];
  const rows = result.rows.map((r) => ({
    id: r.id,
    module: r.module,
    label: r.label,
    recordNumber: r.recordNumber,
    ...Object.fromEntries(columns.map((c) => [c, r.values[c]])),
    __display: r.display,
  }));

  return { type, rows, columns, total: result.total };
}

// ---------------------------------------------------------------------------

/** Grouped counts split by a second dimension — inventory by project × status. */
async function runStacked(ctx: ScopeContext, config: WidgetConfig, conn: Tx, type: string): Promise<WidgetResult> {
  const stackBy = (config.stackBy as string) ?? 'status';
  /*
    A tile that groups by a field the model no longer has is an empty shelf,
    not a broken dashboard.

    "Stock by Project" groups by `project_name`, which this business removed on
    purpose — it sells builder floors in one area, so a project grouping is
    noise. The tile then answered 400 on every dashboard load, which reads as
    the CRM being broken rather than as a grouping that no longer means
    anything. Same judgement `/api/public/projects` already makes.
  */
  if (!config.module || !config.groupBy) {
    return { type, stacked: [], note: 'This tile groups by a field that no longer exists.' };
  }

  const module = await registry.requireModule(config.module);
  const joins = new Map<string, string>();
  const groupField = await resolveFieldPath(module, config.groupBy, joins);
  const stackField = await resolveFieldPath(module, stackBy, joins);
  const { from, where, params } = await baseQuery(ctx, config.module, config.filter, joins);

  const res = await conn.query<{ gkey: string | null; skey: string | null; value: number }>(
    `SELECT ${groupField.expr}::text AS gkey, ${stackField.expr}::text AS skey, COUNT(*)::numeric AS value
     ${from} ${where}
     GROUP BY 1, 2`,
    params.all(),
  );

  const groupLabels = await resolveGroupLabels(conn, groupField, [...new Set(res.rows.map((r) => r.gkey))]);
  // The second field's values get names the same way the first one's do — people, dropdown labels, referenced
  // records — or a split by "Assigned To" prints user ids instead of agents.
  const stackLabel = await resolveGroupLabels(conn, stackField, [...new Set(res.rows.map((r) => r.skey))]);

  const byGroup = new Map<string, { key: string; label: string; segments: { key: string; label: string; value: number; color?: string | null }[] }>();
  for (const row of res.rows) {
    const gkey = row.gkey ?? '';
    if (!byGroup.has(gkey)) {
      byGroup.set(gkey, { key: gkey, label: groupLabels.get(gkey)?.label ?? (gkey || '(none)'), segments: [] });
    }
    const skey = row.skey ?? '';
    byGroup.get(gkey)!.segments.push({
      key: skey,
      label: stackLabel.get(skey)?.label ?? (skey || '(none)'),
      value: Number(row.value),
      color: stackLabel.get(skey)?.color ?? null,
    });
  }

  const stacked = [...byGroup.values()]
    .sort((a, b) =>
      b.segments.reduce((s, x) => s + x.value, 0) - a.segments.reduce((s, x) => s + x.value, 0))
    .slice(0, config.limit ?? 10);

  return { type, stacked };
}

// ---------------------------------------------------------------------------

/** Weighted pipeline: sum(amount × probability) bucketed by expected close month. */
async function runForecast(ctx: ScopeContext, config: WidgetConfig, conn: Tx): Promise<WidgetResult> {
  const moduleName = config.module ?? 'leads';
  const module = await registry.requireModule(moduleName);
  const amountField = module.fields.find((f) => f.name === (config.aggregateField ?? 'amount'));
  const probField = module.fields.find((f) => f.name === 'probability');
  const closeField = module.fields.find((f) => f.name === (config.dateField ?? 'expected_close_date'));
  if (!amountField || !closeField) throw new BadRequestError('forecast widget needs amount and close date fields');

  const joins = new Map<string, string>();
  const { from, where, params } = await baseQuery(ctx, moduleName, config.filter, joins);
  const tzParam = params.add(ctx.user.timezone || 'Asia/Kolkata');
  const weighted = probField
    ? `SUM(${fieldExpr(amountField)} * COALESCE(${fieldExpr(probField)},0) / 100.0)`
    : `SUM(${fieldExpr(amountField)})`;

  const res = await conn.query<{ bucket: string; weighted: number; gross: number; deals: number }>(
    `SELECT date_trunc('month', (${fieldExpr(closeField)})::timestamptz AT TIME ZONE ${tzParam})::date::text AS bucket,
            COALESCE(${weighted},0)::numeric AS weighted,
            COALESCE(SUM(${fieldExpr(amountField)}),0)::numeric AS gross,
            COUNT(*)::int AS deals
     ${from} ${where} AND ${fieldExpr(closeField)} IS NOT NULL
     GROUP BY 1 ORDER BY 1 ASC LIMIT 12`,
    params.all(),
  );

  return {
    type: 'pipeline_forecast',
    series: res.rows.map((r) => ({
      key: r.bucket,
      label: formatBucket(r.bucket, 'month'),
      value: Math.round(Number(r.weighted)),
      secondary: Math.round(Number(r.gross)),
    })),
    format: 'currency',
    meta: { note: 'Value is probability-weighted; secondary is gross pipeline.' },
  };
}

// ---------------------------------------------------------------------------

/** Day-of-week × hour density — used for "best time to call". */
async function runHeatmap(ctx: ScopeContext, config: WidgetConfig, conn: Tx): Promise<WidgetResult> {
  if (!config.module) throw new BadRequestError('heatmap widget needs a module');
  const module = await registry.requireModule(config.module);
  const dateFieldName = config.dateField ?? 'created_at';
  const joins = new Map<string, string>();
  const dateResolved = await resolveFieldPath(module, dateFieldName, joins);
  const { from, where, params } = await baseQuery(ctx, config.module, config.filter, joins);
  const tzParam = params.add(ctx.user.timezone || 'Asia/Kolkata');

  const res = await conn.query<{ dow: number; hour: number; value: number }>(
    `SELECT EXTRACT(DOW FROM (${dateResolved.expr}) AT TIME ZONE ${tzParam})::int AS dow,
            EXTRACT(HOUR FROM (${dateResolved.expr}) AT TIME ZONE ${tzParam})::int AS hour,
            COUNT(*)::numeric AS value
     ${from} ${where} AND ${dateResolved.expr} IS NOT NULL
     GROUP BY 1,2`,
    params.all(),
  );

  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  return {
    type: 'heatmap',
    series: res.rows.map((r) => ({
      key: `${r.dow}-${r.hour}`,
      label: `${days[r.dow]} ${String(r.hour).padStart(2, '0')}:00`,
      value: Number(r.value),
    })),
    meta: { dimensions: ['dayOfWeek', 'hour'] },
  };
}
