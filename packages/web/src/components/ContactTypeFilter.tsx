import type { JSX } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Check, ChevronDown, Tag } from 'lucide-react';
import type { FilterGroup } from '@ipropy/shared';
import { api } from '../lib/api';
import { cn } from '../lib/utils';
import { ribbonChip } from '../lib/ribbonChipShades';
import { Dropdown } from './ui';

/**
 * Contact type (Buyer, Seller, Dealer ...) in the ribbon, beside the Agent chip: a multiple choice, with the
 * record count beside each type in the dropdown (owner, 10 December 2026). Counts follow the list's other
 * choices but not this one, or ticking one type would zero all the others.
 */
export function ContactTypeFilter({
  module, fieldName, options, view, search, filter, picked, onPick,
}: {
  module: string;
  fieldName: string;
  options: { value: string; label?: string }[];
  view?: string;
  search?: string;
  filter?: FilterGroup;
  picked: string[];
  onPick: (values: string[]) => void;
}): JSX.Element {
  const facet = useQuery({
    queryKey: ['facet', module, fieldName, 'type-counts', view, search, filter],
    queryFn: () => api.facet(module, fieldName, undefined, 50, { view, search, filter }),
    staleTime: 60_000,
  });
  const counts = new Map((facet.data?.values ?? []).map((row) => [row.value, row.count]));
  const label = (value: string): string => options.find((option) => option.value === value)?.label || value;
  // A type somebody picked once and an admin later removed still shows, so it can be cleared.
  const shown = options.map((option) => option.value);
  const extras = [...counts.keys()].filter((value) => !shown.includes(value));
  const rows = [...shown, ...extras];
  const total = facet.data
    ? [...counts.values()].reduce((sum, count) => sum + count, 0) + (facet.data.blank ?? 0)
    : undefined;
  const on = picked.length > 0;
  const shownText = picked.length === 1 ? label(picked[0]!) : picked.length > 1 ? `${picked.length} types` : 'Contact Type';
  const toggle = (value: string): void => onPick(picked.includes(value) ? picked.filter((item) => item !== value) : [...picked, value]);

  return (
    <Dropdown align="left" className="w-64" trigger={(
      <button
        type="button"
        className={cn(ribbonChip('ctype', on, 'h-6 shrink-0 px-2 text-[10px]'), 'rounded-md')}
        aria-label="Filter by contact type"
        aria-pressed={on}
        data-testid="contact-type-filter"
      >
        <Tag className="h-3 w-3" aria-hidden="true" />
        <span className="max-w-24 truncate">{shownText}</span>
        <ChevronDown className="h-3 w-3 opacity-60" aria-hidden="true" />
      </button>
    )}>
      {() => (
        <div className="max-h-[min(70vh,28rem)] overflow-y-auto p-2 text-xs" aria-label="Contact types">
          <button
            type="button"
            aria-pressed={!on}
            onClick={() => onPick([])}
            className={cn('flex w-full items-center justify-between rounded-md px-2 py-1.5 text-left hover:bg-slate-50 dark:hover:bg-slate-800', !on && 'font-semibold text-brand-700 dark:text-brand-300')}
          >
            <span>All types</span>
            <span className="flex items-center gap-2 text-muted">{total === undefined ? '' : total.toLocaleString('en-IN')}{!on && <Check className="h-3 w-3" />}</span>
          </button>
          {rows.map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={picked.includes(value)}
              onClick={() => toggle(value)}
              className={cn('flex w-full items-center justify-between rounded-md px-2 py-1.5 text-left hover:bg-slate-50 dark:hover:bg-slate-800', picked.includes(value) && 'font-semibold text-brand-700 dark:text-brand-300')}
            >
              <span className="truncate">{label(value)}</span>
              <span className="flex items-center gap-2 text-muted">{(counts.get(value) ?? 0).toLocaleString('en-IN')}{picked.includes(value) && <Check className="h-3 w-3" />}</span>
            </button>
          ))}
        </div>
      )}
    </Dropdown>
  );
}
