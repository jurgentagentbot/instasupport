'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { signOut } from 'firebase/auth';
import LeftRail, { RailView, VIEW_LABEL } from './LeftRail';
import ConversationList, { FilterKey, SortKey, StatusKey } from './ConversationList';
import Thread, { ComposerMode } from './Thread';
import DetailsPanel, { DetailsTab } from './DetailsPanel';
import PipelineBoard from './PipelineBoard';
import MinimalInbox from './MinimalInbox';
import Icon from './Icon';
import { Conversation } from '@/lib/mockData';
import { clientAuth } from '@/lib/firebase-client';
import { useMinimalSkin } from './useMinimalSkin';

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

// Does a conversation contain the search text anywhere a person would look —
// the sender, the preview line, the contact's details, the tags, and any
// message text that's been loaded? Case-insensitive "contains" match.
function matchesQuery(c: Conversation, q: string): boolean {
  const hay = [
    c.name,
    c.preview,
    c.contact?.email,
    c.contact?.role,
    c.contact?.company,
    ...c.tags.map((t) => t.t),
    ...c.msgs.map((m) => ('t' in m ? m.t : 'html' in m ? m.html : '')),
  ]
    .join(' ')
    .toLowerCase();
  return hay.includes(q);
}

// Build the visible list: pick the view, narrow by read-status filter and the
// search box, then order by date (newest first by default).
function selectItems(
  data: Conversation[],
  view: RailView,
  status: StatusKey,
  filter: FilterKey,
  sort: SortKey,
  query: string,
): Conversation[] {
  let list = data.filter((d) => matchesView(view, d));
  if (status === 'open')
    list = list.filter((d) => d.ticketStatus !== 'resolved' && d.ticketStatus !== 'archived');
  else if (status === 'resolved') list = list.filter((d) => d.ticketStatus === 'resolved');
  if (filter === 'unread') list = list.filter((d) => d.unread);
  else if (filter === 'read') list = list.filter((d) => !d.unread);
  const q = query.trim().toLowerCase();
  if (q) list = list.filter((d) => matchesQuery(d, q));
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
  const [classifying, setClassifying] = useState(false);

  // A brief confirmation message ("toast") for background actions like Sync and
  // Classify-all, so a click gives visible feedback. The `id` lets the same
  // message show again (and restarts the auto-dismiss timer in the UI).
  const [notice, setNotice] = useState<{ text: string; id: number } | null>(null);
  function notify(text: string) {
    setNotice({ text, id: Date.now() });
  }

  // Which way the queue is shown: the classic scrolling list, or the Pipeline
  // board (a read-only kanban overview). Lives in component state (per session).
  const [viewMode, setViewMode] = useState<'list' | 'board'>('list');

  const [view, setView] = useState<RailView>('all');
  const [status, setStatus] = useState<StatusKey>('open');
  const [filter, setFilter] = useState<FilterKey>('all');
  const [sort, setSort] = useState<SortKey>('newest');
  const [composer, setComposer] = useState<ComposerMode>('reply');
  const [detailsTab, setDetailsTab] = useState<DetailsTab>('contact');
  const [query, setQuery] = useState('');

  // When the Minimal UI feature flag (Settings ▸ Account ▸ Appearance) is on, the
  // whole inbox is rendered by MinimalInbox instead of the four-pane layout below.
  const [minimalSkin] = useMinimalSkin();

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

  // Ask the server to check Linear for any "blocked on dev" tickets whose issue
  // has reached "Done" (it flags them so the card shows "Fix shipped — reply").
  // Server-side cached ~60s, so calling it on load / each poll is cheap. Only
  // reload the queue if something actually changed.
  const refreshLinear = useCallback(async () => {
    try {
      const res = await fetch('/api/tickets/linear-refresh', { method: 'POST' });
      const json = await res.json().catch(() => null);
      if (json?.updated > 0) await loadTickets();
    } catch {
      // Linear unreachable / not configured — leave cards as they are.
    }
  }, [loadTickets]);

  useEffect(() => {
    loadTickets();
    // On load, also check Linear for any bug that's now "Done" (Bug→Linear loop-back).
    refreshLinear();
  }, [loadTickets, refreshLinear]);

  // Local stand-in for the Cloud Scheduler: pull new mail every 60s while the tab
  // is open, so new emails appear without clicking Sync. In the cloud this becomes
  // a server-side scheduled job hitting the ingest endpoint. The same beat checks
  // Linear so a shipped bug fix surfaces ("Fix shipped — reply") without a reload.
  useEffect(() => {
    const t = setInterval(() => {
      fetch('/api/tickets/sync', { method: 'POST' })
        .then(() => loadTickets())
        .catch(() => {});
      refreshLinear();
    }, 60_000);
    return () => clearInterval(t);
  }, [loadTickets, refreshLinear]);

  // Pull the connected inbox into tickets (temporary stand-in for n8n ingestion).
  async function handleSync() {
    setSyncing(true);
    notify('Syncing inbox…');
    try {
      const res = await fetch('/api/tickets/sync', { method: 'POST' });
      const json = await res.json().catch(() => null);
      await loadTickets();
      const created: number | undefined = json?.created;
      if (typeof created === 'number') {
        notify(created > 0 ? `Synced — ${created} new ticket${created === 1 ? '' : 's'}` : 'Synced — no new email');
      } else {
        notify('Inbox synced');
      }
    } catch {
      notify('Sync failed — please try again');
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

  // Manually hand a ticket to the n8n classifier. n8n posts the label back
  // asynchronously, so we refresh after a short beat to pick it up; if n8n is slow
  // the label simply lands on a later auto-refresh. A failed hand-off alerts.
  async function handleClassify(ticketId: string) {
    setClassifying(true);
    try {
      const res = await fetch('/api/tickets/classify', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ ticketId }),
      });
      if (!res.ok) {
        const { error } = await res.json().catch(() => ({ error: 'request failed' }));
        alert(`Couldn't send to the classifier: ${error}`);
        return;
      }
      setTimeout(loadTickets, 2000);
    } finally {
      setClassifying(false);
    }
  }

  // Hand several tickets to the classifier at once. There's no bulk endpoint, so
  // we reuse the single-ticket /api/tickets/classify call for each one in parallel
  // and refresh once at the end. "Classify all unclassified" only sends tickets
  // that have no label yet (no tags); "Re-classify all" sends every ticket.
  async function classifyMany(ticketIds: string[]) {
    if (ticketIds.length === 0) return;
    setClassifying(true);
    try {
      await Promise.allSettled(
        ticketIds.map((id) =>
          fetch('/api/tickets/classify', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ ticketId: id }),
          })
        )
      );
      // n8n posts the labels back asynchronously, so refresh after a short beat;
      // any that are still in flight land on a later auto-refresh.
      setTimeout(loadTickets, 2000);
    } finally {
      setClassifying(false);
    }
  }

  function handleClassifyAll() {
    const ids = data.filter((d) => d.ticketStatus && d.tags.length === 0).map((d) => d.id);
    if (ids.length === 0) {
      notify('Nothing to classify — all tickets already labeled');
      return;
    }
    notify(`Sent ${ids.length} ticket${ids.length === 1 ? '' : 's'} to the classifier…`);
    classifyMany(ids);
  }

  function handleReclassifyAll() {
    const ids = data.filter((d) => d.ticketStatus).map((d) => d.id);
    if (ids.length === 0) {
      notify('No tickets to re-classify');
      return;
    }
    notify(`Re-classifying all ${ids.length} ticket${ids.length === 1 ? '' : 's'}…`);
    classifyMany(ids);
  }

  // Assign a ticket to a teammate by email, then refresh from the DB.
  async function handleAssign(ticketId: string, email: string) {
    await fetch('/api/tickets/assign', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ ticketId, assignTo: email }),
    });
    await loadTickets();
  }

  // Ask the n8n draft-writer for an AI reply draft (the Copilot tab's button).
  // Like classify, the draft arrives asynchronously via the internal callback;
  // refreshing right away picks up the "Drafting…" stamp so the tab shows
  // progress, and the Copilot tab keeps polling until the draft lands.
  async function handleDraft(ticketId: string) {
    const res = await fetch('/api/tickets/draft', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ ticketId }),
    });
    if (!res.ok) {
      const { error } = await res.json().catch(() => ({ error: 'request failed' }));
      alert(`Couldn't request a draft: ${error}`);
      return;
    }
    await loadTickets();
  }

  // "Report as bug": hand the ticket to the n8n bug-writer (LLM summary → Linear
  // issue). Like the draft path, the Linear link arrives asynchronously via the
  // internal callback; refreshing right away picks up the "Filing bug…" stamp, and
  // the DEV-### badge appears on a later auto-refresh once n8n posts back.
  async function handleReportBug(ticketId: string) {
    const res = await fetch('/api/tickets/report-bug', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ ticketId }),
    });
    if (!res.ok) {
      const { error } = await res.json().catch(() => ({ error: 'request failed' }));
      alert(`Couldn't file the bug: ${error}`);
      return;
    }
    await loadTickets();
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

  // Change a ticket's status: resolve / re-open (open|resolved) and the board's
  // block / unblock (blocked|claimed). The display `status` only distinguishes
  // resolved from everything else, matching ticketToConversation's mapping.
  function handleStatusChange(id: string, next: 'open' | 'claimed' | 'resolved' | 'blocked') {
    patchConv(id, { ticketStatus: next, status: next === 'resolved' ? 'Resolved' : 'Open' });
    fetch('/api/tickets/status', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ ticketId: id, status: next }),
    }).catch(() => {});
  }

  // Switch list ⇄ board. Opening the board clears the open ticket so the drawer
  // doesn't cover the board on arrival; the user opens a card to bring it back.
  function handleViewMode(m: 'list' | 'board') {
    setViewMode(m);
    if (m === 'board' && activeId) router.push('/');
  }

  // A card was dragged to another column. Map the target column to the existing
  // action: New→Ongoing is a race-safe claim; everything else is a status change.
  // (PipelineBoard only calls this for moves it deems valid, but the target→status
  // mapping lives here since these are the same actions the drawer buttons use.)
  function handleMove(id: string, toColumn: 'new' | 'ongoing' | 'blocked' | 'done') {
    const conv = data.find((d) => d.id === id);
    if (!conv) return;
    if (toColumn === 'ongoing' && conv.ticketStatus === 'open') {
      handleClaim(id);
      return;
    }
    const status = { new: 'open', ongoing: 'claimed', blocked: 'blocked', done: 'resolved' } as const;
    handleStatusChange(id, status[toColumn]);
  }

  // Close the board's slide-over drawer by dropping the open ticket from the URL.
  const closeDrawer = useCallback(() => router.push('/'), [router]);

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
    () => selectItems(data, view, status, filter, sort, query),
    [data, view, status, filter, sort, query],
  );

  // Keep a valid ticket open. Whenever the visible list changes — first load, a
  // view/filter switch that hides the open ticket, or a deep link to a ticket
  // that isn't in the current view — fall back to the first visible ticket and
  // reflect it in the URL. router.replace (not push) so these automatic jumps
  // don't pile up in the back-button history.
  useEffect(() => {
    if (loading || !items.length) return;
    // In board mode the drawer is closed by default — no ticket is auto-opened.
    if (viewMode === 'board') return;
    // Minimal mode opens the list first (no ticket auto-opened); the user picks one.
    if (minimalSkin) return;
    if (!items.some((d) => d.id === activeId)) {
      router.replace(`/tickets/${items[0].id}`);
    }
  }, [loading, items, activeId, router, viewMode, minimalSkin]);

  // In board mode, Escape closes the slide-over drawer.
  useEffect(() => {
    if (viewMode !== 'board' || !activeId) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') closeDrawer();
    }
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [viewMode, activeId, closeDrawer]);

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

  // Minimal UI flag on → the Superhuman-style "Version B" layout takes over the
  // whole inbox, driven by the same data and the same actions used below.
  if (minimalSkin) {
    return (
      <MinimalInbox
        data={data}
        currentUser={currentUser}
        activeId={activeId}
        claiming={claiming}
        classifying={classifying}
        notice={notice}
        onSelect={handleSelect}
        onClaim={handleClaim}
        onClassify={handleClassify}
        onClassifyAll={handleClassifyAll}
        onReclassifyAll={handleReclassifyAll}
        onAssign={handleAssign}
        onResolve={(id) => handleStatusChange(id, 'resolved')}
        onReopen={(id) => handleStatusChange(id, 'open')}
        onStatus={(id, status) => handleStatusChange(id, status)}
        onSend={handleSend}
        onDraft={handleDraft}
        onReportBug={handleReportBug}
        onMove={handleMove}
        onSync={handleSync}
        onRefresh={loadTickets}
        onSignOut={handleSignOut}
      />
    );
  }

  const threadEl = (
    <Thread
      conv={active}
      idx={activeIdx}
      composer={composer}
      claiming={claiming}
      classifying={classifying}
      meName={currentUser.name}
      onComposer={setComposer}
      onClaim={handleClaim}
      onClassify={handleClassify}
      onResolve={(id) => handleStatusChange(id, 'resolved')}
      onReopen={(id) => handleStatusChange(id, 'open')}
      onBlockToggle={(id, next) => handleStatusChange(id, next)}
      onToggleRead={handleToggleRead}
      onSend={handleSend}
    />
  );
  const detailsEl = (
    <DetailsPanel conv={active} idx={activeIdx} tab={detailsTab} onTab={setDetailsTab} />
  );
  const drawerOpen = viewMode === 'board' && !!activeId;

  return (
    <div className={`app ${viewMode === 'board' ? 'app--board' : ''}`}>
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
          <input
            type="text"
            placeholder="Search conversations"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          {query && (
            <button
              type="button"
              className="topbar__search-clear"
              aria-label="Clear search"
              onClick={() => setQuery('')}
            >
              <Icon name="close" />
            </button>
          )}
        </div>
        <div className="viewtoggle" role="group" aria-label="View mode">
          <button
            className={`viewtoggle__btn ${viewMode === 'list' ? 'is-active' : ''}`}
            onClick={() => handleViewMode('list')}
          >
            <Icon name="forum" /> List
          </button>
          <button
            className={`viewtoggle__btn ${viewMode === 'board' ? 'is-active' : ''}`}
            onClick={() => handleViewMode('board')}
          >
            <Icon name="bar_chart" /> Board
          </button>
        </div>
      </div>
      {viewMode === 'list' ? (
        <>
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
          {threadEl}
          {detailsEl}
        </>
      ) : (
        <>
          <PipelineBoard
            items={items}
            activeId={activeId}
            onSelect={handleSelect}
            onMove={handleMove}
            onClassifyAll={handleClassifyAll}
            onReclassifyAll={handleReclassifyAll}
            onSync={handleSync}
          />
          {drawerOpen && (
            <div className="drawer-backdrop" onClick={closeDrawer}>
              <div
                className="drawer"
                role="dialog"
                aria-modal="true"
                onClick={(e) => e.stopPropagation()}
              >
                <button className="drawer__close" title="Close (Esc)" onClick={closeDrawer}>
                  <Icon name="chevron_right" />
                </button>
                {threadEl}
                {detailsEl}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
