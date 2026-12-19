/**
 * What happened to this customer, read like a WhatsApp chat.
 *
 * **30 September 2026, the owner's prototype:** the middle pane is the
 * conversation — the day in a chip down the middle, the customer's messages
 * on the left, ours on the right in green, calls as small cards you can play,
 * and every change to the record as a quiet line between them. The notes box
 * sits under it (`NoteComposer`, look `dock`), so writing about what is on
 * screen never means leaving it.
 *
 * It reads the same timeline the record page always has (`api.timeline`), so
 * nothing about *what* happened is decided here — only how it looks. Oldest at
 * the top and newest at the bottom, the way every chat reads, and it opens
 * scrolled to the newest.
 */
import { type JSX, type ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { relativeTime, type TimelineEntry } from '@ipropy/shared';
import { Activity, Check, CheckCheck, History, Mail, MessageSquare, Paperclip, Pencil, Trash2, PhoneIncoming, PhoneMissed, PhoneOutgoing, RefreshCw, Sparkles } from 'lucide-react';
import { api } from '../lib/api';
import { toast, useApp } from '../lib/store';
import { cn, looksLikeHtml, sanitiseRichText } from '../lib/utils';
import { Avatar, Skeleton } from './ui';

/** The Summary timeline filters. `all` asks the server for every kind at once. */
const FEED_FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'comment', label: 'Comments' },
  { key: 'call', label: 'Calls' },
  { key: 'audit', label: 'Status changes' },
] as const;
type FeedFilter = typeof FEED_FILTERS[number]['key'] | 'message' | 'attachment' | 'comment_call';

/** The server's page of history. More than this reads as "60+" on the tab. */
export const FEED_LIMIT = 60;

/** `comment_call` is the Comments entry with the call log folded in (22 December 2026, a trial). */
function kindsFor(filter: FeedFilter): string[] | undefined {
  if (filter === 'all') return undefined;
  if (filter === 'comment_call') return ['comment', 'call'];
  return [filter];
}

/** The same question the tab badge asks, so the badge and the stream share one request. */
export function useActivityEntries(module: string, recordId: string, filter: FeedFilter = 'all') {
  return useQuery({
    queryKey: ['timeline', module, recordId, filter],
    queryFn: () => api.timeline(module, recordId, kindsFor(filter)),
    enabled: Boolean(recordId),
    staleTime: 15_000,
  });
}

export function ActivityFeed({ module, recordId, customerName, find = '', filter: given }: {
  module: string;
  recordId: string;
  /** Initials on the customer's own bubbles. */
  customerName: string;
  /** Words typed into the header's search: only entries that mention them. */
  find?: string;
  /** When set, show one kind without drawing the Summary tab's filter chips. */
  filter?: FeedFilter;
}): JSX.Element {
  const [ownFilter, setFilter] = useState<FeedFilter>('all');
  const filter = given ?? ownFilter;
  const { data, isLoading, isError, refetch } = useActivityEntries(module, recordId, filter);
  const entries = useMemo(() => {
    const needle = find.trim().toLocaleLowerCase();
    return [...(data ?? [])]
      .filter((entry) => !needle || `${entry.title} ${entry.body ?? ''} ${entry.actorName ?? ''}`.toLocaleLowerCase().includes(needle))
      .sort((a, b) => new Date(a.at).getTime() - new Date(b.at).getTime());
  }, [data, find]);

  // Open on the newest, the way a chat does — and stay there when a note is posted.
  const bottom = useRef<HTMLDivElement>(null);
  useEffect(() => { bottom.current?.scrollIntoView({ block: 'end' }); }, [entries.length, recordId, filter]);

  return (
    <div className="flex min-h-0 flex-1 flex-col bg-white" data-testid="activity-feed">
      {given === undefined && (
      <div className="flex shrink-0 items-center gap-1 overflow-x-auto border-b border-[var(--border)] bg-white px-3 py-1.5 no-scrollbar" role="group" aria-label="Show in the timeline">
        {FEED_FILTERS.map((option) => (
          <button
            key={option.key}
            type="button"
            aria-pressed={filter === option.key}
            onClick={() => setFilter(option.key)}
            className={cn(
              'shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold transition-colors',
              filter === option.key
                ? 'bg-brand-600 text-white'
                : 'text-slate-600 hover:bg-[var(--surface-muted)] dark:text-slate-300 dark:hover:bg-slate-800',
            )}
          >
            {option.label}
          </button>
        ))}
      </div>
      )}

      {/* Focusable, so the stream can be scrolled from the keyboard — a region
          that scrolls and cannot be reached is one a keyboard user cannot read. */}
      <div className="workspace-activity-canvas min-h-0 flex-1 space-y-3 overflow-y-auto bg-white p-4 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-400" tabIndex={0} role="log" aria-label="Activity">
        {isLoading ? (
          Array.from({ length: 4 }).map((_, index) => <Skeleton key={index} className="h-14 w-2/3" />)
        ) : isError ? (
          <SystemLine>
            Could not load the timeline.{' '}
            <button type="button" className="font-semibold underline" onClick={() => void refetch()}>Try again</button>
          </SystemLine>
        ) : entries.length === 0 ? (
          <div className="py-16 text-center">
            <Activity className="mx-auto h-8 w-8 text-slate-400" />
            <p className="mt-2 text-sm font-semibold text-slate-600 dark:text-slate-300">{find.trim() ? `Nothing mentions “${find.trim()}”` : 'Nothing here yet'}</p>
            <p className="mt-1 text-xs text-muted">{find.trim() ? 'Try other words, or clear the search above.' : 'Notes, messages, calls and changes to this record appear here.'}</p>
          </div>
        ) : (
          entries.map((entry) => (
            /* No day divider any more: every card carries its own date, in
               `clock`, so a note read out of context still says when it was
               written. The chip it replaces is the one the owner was looking at
               on 4 October 2026. */
            <FeedItem key={entry.id} entry={entry} customerName={customerName} module={module} recordId={recordId} />
          ))
        )}
        <div ref={bottom} />
      </div>
    </div>
  );
}

function FeedItem({ entry, customerName, module, recordId }: { entry: TimelineEntry; customerName: string; module: string; recordId: string }): JSX.Element {
  const time = clock(entry.at);
  switch (entry.type) {
    case 'message':
    case 'email': {
      const inbound = entry.meta.direction === 'inbound';
      const status = String(entry.meta.status ?? '');
      return (
        <Bubble
          side={inbound ? 'left' : 'right'}
          tone={inbound ? 'in' : 'out'}
          who={inbound ? customerName : entry.actorName}
          time={time}
          ticks={inbound ? null : status === 'read' ? 'read' : status === 'delivered' ? 'delivered' : 'sent'}
          label={entry.type === 'email' ? <><Mail className="h-3 w-3" /> Email</> : <><MessageSquare className="h-3 w-3" /> Message</>}
        >
          {entry.body || entry.title}
        </Bubble>
      );
    }
    case 'comment':
      return <CommentBubble entry={entry} time={time} module={module} recordId={recordId} />;
    case 'call':
      return <CallCard entry={entry} time={time} />;
    case 'attachment':
      return (
        <Bubble side="left" tone="in" who={entry.actorName} time={time} label={<><Paperclip className="h-3 w-3" /> File</>}>
          {entry.body || entry.title}
        </Bubble>
      );
    default:
      return (
        <div className="flex w-full items-start gap-2 rounded-xl border border-slate-200 bg-white p-3 text-left text-xs text-slate-700 shadow-xs">
          <Avatar name={entry.actorName ?? 'System'} size={28} className="shrink-0" />
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-1.5 border-b border-[var(--border)] pb-1.5 text-[11px]">
              <RefreshCw className="h-3 w-3 shrink-0 text-brand-600" />
              <strong className="truncate">{entry.actorName ?? 'System'}</strong>
              <span className="text-muted">changed the record</span>
              <span className="ml-auto shrink-0 text-muted">{time}</span>
            </p>
            <p className="mt-2 break-words">{entry.body ? <><strong>{entry.title}</strong> · {entry.body}</> : <strong>{entry.title}</strong>}</p>
          </div>
        </div>
      );
  }
}

function Bubble({ side, tone, who, time, ticks = null, label, children }: {
  side: 'left' | 'right';
  tone: 'in' | 'out' | 'note';
  who: string | null;
  time: string;
  ticks?: 'sent' | 'delivered' | 'read' | null;
  label?: ReactNode;
  children: ReactNode;
}): JSX.Element {
  return (
    <div className={cn('flex w-full items-start gap-2', side === 'right' ? 'justify-end' : 'justify-start')}>
      {side === 'left' && <Avatar name={who ?? '?'} size={28} className="shrink-0" />}
      <div className={cn(
        'min-w-0 max-w-[min(85%,48rem)] rounded-2xl border p-3 text-xs shadow-xs',
        side === 'right' ? 'rounded-tr-md border-emerald-200 bg-emerald-50/70 text-slate-800' : 'rounded-tl-md border-slate-200 bg-white text-slate-800',

        /*
          **A note is a plain white card** — the owner, 3 October 2026: *"We
          Want to Highlight comments/Note in the box with rich white
          background, and the update date also will be in new style so that we
          can see date, agent name and Note in easily and simple Manner."* It
          was cream on a cream canvas, which is the one combination that makes
          a card stop reading as a card.
        */
      )}>
        {/*
          Who and when, on one line above the words — for a note, where the
          two facts a reader needs before the sentence are the person and the
          day. A chat bubble keeps its clock in the corner, where every chat
          app puts it.
        */}
        <p className="mb-1.5 flex min-w-0 items-center gap-1.5 border-b border-[var(--border)] pb-1.5 text-[11px]">
          {label && <span className="flex shrink-0 items-center gap-1 text-brand-700">{label}</span>}
          {who && <span className="min-w-0 truncate font-bold text-slate-900">{who}</span>}
          {tone === 'note' && <span className="shrink-0 text-muted">commented</span>}
          <span className="ml-auto shrink-0 font-medium text-muted">{time}</span>
        </p>
        {/* `break-words`: a long number or link with no spaces would otherwise run off the bubble. */}
        <p className="whitespace-pre-wrap break-words leading-relaxed [overflow-wrap:anywhere]">{children}</p>
        {tone !== 'note' && (
          <p className="mt-1 flex items-center justify-end gap-1 text-[10px] text-slate-500 dark:text-slate-400">
            {ticks === 'sent' && <Check className="h-3 w-3" aria-label="Sent" />}
            {ticks === 'delivered' && <CheckCheck className="h-3 w-3" aria-label="Delivered" />}
            {ticks === 'read' && <CheckCheck className="h-3 w-3 text-sky-600" aria-label="Read" />}
          </p>
        )}
      </div>
      {side === 'right' && <Avatar name={who ?? '?'} size={28} className="shrink-0" />}
    </div>
  );
}

/**
 * A comment, editable where it stands by the person who wrote it (or an admin).
 *
 * The owner, 3 October 2026: *"make our notes/comments editable … and on hover
 * show edit versions and what edit was on each message"*. The server has kept
 * every earlier wording since notes became editable (`edit_history`); this puts
 * it on screen. An edited comment says so, and hovering "Edited" lists what it
 * said before and when it changed — an edit is honest when the old words stay
 * readable.
 */
/**
 * A note's own words, however they were written.
 *
 * The Vtiger import carried thousands of notes across **as HTML**, so a note
 * that reads "iska c block me flat h sale ke liye" is stored as `<div><strong>…`
 * and was drawn as a wall of tags with the sentence buried inside it — the
 * owner's screenshot of 3 October 2026. `RecordDetail` has sanitised and
 * rendered these since the import; the activity stream simply never did.
 *
 * Sanitised, never trusted: `sanitiseRichText` is the one place that decides
 * which tags survive, and a second copy of that judgement is the last thing
 * this CRM should grow. Anything that is not HTML is printed as the text it is.
 */
function NoteWords({ text }: { text: string }): JSX.Element {
  if (!looksLikeHtml(text)) return <>{text}</>;
  return <span className="prose-ai block" dangerouslySetInnerHTML={{ __html: sanitiseRichText(text) }} />;
}

function CommentBubble({ entry, time, module, recordId }: { entry: TimelineEntry; time: string; module: string; recordId: string }): JSX.Element {
  const me = useApp((s) => s.user);
  const queryClient = useQueryClient();
  const commentId = typeof entry.meta.commentId === 'string' ? entry.meta.commentId : null;
  const history = Array.isArray(entry.meta.editHistory) ? entry.meta.editHistory as { body: string; at: string }[] : [];
  const mayEdit = Boolean(commentId && me && (me.id === entry.actorId || me.isAdmin));
  // Deleting is admins only by default (the owner, 3 October 2026); the server decides, this only hides the button.
  const mayDelete = Boolean(commentId && me && (me.isAdmin || me.capabilities?.includes('comments.delete')));
  const [draft, setDraft] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const incoming = String(entry.meta.direction ?? '').toLocaleLowerCase() === 'inbound';

  const save = async (): Promise<void> => {
    if (!commentId || draft === null || !draft.trim()) return;
    setSaving(true);
    try {
      await api.editComment(module, recordId, commentId, draft.trim());
      setDraft(null);
      setBeforeRewrite(null);
      await queryClient.invalidateQueries({ queryKey: ['timeline', module, recordId] });
    } catch (err) {
      toast.error('Could not save the comment', (err as Error).message);
    } finally {
      setSaving(false);
    }
  };

  /*
    Rewrite with AI while editing, the same More detail rewrite the notes box
    offers (the owner, 1 October 2026). It goes into the edit box, not onto the
    comment: nothing is saved until Save, and Undo puts their words back.
  */
  const [rewriting, setRewriting] = useState(false);
  const [beforeRewrite, setBeforeRewrite] = useState<string | null>(null);
  const rewrite = async (): Promise<void> => {
    if (!draft?.trim()) return;
    setRewriting(true);
    try {
      const answer = await api.rewriteNote(draft.trim());
      if (!answer.rewritten) toast.info('Only tidied', answer.reason === 'no_answer' ? 'The AI did not answer just now — try again.' : 'AI rewriting is not available, so only spacing and capitals were tidied.');
      setBeforeRewrite(draft);
      setDraft(answer.note);
    } catch (err) {
      toast.error('Could not rewrite that', (err as Error).message);
    } finally {
      setRewriting(false);
    }
  };

  const remove = async (): Promise<void> => {
    if (!commentId || !window.confirm('Delete this comment for everybody? This cannot be undone.')) return;
    try {
      await api.deleteComment(module, recordId, commentId);
      await queryClient.invalidateQueries({ queryKey: ['timeline', module, recordId] });
    } catch (err) {
      toast.error('Could not delete the comment', (err as Error).message);
    }
  };

  const label = (
    <>
      <MessageSquare className="h-3 w-3" /> Comment
      {history.length > 0 && <EditedMarker history={history} current={entry.body ?? ''} />}
    </>
  );

  return (
    <div className="group/comment relative">
      <Bubble side={incoming ? 'left' : 'right'} tone="note" who={entry.actorName} time={time} label={label}>
        {draft === null ? <NoteWords text={entry.body || entry.title} /> : (
          <span className="block">
            <textarea
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) { event.preventDefault(); void save(); }
                if (event.key === 'Escape') setDraft(null);
              }}
              aria-label="Edit this comment"
              autoFocus
              rows={Math.min(8, Math.max(2, draft.split('\n').length))}
              className="input w-72 max-w-full resize-y p-2 text-xs"
            />
            <span className="mt-1.5 flex flex-wrap items-center justify-end gap-1.5">
              <button
                type="button"
                onClick={() => void rewrite()}
                disabled={rewriting || saving || !draft.trim()}
                title="Rewrite it with more detail — nothing is saved until you press Save"
                className="mr-auto inline-flex items-center gap-1 rounded px-1.5 py-1 text-[11px] font-semibold text-brand-700 transition hover:bg-brand-50 disabled:opacity-50 dark:text-brand-300 dark:hover:bg-slate-700"
              >
                <Sparkles className="h-3.5 w-3.5" />
                {rewriting ? 'Rewriting…' : 'Rewrite with AI'}
              </button>
              {beforeRewrite !== null && (
                <button type="button" className="btn-secondary btn-sm" onClick={() => { setDraft(beforeRewrite); setBeforeRewrite(null); }}>Undo</button>
              )}
              <button type="button" className="btn-secondary btn-sm" onClick={() => { setDraft(null); setBeforeRewrite(null); }} disabled={saving}>Cancel</button>
              <button type="button" className="btn-primary btn-sm" onClick={() => void save()} disabled={saving || !draft.trim()}>
                {saving ? 'Saving…' : 'Save'}
              </button>
            </span>
          </span>
        )}
      </Bubble>
      {(mayEdit || mayDelete) && draft === null && (
        <span className="absolute -top-2 right-1 flex gap-1 opacity-0 transition focus-within:opacity-100 group-hover/comment:opacity-100">
          {mayEdit && (
            <button
              type="button"
              onClick={() => setDraft(entry.body ?? '')}
              title="Edit this comment"
              aria-label="Edit this comment"
              className="rounded-full border border-slate-200 bg-white p-1 text-slate-600 shadow-xs hover:text-brand-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
            >
              <Pencil className="h-3 w-3" />
            </button>
          )}
          {mayDelete && (
            <button
              type="button"
              onClick={() => void remove()}
              title="Delete this comment"
              aria-label="Delete this comment"
              className="rounded-full border border-slate-200 bg-white p-1 text-slate-600 shadow-xs hover:text-red-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
            >
              <Trash2 className="h-3 w-3" />
            </button>
          )}
        </span>
      )}
    </div>
  );
}

/** "Edited", and on hover (or focus) every earlier wording, oldest first. */
function EditedMarker({ history, current }: { history: { body: string; at: string }[]; current: string }): JSX.Element {
  return (
    <span className="group/edited relative ml-1 font-normal">
      <button type="button" className="inline-flex items-center gap-0.5 text-slate-500 underline decoration-dotted underline-offset-2 dark:text-slate-400" aria-label={`Edited ${history.length} time${history.length === 1 ? '' : 's'} — show earlier versions`}>
        <History className="h-3 w-3" /> Edited
      </button>
      <span
        role="tooltip"
        className="popover invisible absolute bottom-full right-0 z-20 mb-1 w-72 max-w-[80vw] space-y-2 p-2.5 text-left opacity-0 transition group-focus-within/edited:visible group-focus-within/edited:opacity-100 group-hover/edited:visible group-hover/edited:opacity-100"
      >
        <span className="block text-[10px] font-bold uppercase tracking-wide text-muted">Earlier versions</span>
        {history.map((version, index) => (
          <span key={`${version.at}-${index}`} className="block border-l-2 border-slate-200 pl-2 dark:border-slate-600">
            <span className="block text-[10px] text-muted">
              Version {index + 1} · changed {new Date(version.at).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}
            </span>
            <span className="block whitespace-pre-wrap break-words text-[11px] font-normal text-slate-700 line-through decoration-slate-400/70 dark:text-slate-200">{version.body}</span>
          </span>
        ))}
        <span className="block border-l-2 border-brand-400 pl-2">
          <span className="block text-[10px] text-muted">Now</span>
          <span className="block whitespace-pre-wrap break-words text-[11px] font-normal text-slate-800 dark:text-slate-100">{current}</span>
        </span>
      </span>
    </span>
  );
}

/** A call as a small centred card, with its recording when there is one. */
function CallCard({ entry, time }: { entry: TimelineEntry; time: string }): JSX.Element {
  const direction = String(entry.meta.direction ?? '');
  const Icon = direction === 'missed' ? PhoneMissed : direction === 'inbound' ? PhoneIncoming : PhoneOutgoing;
  const callId = typeof entry.meta.callId === 'string' ? entry.meta.callId : null;
  const hasRecording = Boolean(entry.meta.recordingUrl) && callId;
  return (
    <div className="w-full rounded-xl border border-slate-200 bg-white p-3 text-left shadow-xs">
      <div className="flex items-start gap-3">
        <Avatar name={String(entry.actorName ?? 'Call')} size={28} className="shrink-0" />
        <span className={cn(
          'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg',
          direction === 'missed' ? 'bg-red-50 text-red-600 dark:bg-red-950 dark:text-red-300' : 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-300',
        )}>
          <Icon className="h-4 w-4" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex min-w-0 items-center gap-1.5 text-xs">
            <strong className="min-w-0 truncate text-slate-900">{entry.actorName ?? 'Team member'}</strong>
            <span className="shrink-0 text-muted">· {entry.title}</span>
            <span className="ml-auto shrink-0 text-muted">{time}</span>
          </span>
          {entry.body && <span className="block truncate text-[11px] text-slate-600 dark:text-slate-300">{entry.body}</span>}
        </span>
      </div>
      {/* Loaded only when somebody presses play — a day of recordings is megabytes. */}
      {hasRecording && <audio className="mt-2 h-8 w-full" controls preload="none" src={api.recordingUrl(callId!)} />}
    </div>
  );
}

function SystemLine({ children }: { children: ReactNode }): JSX.Element {
  return (
    <div className="flex justify-start">
      <p className="flex max-w-full items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-left text-xs text-slate-700 shadow-xs dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
        {children}
      </p>
    </div>
  );
}

/**
 * When this happened — the full date, in the card header.
 *
 * **4 October 2026, the owner, with a screenshot of the stream:** *"the Note
 * date are separate from comment/note box, we want to see note/comment date in
 * same box of comment/note just like agent name and updated time, please put it
 * perfectly display."*
 *
 * The date used to live in a chip down the middle of the feed, one per day, so
 * a note read "Rahul Kumar · 4:12 pm" and the only way to know *which* 4:12 pm
 * was to scroll up until a chip came into view. A note is a thing somebody
 * comes back to on its own; it has to say its own date.
 *
 * Every entry carries its complete date, including today's date and year.
 */
function clock(at: string): string {
  const when = new Date(at);
  if (Number.isNaN(when.getTime())) return relativeTime(at);
  const time = when.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' });
  const day = when.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
  return `${day}, ${time}`;
}
