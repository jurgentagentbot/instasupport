'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Icon from './Icon';
import Avatar from './Avatar';
import { Conversation, linearState } from '@/lib/mockData';

// The four pipeline columns, in order, each tied to the DB ticket status it shows.
// (archived tickets never appear on the board — same as the list's default view.)
const COLUMNS: { key: ColumnKey; label: string; status: string }[] = [
  { key: 'new', label: 'New', status: 'open' },
  { key: 'ongoing', label: 'Ongoing', status: 'claimed' },
  { key: 'blocked', label: 'Blocked', status: 'blocked' },
  { key: 'done', label: 'Done', status: 'resolved' },
];

export type ColumnKey = 'new' | 'ongoing' | 'blocked' | 'done';

// Which target columns a card may be dragged to, keyed by its current DB status.
// Kept deliberately simple (mirrors the PRD's allowed-moves table): a New ticket
// must be claimed first (→ Ongoing only), and you can't skip straight from New to
// Done. Dropping anywhere not listed here is a no-op.
const ALLOWED_MOVES: Record<string, ColumnKey[]> = {
  open: ['ongoing'], // New → Ongoing (claim)
  claimed: ['blocked', 'done'], // Ongoing → Blocked / Done
  blocked: ['ongoing', 'done'], // Blocked → Ongoing / Done
  resolved: ['ongoing', 'new'], // Done → re-open (Ongoing / New)
};

// Kanban overview of the queue. It renders the same conversations the list shows
// (already filtered + sorted by the parent), bucketed by ticketStatus. Clicking a
// card opens that ticket in the slide-over drawer; dragging a card to another
// column moves it (onMove), reusing the same claim / resolve / block actions.
function OverflowMenu({ items }: { items: { label: string; onClick: () => void }[] }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    function onDown(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [open]);
  return (
    <div className="mb-overflow" ref={ref}>
      <button className="mb-overflow__btn" title="More options" onClick={() => setOpen((o) => !o)}>
        <svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18">
          <circle cx="5" cy="12" r="2" /><circle cx="12" cy="12" r="2" /><circle cx="19" cy="12" r="2" />
        </svg>
      </button>
      {open && (
        <div className="mb-overflow__menu">
          {items.map((item) => (
            <button key={item.label} onClick={() => { item.onClick(); setOpen(false); }}>
              {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// The tiny owner avatar pinned to a card's top-right corner. Nothing shows
// for an unassigned ticket. claimedBy is an email, so we map it to a display
// name via the team directory (falling back to the email's local part) and hash
// the email to a stable color so a person keeps the same avatar color elsewhere.
function CardAssignee({ c, users }: { c: Conversation; users: { email: string; name: string }[] }) {
  if (!c.assigned || !c.claimedBy) return null;
  const email = c.claimedBy;
  const name = users.find((u) => u.email === email)?.name || email.split('@')[0] || '?';
  let h = 0;
  for (let i = 0; i < email.length; i++) h = (h * 31 + email.charCodeAt(i)) | 0;
  return (
    <span
      className={`bcard__assignee ${c.assignedToMe ? 'bcard__assignee--me' : ''}`}
      title={c.assignedToMe ? 'Assigned to you' : `Assigned to ${name}`}
    >
      <Avatar name={name} idx={Math.abs(h)} size={22} />
    </span>
  );
}

// The Bug→Linear marker on a card. A card is a <button>, so we can't nest the
// clickable issue link here (invalid HTML) — it shows the DEV-### / status as a
// plain pill, and the real link lives in the contact panel. See BugBlock.
function BugBadge({ c }: { c: Conversation }) {
  const state = linearState(c);
  if (state === 'none') return null;
  if (state === 'done') {
    return <span className="bcard__bug bcard__bug--done" title="Fix shipped — reply">⚑ Fix shipped</span>;
  }
  if (state === 'linked') {
    return (
      <span className="bcard__bug bcard__bug--linked" title="Blocked on dev">
        🔗 {c.linearIssueKey}
      </span>
    );
  }
  if (state === 'filing') {
    return <span className="bcard__bug bcard__bug--filing" title="Filing bug in Linear">⏳ Filing bug…</span>;
  }
  return <span className="bcard__bug bcard__bug--failed" title="The bug hand-off failed — retry from the ticket">⚠ Couldn’t file</span>;
}

export default function PipelineBoard({
  items,
  activeId,
  onSelect,
  onMove,
  onClassifyAll,
  onReclassifyAll,
  onSync,
  users = [],
}: {
  items: Conversation[];
  activeId: string | null;
  onSelect: (id: string) => void;
  onMove: (id: string, toColumn: ColumnKey) => void;
  onClassifyAll: () => void;
  onReclassifyAll: () => void;
  onSync: () => Promise<void> | void;
  users?: { email: string; name: string }[];
}) {
  // The card currently being dragged (its current status drives drop validity)
  // and the column hovered over, so we can highlight valid / active drop targets.
  const [dragStatus, setDragStatus] = useState<string | null>(null);
  const [overCol, setOverCol] = useState<ColumnKey | null>(null);

  // Free-text filter across the whole board: match the sender name or the
  // preview text, case-insensitively. Empty query shows everything.
  const [query, setQuery] = useState('');
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (d) => d.name.toLowerCase().includes(q) || (d.preview ?? '').toLowerCase().includes(q),
    );
  }, [items, query]);

  const allowedFor = (status: string | null) => (status ? ALLOWED_MOVES[status] ?? [] : []);

  function endDrag() {
    setDragStatus(null);
    setOverCol(null);
  }

  return (
    <section className="pane board">
      <div className="board__search-row">
        <div className="board__search">
          <Icon name="search" />
          <input
            type="text"
            placeholder="Search the board…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          {query && (
            <button type="button" className="board__search-clear" title="Clear" onClick={() => setQuery('')}>
              <Icon name="close" />
            </button>
          )}
        </div>
        <OverflowMenu items={[
          { label: 'Sync inbox', onClick: onSync },
          { label: 'Classify all unclassified', onClick: onClassifyAll },
          { label: 'Re-classify all tickets', onClick: onReclassifyAll },
        ]} />
      </div>
      <div className="board__cols">
        {COLUMNS.map((col) => {
          const cards = filtered.filter((d) => d.ticketStatus === col.status);
          const isTarget = allowedFor(dragStatus).includes(col.key);
          return (
            <div
              className={`bcol ${isTarget ? 'is-droptarget' : ''} ${overCol === col.key && isTarget ? 'is-dragover' : ''}`}
              key={col.key}
              onDragOver={(e) => {
                if (!isTarget) return;
                e.preventDefault(); // allow drop
                setOverCol(col.key);
              }}
              onDragLeave={() => setOverCol((c) => (c === col.key ? null : c))}
              onDrop={(e) => {
                e.preventDefault();
                const id = e.dataTransfer.getData('text/plain');
                if (id && isTarget) onMove(id, col.key);
                endDrag();
              }}
            >
              <div className={`bcol__head bcol__head--${col.key}`}>
                <span className="bcol__dot" />
                <span className="bcol__title">{col.label}</span>
                <span className="bcol__count">{cards.length}</span>
              </div>
              <div className="bcol__cards">
                {cards.length === 0 ? (
                  <div className="bcol__empty">Nothing here</div>
                ) : (
                  cards.map((d) => (
                    <button
                      type="button"
                      key={d.id}
                      className={`bcard ${d.id === activeId ? 'is-active' : ''}`}
                      draggable
                      onDragStart={(e) => {
                        e.dataTransfer.setData('text/plain', d.id);
                        e.dataTransfer.effectAllowed = 'move';
                        setDragStatus(d.ticketStatus ?? null);
                      }}
                      onDragEnd={endDrag}
                      onClick={() => onSelect(d.id)}
                    >
                      <CardAssignee c={d} users={users} />
                      <div className="bcard__top">
                        {d.unread ? <span className="bcard__unread" /> : null}
                        <span className="bcard__name">{d.name}</span>
                      </div>
                      <div className="bcard__preview">{d.preview}</div>
                      <div className="bcard__foot">
                        {d.tags.map((t) => (
                          <span className="tag" key={t.t}>
                            <span className="dot" style={{ background: t.c }} />
                            {t.t}
                          </span>
                        ))}
                        <BugBadge c={d} />
                        <span className="bcard__time">{d.time}</span>
                      </div>
                    </button>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
