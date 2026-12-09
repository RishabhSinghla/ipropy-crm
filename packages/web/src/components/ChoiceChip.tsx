import type { JSX, ReactNode } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { cn } from '../lib/utils';
import { Dropdown } from './ui';

/**
 * A chip that opens a short list of choices when clicked — New (Today,
 * Yesterday, This week, This month) and Visits (Today, Tomorrow, Overdue,
 * Upcoming). One component so the two behave the same: click to open, pick
 * one to narrow the list, pick it again or "Show all" to undo.
 */
export function ChoiceChip<T extends string>({
  label, title, choices, active, count, choiceCounts, busy, onPick, buttonClass, countClass, testId, icon,
}: {
  label: string;
  title: string;
  choices: { key: T; label: string }[];
  active: T | null;
  /** The number beside the label: the chosen option's, or the first option's when none is chosen. */
  count: number;
  /** Exact totals for each menu choice, calculated with the other active filters retained. */
  choiceCounts?: Partial<Record<T, number>>;
  busy?: boolean;
  onPick: (key: T | null) => void;
  buttonClass: (on: boolean) => string;
  countClass: (on: boolean) => string;
  testId?: string;
  /** When given, the chip is this icon alone; the words move to its tooltip and its accessible name. */
  icon?: ReactNode;
}): JSX.Element {
  const on = active !== null;
  const chosenLabel = choices.find((choice) => choice.key === active)?.label;
  return (
    <Dropdown
      align="left"
      className="w-44"
      trigger={(
        <button
          type="button"
          className={buttonClass(on)}
          aria-pressed={on}
          aria-busy={busy}
          aria-label={icon ? (chosenLabel ? `${label}: ${chosenLabel}` : label) : undefined}
          title={icon && chosenLabel ? `${title} — ${chosenLabel}` : title}
          data-testid={testId}
        >
          {icon ?? (
            <>
              <span>{chosenLabel ? `${label}: ${chosenLabel}` : label}</span>
              <ChevronDown className="h-3 w-3 opacity-60" aria-hidden="true" />
            </>
          )}
        </button>
      )}
    >
      {(close) => (
        <div className="py-1" role="menu" aria-label={title}>
          <div className="flex items-center justify-between border-b border-[var(--border)] px-3 py-1.5 text-xs text-muted" role="presentation">
            <span>Matching records</span>
            <span className={cn('font-semibold tabular-nums', countClass(on))}>{count.toLocaleString('en-IN')}</span>
          </div>
          {choices.map((choice) => (
            <button
              key={choice.key}
              type="button"
              role="menuitemradio"
              aria-checked={choice.key === active}
              onClick={() => { onPick(choice.key === active ? null : choice.key); close(); }}
              className={cn(
                'flex w-full items-center justify-between gap-2 px-3 py-1.5 text-left text-sm transition-colors hover:bg-slate-50 dark:hover:bg-slate-800',
                /* Its own text colour, always: in the main toolbar this list
                   would otherwise inherit the bar's white and vanish on the
                   white panel — *"text not showing in Drop-down"*. */
                choice.key === active ? 'font-semibold text-brand-700 dark:text-brand-300' : 'text-slate-700 dark:text-slate-200',
              )}
            >
              <span>{choice.label}</span>
              <span className="ml-auto flex items-center gap-2 tabular-nums">
                <span className="text-xs text-slate-500 dark:text-slate-400">{choiceCounts?.[choice.key]?.toLocaleString('en-IN') ?? '—'}</span>
                {choice.key === active && <Check className="h-3.5 w-3.5" />}
              </span>
            </button>
          ))}
          {on && (
            <button
              type="button"
              onClick={() => { onPick(null); close(); }}
              className="mt-1 w-full border-t border-[var(--border)] px-3 py-1.5 text-left text-xs text-muted hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              Show all
            </button>
          )}
        </div>
      )}
    </Dropdown>
  );
}
