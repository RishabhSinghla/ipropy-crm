/**
 * The Tag icon in the ribbon (owner, 22 December 2026): a dropdown of the module's tags with the
 * number of records each one carries, and picking one narrows the list to it. One tag at a time,
 * the same as the tag cards and the `?tag=` address already did.
 *
 * The count is the tag's own `usage_count`, which the server narrows to live records of this module.
 */
import { type JSX } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Check, Tag } from 'lucide-react';
import { api } from '../lib/api';
import { cn } from '../lib/utils';
import { RIBBON_ICON_LABEL, ribbonIcon } from '../lib/ribbonChipShades';
import { Dropdown } from './ui';

/** Stands in for a tag name in `tagPick` and the `?tag=` address: "records with no tag at all". */
export const UNTAGGED_TAG = '__untagged__';

export function TagFilter({ module, picked, onPick }: {
  module: string;
  picked: string | null;
  onPick: (name: string | null) => void;
}): JSX.Element {
  const { data: tags = [] } = useQuery({
    queryKey: ['tags-ribbon', module],
    queryFn: () => api.tags(module),
    staleTime: 30_000,
  });
  const untagged = useQuery({
    queryKey: ['tags-ribbon-untagged', module],
    queryFn: () => api.list(module, {
      page: 1,
      pageSize: 1,
      filter: { logic: 'AND', conditions: [{ field: 'record_tags', operator: 'is_empty', value: null }] },
    }),
    staleTime: 30_000,
  });
  // Empty `modules` means every module; a tag offered elsewhere is not offered here.
  const offered = tags
    .filter((tag) => tag.modules.length === 0 || tag.modules.includes(module))
    .filter((tag) => tag.usage_count > 0 || tag.name === picked)
    .sort((a, b) => b.usage_count - a.usage_count || a.name.localeCompare(b.name));
  const on = picked !== null;

  return (
    <Dropdown align="right" className="w-64" trigger={(
      <button
        type="button"
        className={ribbonIcon('tag', on)}
        aria-label="Filter by tag"
        title={on ? `Tag: ${picked === UNTAGGED_TAG ? 'Untagged' : picked}` : 'Tag'}
        aria-pressed={on}
        data-testid="tag-filter"
      >
        <Tag className="h-4 w-4" aria-hidden="true" />
        <span className={RIBBON_ICON_LABEL}>Tag</span>
      </button>
    )}>
      {(close) => (
        <div className="max-h-[min(70vh,28rem)] overflow-y-auto p-2 text-xs" aria-label="Tags">
          <button
            type="button"
            aria-pressed={!on}
            onClick={() => { onPick(null); close(); }}
            className={cn('flex w-full items-center justify-between rounded-md px-2 py-1.5 text-left hover:bg-slate-50 dark:hover:bg-slate-800', !on && 'font-semibold text-brand-700 dark:text-brand-300')}
          >
            <span>All records</span>
            {!on && <Check className="h-3 w-3" />}
          </button>
          <button
            type="button"
            aria-pressed={picked === UNTAGGED_TAG}
            onClick={() => { onPick(picked === UNTAGGED_TAG ? null : UNTAGGED_TAG); close(); }}
            className={cn('flex w-full items-center justify-between gap-2 rounded-md px-2 py-1.5 text-left hover:bg-slate-50 dark:hover:bg-slate-800', picked === UNTAGGED_TAG && 'font-semibold text-brand-700 dark:text-brand-300')}
          >
            <span>Untagged</span>
            <span className="flex items-center gap-2 text-muted">{untagged.data ? untagged.data.total.toLocaleString('en-IN') : ''}{picked === UNTAGGED_TAG && <Check className="h-3 w-3" />}</span>
          </button>
          {offered.length === 0 && <p className="px-2 py-2 text-muted">No tags used on this list yet.</p>}
          {offered.map((tag) => (
            <button
              key={tag.id}
              type="button"
              aria-pressed={picked === tag.name}
              onClick={() => { onPick(picked === tag.name ? null : tag.name); close(); }}
              className={cn('flex w-full items-center justify-between gap-2 rounded-md px-2 py-1.5 text-left hover:bg-slate-50 dark:hover:bg-slate-800', picked === tag.name && 'font-semibold text-brand-700 dark:text-brand-300')}
            >
              <span className="flex min-w-0 items-center gap-2">
                <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: tag.color }} aria-hidden="true" />
                <span className="truncate">{tag.name}</span>
              </span>
              <span className="flex items-center gap-2 text-muted">{tag.usage_count.toLocaleString('en-IN')}{picked === tag.name && <Check className="h-3 w-3" />}</span>
            </button>
          ))}
        </div>
      )}
    </Dropdown>
  );
}
