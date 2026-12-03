/**
 * The date dropdown on every chart: what "Today", "Yesterday", "This week" ... mean.
 * Weeks start on Monday. Ranges are [from, to) in real instants, worked out in the business's own
 * timezone (India), so a lead added at 11pm is still "today" for the rep who added it.
 */
import { describe, expect, it } from 'vitest';
import { DATE_PRESETS, dateRangeFor } from '@ipropy/shared';

// Wednesday 2 December 2026, 10:00 in India (04:30 UTC).
const now = new Date('2026-12-02T04:30:00Z');
const IST = 'Asia/Kolkata';
const range = (preset: string) => dateRangeFor(preset as never, now, IST);

describe('the date presets every chart offers', () => {
  it('lists them in the order the dropdown shows them', () => {
    expect(DATE_PRESETS.map((p) => p.key)).toEqual([
      'today', 'yesterday', 'this_week', 'last_week', 'this_month', 'last_month', 'this_year', 'all_time',
    ]);
  });

  it('today is the Indian calendar day, not the UTC one', () => {
    expect(range('today')).toEqual({ from: '2026-12-01T18:30:00.000Z', to: '2026-12-02T18:30:00.000Z' });
  });

  it('yesterday is the day before', () => {
    expect(range('yesterday')).toEqual({ from: '2026-11-30T18:30:00.000Z', to: '2026-12-01T18:30:00.000Z' });
  });

  it('this week starts on Monday', () => {
    expect(range('this_week')).toEqual({ from: '2026-11-29T18:30:00.000Z', to: '2026-12-06T18:30:00.000Z' });
  });

  it('last week is the Monday-to-Sunday before', () => {
    expect(range('last_week')).toEqual({ from: '2026-11-22T18:30:00.000Z', to: '2026-11-29T18:30:00.000Z' });
  });

  it('this month and last month', () => {
    expect(range('this_month')).toEqual({ from: '2026-11-30T18:30:00.000Z', to: '2026-12-31T18:30:00.000Z' });
    expect(range('last_month')).toEqual({ from: '2026-10-31T18:30:00.000Z', to: '2026-11-30T18:30:00.000Z' });
  });

  it('this year', () => {
    expect(range('this_year')).toEqual({ from: '2025-12-31T18:30:00.000Z', to: '2026-12-31T18:30:00.000Z' });
  });

  it('all time has no limits at all', () => {
    expect(range('all_time')).toBeNull();
  });

  it('just after midnight in India is already the next day', () => {
    // 00:10 IST on 3 December is still 2 December in UTC.
    const late = dateRangeFor('today', new Date('2026-12-02T18:40:00Z'), IST);
    expect(late?.from).toBe('2026-12-02T18:30:00.000Z');
  });
});
