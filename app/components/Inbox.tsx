'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { signOut } from 'firebase/auth';
import LeftRail, { RailView, VIEW_LABEL } from './LeftRail';
import ConversationList, { FilterKey, SortKey, StatusKey } from './ConversationList';
import Thread, { ComposerMode } from './Thread';
import DetailsPanel, { DetailsTab } from './DetailsPanel';
import Icon from './Icon';
import { Conversation } from '@/lib/mockData';
import { clientAuth } from '@/lib/firebase-client';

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
// order by date (newest first by default).
function selectItems(
  data: Conversation[],
  view: RailView,
  status: StatusKey,
  filter: FilterKey,
  sort: SortKey,
): Conversation[] {
  let list = data.filter((d) => matchesView(view, d));
  if (status === 'open')
    list = list.filter((d) => d.ticketStatus !== 'resolved' && d.ticketStatus !== 'archived');
  else if (status === 'resolved') list = list.filter((d) => d.ticketStatus === 'resolved');
  if (filter === 'unread') list = list.filter((d) => d.unread);
  else if (filter === 'read') list = list.filter((d) => !d.unread);
  const ordered = [...list].sort((a, b) => (b.ts ?? 0) - (a.ts ?? 0)); // newest first
  if (sort === 'oldest') ordered.reverse();
  return ordered;
}

export interface CurrentUser {
  email: string;
  name: string;
}

export default function Inbox({ currentUser }: { currentUser: CurrentUser }) {
  const [data, setData] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [claiming, setClaiming] = useState(false);

  const [view, setView] = useState<RailView>('all');
  const [status, setStatus] = useState<StatusKey>('open');
  const [filter, setFilter] = useState<FilterKey>('all');
  const [sort, setSort] = useState<SortKey>('newest');
  const [composer, setComposer] = useState<ComposerMode>('reply');
  const [detailsTab, setDetailsTab] = useState<DetailsTab>('contact');

  // Which ticket is open comes from the URL, not local state: "/" → none (we open
  // the first below), "/tickets/abc" → "abc". This is what makes a ticket
  // bookmarkable, shareable and refresh-safe. router lets us change the URL when
  // the user picks a ticket or a filter hides the open one.
  const router = useRouter();
  const params = useParams();
  const activeId = typeof params.id === 'string' ? params.id : null;
  const openTicket = useCallback((id: string) => router.push(`/tickets/${id}`), [router]);

  // Load tickets from the database — the source of truth for the queue. Called
  // on first paint and again after a claim or a sync so the UI reflects the DB.
  // A 401 means our login expired while the tab was open → back to /login.
  const loadTickets = useCallback(async () => {
    try {
      const res = await fetch('/api/tickets');
      if (res.status === 401) {
        window.location.assign('/login');
        return;
      }
      const json = await res.json();
      if (json.error) setError(json.error);
      else {
        // Preserve already-loaded full threads across refreshes so a background
        // sync doesn't reload the open email. Status/read come fresh from the DB.
        setData((prev) => {
          const loaded = new Map(prev.filter((c) => c.threadLoaded).map((c) => [c.id, c]));
          return (json.conversations ?? []).map((c: Conversation) => {
            const old = loaded.get(c.id);
            return old ? { ...c, msgs: old.msgs, threadLoaded: true } : c;
          });
        });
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

  // Local stand-in for the Cloud Scheduler: pull new mail every 60s while the tab
  // is open, so new emails appear without clicking Sync. In the cloud this becomes
  // a server-side scheduled job hitting the ingest endpoint.
  useEffect(() => {
    const t = setInterval(() => {
      fetch('/api/tickets/sync', { method: 'POST' })
        .then(() => loadTickets())
        .catch(() => {});
    }, 60_000);
    return () => clearInterval(t);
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

  // Claim the open ticket for the current agent, then refresh from the DB. A 409
  // means a colleague claimed it first — the refresh flips the button to a
  // "Claimed by …" pill, which is the visible feedback.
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

  // Sign out: drop the server cookie and the Firebase session, then go to /login.
  async function handleSignOut() {
    try {
      await fetch('/api/auth/session', { method: 'DELETE' });
      await signOut(clientAuth());
    } catch {
      // Ignore — we navigate to /login regardless.
    }
    window.location.assign('/login');
  }

  // Optimistically patch one ticket in local state, then persist server-side.
  function patchConv(id: string, patch: Partial<Conversation>) {
    setData((prev) => prev.map((d) => (d.id === id ? { ...d, ...patch } : d)));
  }

  // Opening a ticket navigates to its URL (/tickets/<id>) and marks it read (if
  // it was unread). The URL change is what selects it — activeId is read back
  // from the URL above.
  function handleSelect(id: string) {
    openTicket(id);
    const conv = data.find((d) => d.id === id);
    if (conv?.unread) {
      patchConv(id, { unread: undefined });
      fetch('/api/tickets/read', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ ticketId: id, isRead: true }),
      }).catch(() => {});
    }
  }

  // Manual read/unread toggle from the thread header.
  function handleToggleRead(id: string, isRead: boolean) {
    patchConv(id, { unread: isRead ? undefined : 1 });
    fetch('/api/tickets/read', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ ticketId: id, isRead }),
    }).catch(() => {});
  }

  // Resolve / re-open from the thread header.
  function handleStatusChange(id: string, next: 'open' | 'resolved') {
    patchConv(id, { ticketStatus: next, status: next === 'resolved' ? 'Resolved' : 'Open' });
    fetch('/api/tickets/status', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ ticketId: id, status: next }),
    }).catch(() => {});
  }

  // Send a reply into the customer's email thread, then show it in the thread.
  // Throws on failure so the composer can surface it (e.g. missing send scope).
  async function handleSend(ticketId: string, body: string) {
    const res = await fetch('/api/reply', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ ticketId, body }),
    });
    if (!res.ok) {
      const j = await res.json().catch(() => ({}));
      throw new Error(j.error || `Send failed (${res.status})`);
    }
    const at = new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
    const sent = { type: 'out' as const, t: body, at, read: true };
    setData((prev) => prev.map((d) => (d.id === ticketId ? { ...d, msgs: [...d.msgs, sent] } : d)));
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
    () => selectItems(data, view, status, filter, sort),
    [data, view, status, filter, sort],
  );

  // Keep a valid ticket open. Whenever the visible list changes — first load, a
  // view/filter switch that hides the open ticket, or a deep link to a ticket
  // that isn't in the current view — fall back to the first visible ticket and
  // reflect it in the URL. router.replace (not push) so these automatic jumps
  // don't pile up in the back-button history.
  useEffect(() => {
    if (loading || !items.length) return;
    if (!items.some((d) => d.id === activeId)) {
      router.replace(`/tickets/${items[0].id}`);
    }
  }, [loading, items, activeId, router]);

  const active = data.find((d) => d.id === activeId) ?? items[0] ?? data[0];
  const activeIdx = active ? data.indexOf(active) : -1;

  // Load the full Gmail thread for whichever ticket is open (once per ticket).
  // Until it loads, the detail pane shows the stored first message as a placeholder.
  useEffect(() => {
    if (!active || active.threadLoaded || !active.gmailThreadId) return;
    const id = active.id;
    const threadId = active.gmailThreadId;
    let cancelled = false;
    fetch(`/api/thread?threadId=${encodeURIComponent(threadId)}`)
      .then((r) => r.json())
      .then((j) => {
        if (cancelled) return;
        patchConv(id, j.msgs?.length ? { msgs: j.msgs, threadLoaded: true } : { threadLoaded: true });
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active?.id, active?.threadLoaded, active?.gmailThreadId]);

  if (loading) {
    return (
      <div className="app">
        <LeftRail
          view={view}
          counts={counts}
          onView={setView}
          currentUser={currentUser}
          onSignOut={handleSignOut}
        />
        <div style={{ padding: 24, color: 'var(--fg-3)' }}>Loading tickets…</div>
      </div>
    );
  }
  if (error) {
    return (
      <div className="app">
        <LeftRail
          view={view}
          counts={counts}
          onView={setView}
          currentUser={currentUser}
          onSignOut={handleSignOut}
        />
        <div style={{ padding: 24, color: 'var(--fg-3)' }}>Couldn’t load tickets: {error}</div>
      </div>
    );
  }
  if (!data.length) {
    return (
      <div className="app">
        <LeftRail
          view={view}
          counts={counts}
          onView={setView}
          currentUser={currentUser}
          onSignOut={handleSignOut}
        />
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

  return (
    <div className="app">
      <LeftRail
        view={view}
        counts={counts}
        onView={setView}
        currentUser={currentUser}
        onSignOut={handleSignOut}
      />
      <div className="topbar">
        <div className="topbar__search">
          <Icon name="search" />
          <input type="text" placeholder="Search conversations" />
        </div>
      </div>
      <ConversationList
        items={items}
        viewLabel={VIEW_LABEL[view]}
        count={counts[view]}
        activeId={active.id}
        statusFilter={status}
        filter={filter}
        sort={sort}
        syncing={syncing}
        onSelect={handleSelect}
        onStatusFilter={setStatus}
        onFilter={setFilter}
        onSort={setSort}
        onSync={handleSync}
      />
      <Thread
        conv={active}
        idx={activeIdx}
        composer={composer}
        claiming={claiming}
        meName={currentUser.name}
        onComposer={setComposer}
        onClaim={handleClaim}
        onResolve={(id) => handleStatusChange(id, 'resolved')}
        onReopen={(id) => handleStatusChange(id, 'open')}
        onToggleRead={handleToggleRead}
        onSend={handleSend}
      />
      <DetailsPanel conv={active} idx={activeIdx} tab={detailsTab} onTab={setDetailsTab} />
    </div>
  );
}
