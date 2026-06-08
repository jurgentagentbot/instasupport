'use client';

import { useState } from 'react';
import Icon from './Icon';
import Avatar from './Avatar';
import { Conversation } from '@/lib/mockData';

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
export default function PipelineBoard({
  items,
  activeId,
  onSelect,
  onMove,
}: {
  items: Conversation[];
  activeId: string | null;
  onSelect: (id: string) => void;
  onMove: (id: string, toColumn: ColumnKey) => void;
}) {
  // The card currently being dragged (its current status drives drop validity)
  // and the column hovered over, so we can highlight valid / active drop targets.
  const [dragStatus, setDragStatus] = useState<string | null>(null);
  const [overCol, setOverCol] = useState<ColumnKey | null>(null);

  const allowedFor = (status: string | null) => (status ? ALLOWED_MOVES[status] ?? [] : []);

  function endDrag() {
    setDragStatus(null);
    setOverCol(null);
  }

  return (
    <section className="pane board">
      <div className="board__cols">
        {COLUMNS.map((col) => {
          const cards = items.filter((d) => d.ticketStatus === col.status);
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
                  cards.map((d, i) => (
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
                      <div className="bcard__top">
                        <Avatar name={d.name} idx={i} size={28} />
                        <span className="bcard__name">{d.name}</span>
                        {d.unread ? <span className="bcard__unread" /> : null}
                      </div>
                      <div className="bcard__preview">{d.preview}</div>
                      <div className="bcard__foot">
                        {d.tags.map((t) => (
                          <span className="tag" key={t.t}>
                            <span className="dot" style={{ background: t.c }} />
                            {t.t}
                          </span>
                        ))}
                        <span className="bcard__time">
                          {d.claimedBy ? (
                            <>
                              <Icon name="person_outline" />{' '}
                              {d.assignedToMe ? 'you' : d.claimedBy}
                              {' · '}
                            </>
                          ) : null}
                          {d.time}
                        </span>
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
