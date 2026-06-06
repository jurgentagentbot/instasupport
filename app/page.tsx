'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import LeftRail, { RailView, VIEW_LABEL } from './components/LeftRail';
import ConversationList, { FilterKey, SortKey } from './components/ConversationList';
import Thread, { ComposerMode } from './components/Thread';
import DetailsPanel, { DetailsTab } from './components/DetailsPanel';
import { Conversation } from '@/lib/mockData';

// "Unattended" = the customer wrote the last message and nobody on the team has
// replied yet — derived honestly from the thread, not from a tag.
function isUnattended(c: Conversation): boolean {
  const last = c.msgs[c.msgs.length - 1];
  return last?.type === 'in';
}

// Which conversations belong to a given rail view.
function matchesView(view: RailView, c: Conversation): boolean {
  switch (view) {
    case 'inbox':
      return c.assignedToMe && c.status !== 'Resolved';
    case 'unattended':
      return isUnattended(c);
    case 'email':
      return c.channel === 'email';
    case 'all':
    default:
      return true;
  }
}

// Build the visible list: pick the view, narrow by read-status filter, then
// order by date (newest first by default). Shared by the render and by the
// handlers that keep the open conversation visible.
function selectItems(
  data: Conversation[],
  view: RailView,
  filter: FilterKey,
  sort: SortKey,
): Conversation[] {
  let list = data.filter((d) => matchesView(view, d));
  if (filter === 'unread') list = list.filter((d) => d.unread);
  else if (filter === 'read') list = list.filter((d) => !d.unread);
  const ordered = [...list].sort((a, b) => (b.ts ?? 0) - (a.ts ?? 0)); // newest first
  if (sort === 'oldest') ordered.reverse();
  return ordered;
}

export default function Page() {
  const [data, setData] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [claiming, setClaiming] = useState(false);

  const [view, setView] = useState<RailView>('all');
  const [filter, setFilter] = useState<FilterKey>('all');
  const [sort, setSort] = useState<SortKey>('newest');
  const [activeId, setActiveId] = useState<string | null>(null);
  const [composer, setComposer] = useState<ComposerMode>('reply');
  const [detailsTab, setDetailsTab] = useState<DetailsTab>('contact');

  // Load tickets from the database — the source of truth for the queue. Called
  // on first paint and again after a claim or a sync so the UI reflects the DB.
  const loadTickets = useCallback(async () => {
    try {
      const res = await fetch('/api/tickets');
      const json = await res.json();
      if (json.error) setError(json.error);
      else {
        setData(json.conversations ?? []);
        setError(null);
      }
    } catch (e) {
      setError(String(e));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTickets();
  }, [loadTickets]);

  // Pull the connected inbox into tickets (temporary stand-in for n8n ingestion).
  async function handleSync() {
    setSyncing(true);
    try {
      await fetch('/api/tickets/sync', { method: 'POST' });
      await loadTickets();
    } finally {
      setSyncing(false);
    }
  }

  // Claim the open ticket for the current agent, then refresh from the DB.
  async function handleClaim(ticketId: string) {
    setClaiming(true);
    try {
      await fetch('/api/tickets/claim', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ ticketId }),
      });
      await loadTickets();
    } finally {
      setClaiming(false);
    }
  }

  const counts = useMemo<Record<RailView, number>>(
    () => ({
      inbox: data.filter((d) => matchesView('inbox', d)).length,
      all: data.length,
      unattended: data.filter((d) => matchesView('unattended', d)).length,
      email: data.filter((d) => matchesView('email', d)).length,
    }),
    [data],
  );

  const items = useMemo(
    () => selectItems(data, view, filter, sort),
    [data, view, filter, sort],
  );

  // Changing the view or filter may hide the open conversation — fall back to
  // the first visible one. If the resulting list is empty we leave the current
  // conversation open rather than blanking the screen. (Sorting only reorders,
  // so it can't hide the active conversation.)
  function ensureActiveVisible(nextItems: Conversation[]) {
    if (!nextItems.some((d) => d.id === activeId) && nextItems[0]) {
      setActiveId(nextItems[0].id);
    }
  }
  function handleView(next: RailView) {
    setView(next);
    ensureActiveVisible(selectItems(data, next, filter, sort));
  }
  function handleFilter(next: FilterKey) {
    setFilter(next);
    ensureActiveVisible(selectItems(data, view, next, sort));
  }

  if (loading) {
    return (
      <div className="app">
        <LeftRail view={view} counts={counts} onView={handleView} />
        <div style={{ padding: 24, color: 'var(--fg-3)' }}>Loading tickets…</div>
      </div>
    );
  }
  if (error) {
    return (
      <div className="app">
        <LeftRail view={view} counts={counts} onView={handleView} />
        <div style={{ padding: 24, color: 'var(--fg-3)' }}>Couldn’t load tickets: {error}</div>
      </div>
    );
  }
  if (!data.length) {
    return (
      <div className="app">
        <LeftRail view={view} counts={counts} onView={handleView} />
        <div style={{ padding: 24, color: 'var(--fg-3)' }}>
          <p>No tickets yet.</p>
          <button className="resolve" onClick={handleSync} disabled={syncing}>
            {syncing ? 'Syncing…' : 'Sync inbox → tickets'}
          </button>
          <p style={{ marginTop: 12 }}>
            This pulls the emails from development@instaclause.com into the queue as tickets.
          </p>
        </div>
      </div>
    );
  }

  const active = data.find((d) => d.id === activeId) ?? items[0] ?? data[0];
  const activeIdx = data.indexOf(active);

  return (
    <div className="app">
      <LeftRail view={view} counts={counts} onView={handleView} />
      <ConversationList
        items={items}
        viewLabel={VIEW_LABEL[view]}
        count={counts[view]}
        activeId={active.id}
        filter={filter}
        sort={sort}
        syncing={syncing}
        onSelect={setActiveId}
        onFilter={handleFilter}
        onSort={setSort}
        onSync={handleSync}
      />
      <Thread
        conv={active}
        idx={activeIdx}
        composer={composer}
        claiming={claiming}
        onComposer={setComposer}
        onClaim={handleClaim}
      />
      <DetailsPanel conv={active} idx={activeIdx} tab={detailsTab} onTab={setDetailsTab} />
    </div>
  );
}
