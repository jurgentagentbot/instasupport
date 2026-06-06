'use client';

import { useEffect, useRef, useState } from 'react';
import Icon from './Icon';
import Avatar from './Avatar';
import { CH, Conversation } from '@/lib/mockData';

export type FilterKey = 'all' | 'unread' | 'read';
export type SortKey = 'newest' | 'oldest';

const FILTERS: { key: FilterKey; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'unread', label: 'Unread only' },
  { key: 'read', label: 'Read only' },
];

const SORTS: { key: SortKey; label: string }[] = [
  { key: 'newest', label: 'Newest first' },
  { key: 'oldest', label: 'Oldest first' },
];

export type StatusKey = 'open' | 'resolved' | 'all';

const STATUSES: { key: StatusKey; label: string }[] = [
  { key: 'open', label: 'Open' },
  { key: 'resolved', label: 'Resolved' },
  { key: 'all', label: 'All' },
];

export default function ConversationList({
  items,
  viewLabel,
  count,
  activeId,
  statusFilter,
  filter,
  sort,
  syncing,
  onSelect,
  onStatusFilter,
  onFilter,
  onSort,
  onSync,
}: {
  items: Conversation[];
  viewLabel: string;
  count: number;
  activeId: string;
  statusFilter: StatusKey;
  filter: FilterKey;
  sort: SortKey;
  syncing: boolean;
  onSelect: (id: string) => void;
  onStatusFilter: (s: StatusKey) => void;
  onFilter: (f: FilterKey) => void;
  onSort: (s: SortKey) => void;
  onSync: () => void;
}) {
  // Only one menu is open at a time; null means both are closed.
  const [openMenu, setOpenMenu] = useState<'filter' | 'sort' | null>(null);
  const toolsRef = useRef<HTMLDivElement>(null);

  // Close the open menu on an outside click or the Escape key.
  useEffect(() => {
    if (!openMenu) return;
    function onDown(e: MouseEvent) {
      if (toolsRef.current && !toolsRef.current.contains(e.target as Node)) setOpenMenu(null);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpenMenu(null);
    }
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [openMenu]);

  return (
    <section className="pane list">
      <div className="list__head">
        <div className="list__titlerow">
          <h1 className="list__title">{viewLabel}</h1>
          <span className="list__count">{count}</span>
          <span className="openpill">
            {STATUSES.find((s) => s.key === statusFilter)?.label ?? 'Open'}
          </span>
          <div className="list__tools" ref={toolsRef}>
            <button
              className="toolbtn"
              title="Pull the connected inbox into tickets"
              onClick={onSync}
              disabled={syncing}
            >
              <Icon name="sync" />
            </button>
            <div className="toolwrap">
              <button
                className={`toolbtn ${filter !== 'all' || statusFilter !== 'open' ? 'is-on' : ''} ${openMenu === 'filter' ? 'is-open' : ''}`}
                title="Filter"
                aria-haspopup="menu"
                aria-expanded={openMenu === 'filter'}
                onClick={() => setOpenMenu((m) => (m === 'filter' ? null : 'filter'))}
              >
                <Icon name="filter_list" />
              </button>
              {openMenu === 'filter' && (
                <div className="menu" role="menu">
                  <div className="menu__label">Status</div>
                  {STATUSES.map((s) => (
                    <button
                      key={s.key}
                      className="menu__item"
                      role="menuitemradio"
                      aria-checked={statusFilter === s.key}
                      onClick={() => {
                        onStatusFilter(s.key);
                        setOpenMenu(null);
                      }}
                    >
                      <span>{s.label}</span>
                      {statusFilter === s.key && <Icon name="check" />}
                    </button>
                  ))}
                  <div className="menu__label">Show</div>
                  {FILTERS.map((f) => (
                    <button
                      key={f.key}
                      className="menu__item"
                      role="menuitemradio"
                      aria-checked={filter === f.key}
                      onClick={() => {
                        onFilter(f.key);
                        setOpenMenu(null);
                      }}
                    >
                      <span>{f.label}</span>
                      {filter === f.key && <Icon name="check" />}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div className="toolwrap">
              <button
                className={`toolbtn ${sort !== 'newest' ? 'is-on' : ''} ${openMenu === 'sort' ? 'is-open' : ''}`}
                title="Sort"
                aria-haspopup="menu"
                aria-expanded={openMenu === 'sort'}
                onClick={() => setOpenMenu((m) => (m === 'sort' ? null : 'sort'))}
              >
                <Icon name="swap_vert" />
              </button>
              {openMenu === 'sort' && (
                <div className="menu" role="menu">
                  <div className="menu__label">Sort by</div>
                  {SORTS.map((s) => (
                    <button
                      key={s.key}
                      className="menu__item"
                      role="menuitemradio"
                      aria-checked={sort === s.key}
                      onClick={() => {
                        onSort(s.key);
                        setOpenMenu(null);
                      }}
                    >
                      <span>{s.label}</span>
                      {sort === s.key && <Icon name="check" />}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      <div className="convscroll">
        {items.length === 0 ? (
          <div className="list__empty">No conversations in this view.</div>
        ) : (
          items.map((d, i) => {
            const ch = CH[d.channel];
            const last = d.msgs[d.msgs.length - 1];
            const showArrow = last?.type === 'out';
            return (
              <div
                key={d.id}
                className={`conv ${d.id === activeId ? 'is-active' : ''}`}
                onClick={() => onSelect(d.id)}
              >
                <div className="conv__channel">
                  <Icon name={ch.icon} /> {ch.label}
                </div>
                <div className="conv__main">
                  <Avatar name={d.name} idx={i} size={44} />
                  <div className="conv__body">
                    <div className="conv__row1">
                      <span className="conv__name">{d.name}</span>
                      <span className="conv__time">{d.time}</span>
                    </div>
                    <div className={`conv__preview ${d.previewNote ? 'note' : ''}`}>
                      {showArrow && (
                        <Icon name="subdirectory_arrow_left" style={{ fontSize: 14, verticalAlign: -2 }} />
                      )}{' '}
                      {d.preview}
                    </div>
                    <div className="conv__tags">
                      {d.tags.map((t) => (
                        <span className="tag" key={t.t}>
                          <span className="dot" style={{ background: t.c }} />
                          {t.t}
                        </span>
                      ))}
                      {d.unread ? <span className="unread">{d.unread}</span> : null}
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
}
