/**
 * The date dropdown on every dashboard chart. A preset is a named half-open range [from, to) of real
 * instants, worked out in the business's own timezone so a lead added at 11pm still counts as "today"
 * for the rep who added it. Weeks start on Monday.
 */
export const DATE_PRESETS = [
  { key: 'today', label: 'Today' },
  { key: 'yesterday', label: 'Yesterday' },
  { key: 'this_week', label: 'This week' },
  { key: 'last_week', label: 'Last week' },
  { key: 'this_month', label: 'This month' },
  { key: 'last_month', label: 'Last month' },
  { key: 'this_year', label: 'This year' },
  { key: 'all_time', label: 'All time' },
] as const;

export type DatePreset = (typeof DATE_PRESETS)[number]['key'];

export function isDatePreset(value: unknown): value is DatePreset {
  return DATE_PRESETS.some((p) => p.key === value);
}

/** Minutes the zone is ahead of UTC at this instant. */
function offsetMinutes(at: Date, timeZone: string): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric',
  }).formatToParts(at);
  const get = (type: string) => Number(parts.find((p) => p.type === type)!.value);
  const asIfUtc = Date.UTC(get('year'), get('month') - 1, get('day'), get('hour'), get('minute'), get('second'));
  return Math.round((asIfUtc - at.getTime()) / 60_000);
}

/** The instant at which the calendar date (y, m, d) begins in the zone. `d` may overflow into other months. */
function startOfLocalDay(year: number, month: number, day: number, timeZone: string): Date {
  const wallClock = Date.UTC(year, month, day);
  const guess = new Date(wallClock - offsetMinutes(new Date(wallClock), timeZone) * 60_000);
  return new Date(wallClock - offsetMinutes(guess, timeZone) * 60_000);
}

export interface DateRange { from: string; to: string }

/** null means "no limit" (All time). */
export function dateRangeFor(preset: DatePreset, now: Date = new Date(), timeZone = 'Asia/Kolkata'): DateRange | null {
  if (preset === 'all_time') return null;
  const local = new Date(now.getTime() + offsetMinutes(now, timeZone) * 60_000);
  const y = local.getUTCFullYear();
  const m = local.getUTCMonth();
  const d = local.getUTCDate();
  const sinceMonday = (local.getUTCDay() + 6) % 7;
  const at = (year: number, month: number, day: number) => startOfLocalDay(year, month, day, timeZone).toISOString();
  switch (preset) {
    case 'today': return { from: at(y, m, d), to: at(y, m, d + 1) };
    case 'yesterday': return { from: at(y, m, d - 1), to: at(y, m, d) };
    case 'this_week': return { from: at(y, m, d - sinceMonday), to: at(y, m, d - sinceMonday + 7) };
    case 'last_week': return { from: at(y, m, d - sinceMonday - 7), to: at(y, m, d - sinceMonday) };
    case 'this_month': return { from: at(y, m, 1), to: at(y, m + 1, 1) };
    case 'last_month': return { from: at(y, m - 1, 1), to: at(y, m, 1) };
    case 'this_year': return { from: at(y, 0, 1), to: at(y + 1, 0, 1) };
  }
}
