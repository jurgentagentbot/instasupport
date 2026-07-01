'use client';

// Minimal Inbox — "Version B", the Superhuman-inspired layout from the design
// handoff (Support Inbox v2.html). It renders INSTEAD of the standard four-pane
// inbox when the Minimal UI feature flag is on, but drives the same real data
// and the same actions (select / claim / resolve / send) passed down from Inbox.
//
// Three zones: a thin icon rail · a full-width center (single-line list that the
// thread replaces when a ticket is open) · an airy contact panel. Only real
// ticket fields are shown — fields the prototype mocked but our data doesn't
// have (subject line, related mail, team, "Mentions") are deliberately omitted
// rather than faked. Styles live in app/minimal-inbox.css (all `mb-` prefixed).

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useI18n, LOCALES, type Locale } from '@/lib/i18n';
import { usePathname, useRouter } from 'next/navigation';
import { AV, Conversation, Message, linearState } from '@/lib/mockData';
import SecondaryButton from './SecondaryButton';
import PipelineBoard, { ColumnKey } from './PipelineBoard';
import Avatar from './Avatar';

// Inline line-icons (ported subset of the prototype's set). Self-contained so
// the minimal layout doesn't depend on the app's Material-style Icon component.
const ICONS: Record<string, string> = {
  inbox:
    '<polyline points="22 12 16 12 14 15 10 15 8 12 2 12"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>',
  board:
    '<rect x="3" y="3" width="18" height="18" rx="2"/><line x1="7.5" y1="7" x2="7.5" y2="16"/><line x1="12" y1="7" x2="12" y2="12"/><line x1="16.5" y1="7" x2="16.5" y2="14"/>',
  schedule: '<circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 14"/>',
  groups:
    '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  settings:
    '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
  arrow_back: '<line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/>',
  check: '<polyline points="20 6 9 17 4 12"/>',
  refresh:
    '<polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>',
  send: '<line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>',
  mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 6-10 7L2 6"/>',
  person: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  flag: '<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/>',
  tag: '<line x1="4" y1="9" x2="20" y2="9"/><line x1="4" y1="15" x2="20" y2="15"/><line x1="10" y1="3" x2="8" y2="21"/><line x1="16" y1="3" x2="14" y2="21"/>',
  status: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3.5" fill="currentColor" stroke="none"/>',
  lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  verified:
    '<path d="M12 2l2.4 1.8 3 .1 1 2.85 2.4 1.8-.9 2.85.9 2.85-2.4 1.8-1 2.85-3 .1L12 22l-2.4-1.8-3-.1-1-2.85-2.4-1.8.9-2.85-.9-2.85 2.4-1.8 1-2.85 3-.1z"/><polyline points="9 12 11 14 15 10"/>',
  business: '<path d="M3 21h18M5 21V7l8-4v18M19 21V11l-6-4"/>',
  place: '<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>',
  phone:
    '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/>',
  logout:
    '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>',
  sparkle:
    '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M19 14.5l.9 2.3 2.1.9-2.1.9-.9 2.4-.9-2.4-2.1-.9 2.1-.9z"/>',
  book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>',
  search: '<circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>',
  close: '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',
  bug: '<rect x="8" y="6" width="8" height="14" rx="4"/><path d="M19 7l-3 2M5 7l3 2M19 13h-3M5 13h3M19 19l-3-2M5 19l3-2M12 2v4"/>',
  external:
    '<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/>',
};

function MIcon({ name, className }: { name: string; className?: string }) {
  return (
    <span
      className={`mb-mi ${className ?? ''}`}
      dangerouslySetInnerHTML={{
        __html:
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
          (ICONS[name] ?? '') +
          '</svg>',
      }}
    />
  );
}

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join('');
}

// Day-separator label for a ticket's timestamp ("Today" / "Yesterday" / date).
function dayKey(ts?: number): { key: string; label: string } {
  if (!ts) return { key: 'older', label: 'Earlier' };
  const d = new Date(ts);
  const now = new Date();
  const startOf = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const diff = Math.round((startOf(now) - startOf(d)) / 86_400_000);
  if (diff <= 0) return { key: 'today', label: 'Today' };
  if (diff === 1) return { key: 'yesterday', label: 'Yesterday' };
  return { key: `d${startOf(d)}`, label: d.toLocaleDateString(undefined, { month: 'long', day: 'numeric' }) };
}

type Tab = 'mine' | 'unassigned' | 'all' | 'resolved';

// PRD 1: Dashboard classification filter — Legal / Product-Support / All
type ClassFilter = 'all' | 'legal' | 'product_support';
const TABS: { key: Tab; label: string }[] = [
  { key: 'mine', label: 'Mine' },
  { key: 'unassigned', label: 'Unassigned' },
  { key: 'all', label: 'All' },
  { key: 'resolved', label: 'Resolved' },
];

function isResolved(c: Conversation): boolean {
  return c.ticketStatus === 'resolved' || c.status === 'Resolved';
}

// A teammate who can be assigned a ticket (mirrors /api/users → lib/auth).
interface DirectoryUser {
  email: string;
  name: string;
}

// The tiny owner marker on the right of each list row. Three states:
//   • unassigned        → a faint dashed empty circle ("needs an owner")
//   • assigned to me     → my initials avatar with an accent ring
//   • assigned to anyone → their initials avatar
// claimedBy is an email, so we map it to a display name via the team directory
// (falling back to the email's local part), and hash the email to a stable
// color index so a person keeps the same avatar color everywhere.
function RowAssignee({ c, users }: { c: Conversation; users: DirectoryUser[] }) {
  if (!c.assigned) {
    return <span className="mb-owner mb-owner--empty" title="Unassigned" />;
  }
  const email = c.claimedBy ?? '';
  const name = users.find((u) => u.email === email)?.name || email.split('@')[0] || '?';
  let h = 0;
  for (let i = 0; i < email.length; i++) h = (h * 31 + email.charCodeAt(i)) | 0;
  return (
    <span
      className={`mb-owner ${c.assignedToMe ? 'mb-owner--me' : ''}`}
      title={c.assignedToMe ? 'Assigned to you' : `Assigned to ${name}`}
    >
      <Avatar name={name} idx={Math.abs(h)} size={22} />
    </span>
  );
}

// PRD 4: Two-level labelling — allowed subcategories per Level 1
const SUBCATEGORIES: Record<string, string[]> = {
  legal: ['gav', 'rental_agreement', 'loan', 'ontbinding_en_vereffening'],
  product_support: ['suggestion', 'login', 'bug', 'integrations'],
};

// The four pipeline statuses a ticket can be in, with their display labels and
// the lozenge color used in the status dropdown. Mirrors the board's columns.
type TicketStatus = 'open' | 'claimed' | 'blocked' | 'resolved';
const STATUS_OPTIONS: { value: TicketStatus; label: string }[] = [
  { value: 'open', label: 'Open' },
  { value: 'claimed', label: 'Ongoing' },
  { value: 'blocked', label: 'Blocked' },
  { value: 'resolved', label: 'Resolved' },
];

export interface MinimalInboxProps {
  data: Conversation[];
  currentUser: { email: string; name: string };
  activeId: string | null;
  claiming: boolean;
  classifying: boolean;
  notice: { text: string; id: number } | null;
  onSelect: (id: string) => void;
  onClaim: (id: string) => void;
  onClassify: (id: string) => void;
  onClassifyAll: () => void;
  onReclassifyAll: () => void;
  onAssign: (id: string, email: string) => Promise<void>;
  onResolve: (id: string) => void;
  onReopen: (id: string) => void;
  onStatus: (id: string, status: TicketStatus) => void;
  onSend: (id: string, body: string) => Promise<void>;
  onDraft: (id: string) => Promise<void>;
  onReportBug: (id: string) => Promise<void>;
  onMove: (id: string, toColumn: ColumnKey) => void;
  onSync: () => Promise<void> | void;
  onRefresh: () => Promise<void> | void;
  onSignOut: () => void;
}

// "Use this draft" hand-off from the Copilot tab to the composer. The nonce
// makes each click distinct, so re-using the same draft twice still re-seeds.
interface DraftSeed {
  ticketId: string;
  text: string;
  nonce: number;
}

export default function MinimalInbox({
  data,
  currentUser,
  activeId,
  claiming,
  classifying,
  notice,
  onSelect,
  onClaim,
  onClassify,
  onClassifyAll,
  onReclassifyAll,
  onAssign,
  onResolve,
  onReopen,
  onStatus,
  onSend,
  onDraft,
  onReportBug,
  onMove,
  onSync,
  onRefresh,
  onSignOut,
}: MinimalInboxProps) {
  const [tab, setTab] = useState<Tab>('all');
  const [classFilter, setClassFilter] = useState<ClassFilter>('all');
  const [cursorId, setCursorId] = useState<string | null>(null);
  const [draftSeed, setDraftSeed] = useState<DraftSeed | null>(null);
  const [query, setQuery] = useState('');

  // The team list for the "assign to" dropdown — everyone with a login account.
  // Fetched once; the list rarely changes within a session.
  const [users, setUsers] = useState<DirectoryUser[]>([]);
  useEffect(() => {
    fetch('/api/users')
      .then((r) => (r.ok ? r.json() : { users: [] }))
      .then((d) => setUsers(d.users ?? []))
      .catch(() => setUsers([]));
  }, []);

  // The board lives at "/" and the inbox list at "/inbox", so the two views are
  // separate, bookmarkable URLs. The mode follows the address bar; on a ticket
  // URL ("/tickets/[id]") it stays put, so closing the ticket returns you to the
  // view you opened it from. Switching views just navigates to the other URL.
  const router = useRouter();
  const pathname = usePathname();
  const [mode, setMode] = useState<'inbox' | 'board'>(pathname === '/inbox' ? 'inbox' : 'board');
  useEffect(() => {
    if (pathname === '/inbox') setMode('inbox');
    else if (pathname === '/') setMode('board');
  }, [pathname]);
  const goBack = useCallback(
    () => router.push(mode === 'inbox' ? '/inbox' : '/'),
    [router, mode],
  );

  // The conversations visible under the current tab, newest first. Resolved
  // tickets live only under the Resolved tab; the others show open work. The
  // search box then narrows that list by sender name, email, or preview text.
  const items = useMemo(() => {
    const inTab = (c: Conversation) => {
      if (tab === 'resolved') return isResolved(c);
      if (isResolved(c)) return false;
      if (tab === 'mine') return c.assignedToMe;
      if (tab === 'unassigned') return !c.assigned;
      return true; // all
    };
    // PRD 1: classification filter
    const inClass = (c: Conversation) => {
      if (classFilter === 'all') return true;
      const tag = c.tags[0]?.t;
      if (classFilter === 'legal') return tag === 'legal';
      if (classFilter === 'product_support') return tag === 'product_support';
      return true;
    };
    const q = query.trim().toLowerCase();
    const matches = (c: Conversation) =>
      !q ||
      c.name.toLowerCase().includes(q) ||
      (c.preview ?? '').toLowerCase().includes(q) ||
      (c.contact.email ?? '').toLowerCase().includes(q);
    return data
      .filter((c) => inTab(c) && inClass(c) && matches(c))
      .sort((a, b) => (b.ts ?? 0) - (a.ts ?? 0));
  }, [data, tab, classFilter, query]);

  const counts = useMemo(() => {
    const open = data.filter((c) => !isResolved(c));
    return {
      mine: open.filter((c) => c.assignedToMe).length,
      unassigned: open.filter((c) => !c.assigned).length,
      all: open.length,
      resolved: data.filter(isResolved).length,
    };
  }, [data]);

  const active = activeId ? data.find((c) => c.id === activeId) ?? null : null;
  const view: 'list' | 'board' | 'thread' = active ? 'thread' : mode === 'board' ? 'board' : 'list';
  const panelConv = active ?? (cursorId ? data.find((c) => c.id === cursorId) : null) ?? items[0] ?? null;

  // The board shows everything (all four columns, including Done), so it gets
  // the full queue rather than the tab-filtered list.
  const boardItems = useMemo(() => [...data].sort((a, b) => (b.ts ?? 0) - (a.ts ?? 0)), [data]);

  // Keep the keyboard cursor on a valid row as the tab/list changes.
  useEffect(() => {
    if (view !== 'list') return;
    if (!items.length) {
      setCursorId(null);
    } else if (!items.some((c) => c.id === cursorId)) {
      setCursorId(items[0].id);
    }
  }, [items, view, cursorId]);

  // Keyboard nav. List: j/k move the cursor, Enter opens. Thread: Esc returns,
  // j/k jump to the previous/next ticket, c claims, e resolves. Ignored while
  // typing in the composer.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const el = e.target as HTMLElement | null;
      const typing = !!el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable);
      if (typing) {
        if (e.key === 'Escape') el!.blur();
        return;
      }
      if (view === 'list') {
        const idx = items.findIndex((c) => c.id === cursorId);
        if (e.key === 'j' || e.key === 'ArrowDown') {
          e.preventDefault();
          const n = items[Math.min(idx + 1, items.length - 1)];
          if (n) setCursorId(n.id);
        } else if (e.key === 'k' || e.key === 'ArrowUp') {
          e.preventDefault();
          const n = items[Math.max(idx - 1, 0)];
          if (n) setCursorId(n.id);
        } else if ((e.key === 'Enter' || e.key === 'o') && cursorId) {
          onSelect(cursorId);
        }
        return;
      }
      // thread view
      if (!active) return;
      if (e.key === 'Escape') {
        goBack();
      } else if (e.key === 'j' || e.key === 'ArrowDown' || e.key === 'k' || e.key === 'ArrowUp') {
        e.preventDefault();
        const idx = items.findIndex((c) => c.id === active.id);
        const step = e.key === 'j' || e.key === 'ArrowDown' ? 1 : -1;
        const n = items[idx + step];
        if (n) onSelect(n.id);
      } else if (e.key === 'c' && !active.assignedToMe && !isResolved(active)) {
        onClaim(active.id);
      } else if (e.key === 'e') {
        isResolved(active) ? onReopen(active.id) : onResolve(active.id);
      }
    }
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [view, items, cursorId, active, onSelect, goBack, onClaim, onResolve, onReopen]);

  return (
    <div className="minb">
      <Toast notice={notice} />
      {/* icon rail */}
      <aside className="minb-pane mb-rail">
        <div className="mb-rail__mark">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/assets/logo-full.png" alt="Instaclause" />
        </div>
        <button
          className={`mb-railbtn ${mode === 'board' ? 'is-active' : ''}`}
          title="Board"
          onClick={() => router.push('/')}
        >
          <MIcon name="board" />
        </button>
        <button
          className={`mb-railbtn ${mode === 'inbox' ? 'is-active' : ''}`}
          title="Inbox"
          onClick={() => router.push('/inbox')}
        >
          <MIcon name="inbox" />
        </button>
        <span className="mb-railbtn is-soon" title="Snoozed (coming soon)">
          <MIcon name="schedule" />
        </span>
        <span className="mb-railbtn is-soon" title="Teams (coming soon)">
          <MIcon name="groups" />
        </span>
        <div className="mb-rail__spacer" />
        <a className="mb-railbtn" href="/settings" title="Settings">
          <MIcon name="settings" />
        </a>
        <LanguageSwitcher />
        <button className="mb-railbtn" title="Sign out" onClick={onSignOut}>
          <MIcon name="logout" />
        </button>
      </aside>

      {/* center: list / board ↔ thread */}
      <section className="minb-pane mb-center">
        {view === 'list' ? (
          <ListView
            items={items}
            tab={tab}
            counts={counts}
            cursorId={cursorId}
            query={query}
            classFilter={classFilter}
            onTab={setTab}
            onQuery={setQuery}
            onClassFilter={setClassFilter}
            onSelect={onSelect}
            onResolve={onResolve}
            onClassifyAll={onClassifyAll}
            onReclassifyAll={onReclassifyAll}
            onSync={onSync}
            users={users}
          />
        ) : view === 'board' ? (
          <PipelineBoard items={boardItems} activeId={activeId} onSelect={onSelect} onMove={onMove} onClassifyAll={onClassifyAll} onReclassifyAll={onReclassifyAll} onSync={onSync} users={users} />
        ) : (
          <ThreadView
            conv={active!}
            currentUser={currentUser}
            seed={draftSeed}
            onBack={goBack}
            onResolve={onResolve}
            onReopen={onReopen}
            onSend={onSend}
          />
        )}
      </section>

      {/* contact panel */}
      <aside className="minb-pane mb-contact">
        <ContactPanel
          conv={panelConv}
          currentUser={currentUser}
          users={users}
          classifying={classifying}
          composerOpen={view === 'thread'}
          onClassify={onClassify}
          onStatus={onStatus}
          onAssign={onAssign}
          onDraft={onDraft}
          onReportBug={onReportBug}
          onRefresh={onRefresh}
          onUseDraft={(ticketId, text) => setDraftSeed({ ticketId, text, nonce: Date.now() })}
        />
        <div className="mb-contact__foot">
          <span className="brand">Instaclause Support</span>
          <div className="utils">
            <a href="/settings" title="Settings">
              <MIcon name="settings" />
            </a>
          </div>
        </div>
      </aside>
    </div>
  );
}

/* ===================== Toast ===================== */
// A small confirmation message that slides in (bottom-right), then auto-dismisses
// a few seconds later. Driven by the `notice` prop from Inbox — each new notice
// has a fresh `id`, which restarts the timer even if the text repeats.
function Toast({ notice }: { notice: { text: string; id: number } | null }) {
  const [shown, setShown] = useState<{ text: string; id: number } | null>(null);
  useEffect(() => {
    if (!notice) return;
    setShown(notice);
    const t = setTimeout(() => setShown(null), 4000);
    return () => clearTimeout(t);
  }, [notice]);
  if (!shown) return null;
  return (
    <div className="mb-toast" role="status" aria-live="polite">
      {shown.text}
    </div>
  );
}

/* ===================== Overflow menu ===================== */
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

/* ===================== Language switcher (PRD 6) ===================== */
function LanguageSwitcher() {
  const { locale, setLocale } = useI18n();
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
  const labels: Record<Locale, string> = { en: '🇬🇧', nl: '🇧🇪', fr: '🇫🇷' };
  return (
    <div className="mb-langsw" ref={ref}>
      <button
        className="mb-railbtn"
        title="Language"
        onClick={() => setOpen((o) => !o)}
      >
        <span style={{ fontSize: 16 }}>{labels[locale]}</span>
      </button>
      {open && (
        <div className="mb-langsw__menu">
          {LOCALES.map((l) => (
            <button
              key={l}
              className={`mb-langsw__opt ${l === locale ? 'is-active' : ''}`}
              onClick={() => { setLocale(l); setOpen(false); }}
            >
              {labels[l]} {l === 'en' ? 'English' : l === 'nl' ? 'Nederlands' : 'Français'}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/* ===================== List ===================== */
function ListView({
  items,
  tab,
  counts,
  cursorId,
  query,
  classFilter,
  onTab,
  onQuery,
  onClassFilter,
  onSelect,
  onResolve,
  onClassifyAll,
  onReclassifyAll,
  onSync,
  users,
}: {
  items: Conversation[];
  tab: Tab;
  counts: Record<Tab, number>;
  cursorId: string | null;
  query: string;
  classFilter: ClassFilter;
  onTab: (t: Tab) => void;
  onQuery: (q: string) => void;
  onClassFilter: (f: ClassFilter) => void;
  onSelect: (id: string) => void;
  onResolve: (id: string) => void;
  onClassifyAll: () => void;
  onReclassifyAll: () => void;
  onSync: () => Promise<void> | void;
  users: DirectoryUser[];
}) {
  // Group rows under day separators, preserving the newest-first order.
  const groups: { label: string; rows: Conversation[] }[] = [];
  let lastKey = '';
  for (const c of items) {
    const { key, label } = dayKey(c.ts);
    if (key !== lastKey) {
      groups.push({ label, rows: [] });
      lastKey = key;
    }
    groups[groups.length - 1].rows.push(c);
  }

  return (
    <>
      <div className="mb-topbar">
        {TABS.map((t) => (
          <button
            key={t.key}
            className={`mb-tab ${tab === t.key ? 'is-active' : ''}`}
            onClick={() => onTab(t.key)}
          >
            {t.label} <span className="ct">{counts[t.key]}</span>
          </button>
        ))}
      </div>
      {/* PRD 1: Dashboard classification filter */}
      <div className="mb-classfilter">
        {([['all', 'All'], ['legal', '⚖ Legal'], ['product_support', '🛠 Product-Support']] as [ClassFilter, string][]).map(([key, label]) => (
          <button
            key={key}
            className={`mb-classbtn ${classFilter === key ? 'is-active' : ''}`}
            onClick={() => onClassFilter(key)}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="mb-search-row">
        <div className="mb-search">
          <MIcon name="search" />
          <input
            type="text"
            placeholder="Search by sender, email, or message…"
            value={query}
            onChange={(e) => onQuery(e.target.value)}
          />
          {query && (
            <button type="button" className="mb-search__clear" title="Clear" onClick={() => onQuery('')}>
              <MIcon name="close" />
            </button>
          )}
        </div>
        <OverflowMenu items={[
          { label: 'Sync inbox', onClick: onSync },
          { label: 'Classify all unclassified', onClick: onClassifyAll },
          { label: 'Re-classify all tickets', onClick: onReclassifyAll },
        ]} />
      </div>
      <div className="mb-listscroll">
        {!items.length ? (
          <div className="mb-empty">
            {query ? `No conversations match “${query}”.` : 'There are no conversations to display.'}
          </div>
        ) : (
          groups.map((g, gi) => (
            <div key={gi}>
              <div className="mb-daysep">{g.label}</div>
              {g.rows.map((c) => (
                <div
                  key={c.id}
                  className={`mb-row ${c.unread ? 'is-unread' : ''} ${c.id === cursorId ? 'is-active' : ''}`}
                  onClick={() => onSelect(c.id)}
                >
                  <div className="mb-row__dot">
                    <i />
                  </div>
                  <div className="mb-row__name">{c.name}</div>
                  <div className="mb-row__text">
                    <span className="mb-row__prev">{c.preview}</span>
                  </div>
                  <div className="mb-row__right">
                    <div className="mb-row__acts">
                      <span
                        className="mb-mi done"
                        title="Resolve"
                        onClick={(e) => {
                          e.stopPropagation();
                          onResolve(c.id);
                        }}
                      >
                        <MIcon name="check" />
                      </span>
                    </div>
                    {c.priority === 'High' && <span className="mb-prio" title="High priority" />}
                    <RowAssignee c={c} users={users} />
                    <span className="mb-row__time">{c.time}</span>
                  </div>
                </div>
              ))}
            </div>
          ))
        )}
      </div>
    </>
  );
}

/* ===================== Thread ===================== */
function ThreadView({
  conv,
  currentUser,
  seed,
  onBack,
  onResolve,
  onReopen,
  onSend,
}: {
  conv: Conversation;
  currentUser: { email: string; name: string };
  seed: DraftSeed | null;
  onBack: () => void;
  onResolve: (id: string) => void;
  onReopen: (id: string) => void;
  onSend: (id: string, body: string) => Promise<void>;
}) {
  const [reply, setReply] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const msgsRef = useRef<HTMLDivElement>(null);
  const replyRef = useRef<HTMLTextAreaElement>(null);
  const resolved = isResolved(conv);

  // Reset the composer and scroll to top when switching tickets.
  useEffect(() => {
    setReply('');
    setError(null);
    if (msgsRef.current) msgsRef.current.scrollTop = 0;
  }, [conv.id]);

  // "Use this draft" in the Copilot tab: drop the draft text into the composer
  // (keyed on the nonce so clicking again re-seeds even with the same text).
  useEffect(() => {
    if (seed && seed.ticketId === conv.id) {
      setReply(seed.text);
      replyRef.current?.focus();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seed?.nonce]);

  // Auto-grow the composer with its content (AI drafts span paragraphs).
  useEffect(() => {
    const el = replyRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 220)}px`;
  }, [reply]);

  async function send() {
    const body = reply.trim();
    if (!body || sending) return;
    setSending(true);
    setError(null);
    try {
      await onSend(conv.id, body);
      setReply('');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Send failed');
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="mb-thread">
      <div className="mb-thread__top">
        <button className="mb-backbtn" title="Back to list (Esc)" onClick={onBack}>
          <MIcon name="arrow_back" />
        </button>
        <div className="mb-thread__titlewrap">
          <div className="mb-thread__title">{conv.name}</div>
          <div className="mb-thread__hint">
            <kbd>Esc</kbd> to go back · <kbd>e</kbd> to {resolved ? 're-open' : 'resolve'}
          </div>
        </div>
        <div className="mb-thread__acts">
          {resolved ? (
            <button className="mb-resolve is-reopen" title="Re-open" onClick={() => onReopen(conv.id)}>
              <MIcon name="refresh" /> Re-open
            </button>
          ) : (
            <button className="mb-resolve" title="Resolve" onClick={() => onResolve(conv.id)}>
              <MIcon name="check" /> Resolve
            </button>
          )}
        </div>
      </div>

      <div className="mb-msgs" ref={msgsRef}>
        <div className="mb-msgwrap">
          {conv.msgs.map((m, i) => (
            <MessageCard key={i} m={m} conv={conv} currentUser={currentUser} />
          ))}
        </div>
      </div>

      <div className="mb-composer">
        {error && (
          <div style={{ maxWidth: 860, margin: '0 auto 8px', color: 'var(--error)', fontSize: 13 }}>{error}</div>
        )}
        <div className="mb-composer__inner">
          <textarea
            ref={replyRef}
            rows={1}
            value={reply}
            placeholder={`Reply to ${conv.name.split(' ')[0]}`}
            disabled={sending}
            onChange={(e) => setReply(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                send();
              }
            }}
          />
          <button className="mb-sendbtn" title="Send" disabled={sending || !reply.trim()} onClick={send}>
            <MIcon name="send" />
          </button>
        </div>
      </div>
    </div>
  );
}

function MessageCard({
  m,
  conv,
  currentUser,
}: {
  m: Message;
  conv: Conversation;
  currentUser: { email: string; name: string };
}) {
  if (m.type === 'sep' || m.type === 'sys') {
    return <div className="mb-sys" dangerouslySetInnerHTML={{ __html: m.t }} />;
  }
  if (m.type === 'note') {
    return (
      <div className="mb-notecard">
        <div className="mb-notecard__l">
          <MIcon name="lock" /> Private note · only your team
        </div>
        <div className="mb-notecard__b" dangerouslySetInnerHTML={{ __html: m.html }} />
        <div className="mb-notecard__m">
          {m.who} · {m.at}
        </div>
      </div>
    );
  }
  const isOut = m.type === 'out';
  const from = isOut ? currentUser.name || 'You' : conv.name;
  const addr = isOut ? currentUser.email : conv.contact.email;
  return (
    <div className={`mb-mail ${isOut ? 'out' : ''}`}>
      <div className="mb-mail__head">
        <span className="mb-mail__from">
          {from}
          {isOut && <MIcon name="verified" />}
        </span>
        <span className="mb-mail__date">{m.at}</span>
      </div>
      {addr && <div className="mb-mail__addr">{addr}</div>}
      <div className="mb-mail__body">
        {m.html ? (
          // Server-sanitised HTML (same source the standard thread renders).
          <div className="mb-mail__html" dangerouslySetInnerHTML={{ __html: m.html }} />
        ) : (
          m.t
            .split(/\n{2,}/)
            .filter(Boolean)
            .map((p, i) => <p key={i}>{p}</p>)
        )}
      </div>
    </div>
  );
}

/* ===================== Contact panel ===================== */
function ContactPanel({
  conv,
  currentUser,
  users,
  classifying,
  composerOpen,
  onClassify,
  onStatus,
  onAssign,
  onDraft,
  onReportBug,
  onRefresh,
  onUseDraft,
}: {
  conv: Conversation | null;
  currentUser: { email: string; name: string };
  users: DirectoryUser[];
  classifying: boolean;
  composerOpen: boolean;
  onClassify: (id: string) => void;
  onStatus: (id: string, status: TicketStatus) => void;
  onAssign: (id: string, email: string) => Promise<void>;
  onDraft: (id: string) => Promise<void>;
  onReportBug: (id: string) => Promise<void>;
  onRefresh: () => Promise<void> | void;
  onUseDraft: (ticketId: string, text: string) => void;
}) {
  const [assigning, setAssigning] = useState(false);
  if (!conv) return <div className="mb-contact__scroll" />;
  const idx = Math.max(0, conv.name.charCodeAt(0)) % AV.length;
  const a = AV[idx];
  // The ticket's current pipeline status drives the status dropdown. DB tickets
  // carry one of the four statuses; older mock rows only know resolved-or-not.
  const ticketStatus: TicketStatus =
    (STATUS_OPTIONS.some((s) => s.value === conv.ticketStatus)
      ? (conv.ticketStatus as TicketStatus)
      : isResolved(conv) ? 'resolved' : 'open');
  const tag = conv.tags[0];

  async function handleAssign(email: string) {
    if (!email || assigning || !conv || email === conv.claimedBy) return;
    setAssigning(true);
    try {
      await onAssign(conv.id, email);
    } finally {
      setAssigning(false);
    }
  }

  const secondary = [conv.contact.company, conv.contact.role, conv.contact.location, conv.contact.phone].filter(Boolean);

  // Options for the "assign to" picker. If the current assignee isn't a known
  // login user (e.g. a seeded test email), surface it anyway so the dropdown
  // still shows who the ticket belongs to.
  const assignOptions = conv.assigned && conv.claimedBy && !users.some((u) => u.email === conv.claimedBy)
    ? [{ email: conv.claimedBy, name: conv.claimedBy }, ...users]
    : users;

  return (
    <div className="mb-contact__scroll">
      {/* compact identity header — avatar + name + email on one line */}
      <div className="mb-chead">
        <span className="mb-av" style={{ background: a.bg, color: a.fg }}>
          {initials(conv.name)}
        </span>
        <div className="mb-chead__id">
          <div className="mb-chead__name">{conv.name}</div>
          <div className="mb-chead__email">{conv.contact.email}</div>
        </div>
        {tag && (
          <span className="mb-chead__more">
            <OverflowMenu
              items={[
                { label: classifying ? 'Re-classifying…' : 'Re-classify', onClick: () => onClassify(conv.id) },
              ]}
            />
          </span>
        )}
      </div>

      {/* status · priority · classification · assignee — wrapping chips */}
      <div className="mb-chips">
        <select
          className={`mb-loz mb-status mb-status--${ticketStatus}`}
          value={ticketStatus}
          onChange={(e) => onStatus(conv.id, e.target.value as TicketStatus)}
        >
          {STATUS_OPTIONS.map((s) => (
            <option key={s.value} value={s.value}>{s.label}</option>
          ))}
        </select>
        {conv.priority === 'High' ? (
          <span className="mb-loz mb-loz--high">High</span>
        ) : (
          <span className="mb-chip-muted">Normal</span>
        )}
        {tag ? (
          <span className="mb-loz mb-loz--tag">{tag.t}</span>
        ) : (
          <SecondaryButton disabled={classifying} onClick={() => onClassify(conv.id)}>
            {classifying ? 'Classifying…' : 'Classify'}
          </SecondaryButton>
        )}
        {/* PRD 4: Level 2 subcategory dropdown */}
        {tag && SUBCATEGORIES[tag.t] && (
          <SubcategoryPicker
            ticketId={conv.id}
            classification={tag.t}
            subcategory={conv.subcategory}
          />
        )}
        {/* PRD 4: Suggestion priority */}
        {conv.subcategory === 'suggestion' && (
          <SuggestionPriorityPicker
            ticketId={conv.id}
            priority={conv.suggestionPriority}
          />
        )}
        <span className="mb-chip-group">
          <span className="mb-assignee">
            <MIcon name="person" />
            <select
              className="mb-assignee__select"
              value={conv.assigned ? conv.claimedBy ?? '' : ''}
              disabled={assigning}
              onChange={(e) => handleAssign(e.target.value)}
            >
              {!conv.assigned && <option value="">Assign to…</option>}
              {assignOptions.map((u) => (
                <option key={u.email} value={u.email}>
                  {u.email === currentUser.email ? `${u.name} (you)` : u.name}
                </option>
              ))}
            </select>
          </span>
        </span>
      </div>

      {/* secondary contact details — one muted line */}
      {secondary.length > 0 && (
        <div className="mb-csecondary">{secondary.join(' · ')}</div>
      )}

      {/* PRD 2: Integration links — Custify & HubSpot */}
      <IntegrationLinks email={conv.contact.email} />

      {/* Bug → Linear: file a bug, or show its Linear status / "fix shipped" nudge */}
      <BugBlock conv={conv} onReportBug={onReportBug} onRefresh={onRefresh} />

      {/* Copilot — always visible below the contact summary */}
      <div className="mb-copilot-head">
        <MIcon name="sparkle" /> Copilot
      </div>
      <CopilotTab
        conv={conv}
        composerOpen={composerOpen}
        onDraft={onDraft}
        onRefresh={onRefresh}
        onUseDraft={onUseDraft}
      />

      {/* PRD 5: Comments / annotations on the ticket */}
      <CommentsSection ticketId={conv.id} draftId={conv.draft?.id} />
    </div>
  );
}

/* ===================== Comments section (PRD 5) ===================== */
function CommentsSection({ ticketId, draftId }: { ticketId: string; draftId?: string }) {
  interface Comment {
    id: string;
    authorEmail: string;
    body: string;
    onDraftId: string | null;
    createdAt: string;
  }
  const [comments, setComments] = useState<Comment[]>([]);
  const [body, setBody] = useState('');
  const [posting, setPosting] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setLoaded(false);
    fetch(`/api/tickets/comments?ticketId=${ticketId}`)
      .then((r) => r.json())
      .then((d) => { setComments(d.comments ?? []); setLoaded(true); })
      .catch(() => setLoaded(true));
  }, [ticketId]);

  async function post() {
    if (!body.trim() || posting) return;
    setPosting(true);
    try {
      await fetch('/api/tickets/comments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ticketId, body: body.trim(), onDraftId: draftId }),
      });
      setBody('');
      // reload comments
      const r = await fetch(`/api/tickets/comments?ticketId=${ticketId}`);
      const d = await r.json();
      setComments(d.comments ?? []);
    } finally {
      setPosting(false);
    }
  }

  return (
    <div className="mb-comments">
      <div className="mb-comments__head">
        <MIcon name="groups" /> Comments
      </div>
      <div className="mb-comments__list">
        {loaded && comments.length === 0 && (
          <div className="mb-comments__empty">No comments yet.</div>
        )}
        {comments.map((c) => (
          <div key={c.id} className="mb-comment">
            <div className="mb-comment__meta">
              <span className="mb-comment__author">{c.authorEmail.split('@')[0]}</span>
              <span className="mb-comment__time">
                {new Date(c.createdAt).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
            <div className="mb-comment__body">{c.body}</div>
            {c.onDraftId && <div className="mb-comment__draft">on draft</div>}
          </div>
        ))}
      </div>
      <div className="mb-comments__input">
        <input
          type="text"
          placeholder="Add a comment…"
          value={body}
          disabled={posting}
          onChange={(e) => setBody(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') post(); }}
        />
        <button disabled={posting || !body.trim()} onClick={post}>Post</button>
      </div>
    </div>
  );
}

/* ===================== Copilot tab ===================== */
// The AI draft for the selected ticket. Drafts are generated by the n8n
// draft-writer (automatically after classification, or via the button here) and
// arrive asynchronously: while a request is in flight (draftRequestedAt set,
// cleared again when the draft is stored) this tab polls for the result. The
// draft is plain text only — a human reads, edits, and sends it.
const DRAFTING_TIMEOUT_MS = 2 * 60_000; // after this, assume the request died
const DRAFTING_POLL_MS = 4_000;

function CopilotTab({
  conv,
  composerOpen,
  onDraft,
  onRefresh,
  onUseDraft,
}: {
  conv: Conversation;
  composerOpen: boolean;
  onDraft: (id: string) => Promise<void>;
  onRefresh: () => Promise<void> | void;
  onUseDraft: (ticketId: string, text: string) => void;
}) {
  const [requesting, setRequesting] = useState(false);
  const draft = conv.draft;
  const drafting =
    !!conv.draftRequestedAt && Date.now() - conv.draftRequestedAt < DRAFTING_TIMEOUT_MS;

  // While a draft is being written, poll so it appears without a manual refresh.
  // Stops by itself when the draft lands (the stamp is cleared server-side) or
  // when the request goes stale (n8n down → the button comes back).
  useEffect(() => {
    if (!drafting) return;
    const t = setInterval(() => onRefresh(), DRAFTING_POLL_MS);
    return () => clearInterval(t);
  }, [drafting, onRefresh]);

  async function request() {
    if (requesting) return;
    setRequesting(true);
    try {
      await onDraft(conv.id);
    } finally {
      setRequesting(false);
    }
  }

  const busy = requesting || drafting;

  if (!draft) {
    return (
      <div className="mb-copilot">
        {busy ? (
          <>
            <span className="mb-spin" />
            <div className="mb-copilot__lead">Drafting a reply…</div>
            <div className="mb-copilot__sub">
              The AI is reading this email and the knowledge base. The draft appears here in a few
              seconds.
            </div>
          </>
        ) : (
          <>
            <MIcon name="sparkle" className="mb-copilot__spark" />
            <div className="mb-copilot__lead">No draft yet</div>
            <div className="mb-copilot__sub">
              Ask the AI to draft a reply to {conv.name.split(' ')[0]}, grounded in the help docs.
              You review and send — nothing goes out by itself.
            </div>
            <button className="mb-cbtn" onClick={request}>
              <MIcon name="sparkle" /> Draft a reply
            </button>
          </>
        )}
      </div>
    );
  }

  return (
    <div className="mb-copilot mb-copilot--draft">
      <div className="mb-copilot__body">
        {draft.body
          .split(/\n{2,}/)
          .filter(Boolean)
          .map((p, i) => (
            <p key={i}>{p}</p>
          ))}
      </div>

      {draft.citations.length > 0 && (
        <div className="mb-copilot__cites">
          <div className="mb-copilot__citehead">
            <MIcon name="book" /> Grounded in
          </div>
          {draft.citations.map((c) => (
            <a key={c.notionPageId} href={c.pageUrl} target="_blank" rel="noopener noreferrer">
              {c.pageTitle}
            </a>
          ))}
        </div>
      )}

      <div className="mb-copilot__meta">
        {draft.model} ·{' '}
        {new Date(draft.createdAt).toLocaleTimeString('en-GB', {
          hour: '2-digit',
          minute: '2-digit',
        })}
        {busy && (
          <span className="mb-copilot__redraft">
            <span className="mb-spin mb-spin--sm" /> writing a new draft…
          </span>
        )}
      </div>

      <div className="mb-copilot__acts">
        <button
          className="mb-cbtn"
          disabled={busy || !composerOpen}
          title={composerOpen ? 'Copy the draft into the reply box' : 'Open the ticket first'}
          onClick={() => onUseDraft(conv.id, draft.body)}
        >
          Use this draft
        </button>
        <button className="mb-cbtn mb-cbtn--ghost" disabled={busy} onClick={request}>
          <MIcon name="refresh" /> Regenerate
        </button>
      </div>
    </div>
  );
}

/* ===================== Integration links (PRD 2) ===================== */
function IntegrationLinks({ email }: { email: string }) {
  if (!email) return null;
  const domain = email.split('@')[1];
  if (!domain) return null;
  // Search URLs — no API key needed. Custify: search by domain; HubSpot: search by domain.
  const custifyUrl = `https://app.custify.com/companies?search=${encodeURIComponent(domain)}`;
  const hubspotUrl = `https://app.hubspot.com/contacts/search?query=${encodeURIComponent(domain)}`;
  return (
    <div className="mb-integrations">
      <a href={custifyUrl} target="_blank" rel="noopener noreferrer" className="mb-intlink">
        <MIcon name="external" /> Open in Custify
      </a>
      <a href={hubspotUrl} target="_blank" rel="noopener noreferrer" className="mb-intlink">
        <MIcon name="external" /> Open in HubSpot
      </a>
    </div>
  );
}

/* ===================== Subcategory picker (PRD 4) ===================== */
function SubcategoryPicker({
  ticketId,
  classification,
  subcategory,
}: {
  ticketId: string;
  classification: string;
  subcategory?: string;
}) {
  const subs = SUBCATEGORIES[classification] ?? [];
  const [saving, setSaving] = useState(false);
  async function onChange(val: string) {
    setSaving(true);
    try {
      await fetch('/api/tickets/subcategory', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ticketId, subcategory: val || null }),
      });
    } finally {
      setSaving(false);
    }
  }
  return (
    <select
      className="mb-loz mb-loz--sub"
      value={subcategory ?? ''}
      disabled={saving}
      onChange={(e) => onChange(e.target.value)}
    >
      <option value="">subcategory…</option>
      {subs.map((s) => (
        <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>
      ))}
    </select>
  );
}

/* ===================== Suggestion priority picker (PRD 4) ===================== */
function SuggestionPriorityPicker({
  ticketId,
  priority,
}: {
  ticketId: string;
  priority?: string;
}) {
  const [saving, setSaving] = useState(false);
  async function onChange(val: string) {
    setSaving(true);
    try {
      await fetch('/api/tickets/suggestion-priority', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ticketId, priority: val || null }),
      });
    } finally {
      setSaving(false);
    }
  }
  return (
    <select
      className="mb-loz mb-loz--priority"
      value={priority ?? ''}
      disabled={saving}
      onChange={(e) => onChange(e.target.value)}
    >
      <option value="">priority…</option>
      <option value="nice_to_have">Nice-to-have</option>
      <option value="worth_pursuing">Worth pursuing</option>
    </select>
  );
}

/* ===================== Bug → Linear block ===================== */
// Where the ticket sits in the Bug→Linear flow (see PRDs/BUG_TO_LINEAR.md):
// a "Report as bug" button, a "Filing…" spinner, a retry on failure, the DEV-###
// link ("blocked on dev"), or the "fix shipped — reply" nudge once Linear hits
// "Done". While filing it polls so the badge appears without a manual refresh
// (mirrors the Copilot tab's drafting poll).
const FILING_POLL_MS = 4_000;

function BugBlock({
  conv,
  onReportBug,
  onRefresh,
}: {
  conv: Conversation;
  onReportBug: (id: string) => Promise<void>;
  onRefresh: () => Promise<void> | void;
}) {
  const [requesting, setRequesting] = useState(false);
  const state = linearState(conv);
  const resolved = isResolved(conv);

  // Poll while the bug is being filed, so the DEV-### link appears on its own.
  useEffect(() => {
    if (state !== 'filing') return;
    const t = setInterval(() => onRefresh(), FILING_POLL_MS);
    return () => clearInterval(t);
  }, [state, onRefresh]);

  async function report() {
    if (requesting) return;
    setRequesting(true);
    try {
      await onReportBug(conv.id);
    } finally {
      setRequesting(false);
    }
  }

  const issueLink = conv.linearIssueUrl && conv.linearIssueKey && (
    <a
      className="mb-bug__link"
      href={conv.linearIssueUrl}
      target="_blank"
      rel="noopener noreferrer"
    >
      <MIcon name="external" /> {conv.linearIssueKey}
    </a>
  );

  if (state === 'done') {
    return (
      <div className="mb-bug mb-bug--done">
        <div className="mb-bug__lead">
          <MIcon name="flag" /> Fix shipped — reply to the customer
        </div>
        {issueLink}
      </div>
    );
  }
  if (state === 'linked') {
    return (
      <div className="mb-bug mb-bug--linked">
        <div className="mb-bug__lead">
          <MIcon name="bug" /> Blocked on dev
        </div>
        {issueLink}
      </div>
    );
  }
  if (state === 'filing' || requesting) {
    return (
      <div className="mb-bug mb-bug--filing">
        <span className="mb-spin mb-spin--sm" /> Filing bug in Linear…
      </div>
    );
  }
  if (state === 'failed') {
    return (
      <div className="mb-bug mb-bug--failed">
        <div className="mb-bug__lead">Couldn’t file the bug</div>
        <button className="mb-cbtn mb-cbtn--ghost" onClick={report}>
          <MIcon name="refresh" /> Retry
        </button>
      </div>
    );
  }
  // state === 'none' — offer to file it, but only while the ticket is still open.
  if (resolved) return null;
  return (
    <button className="mb-cbtn mb-cbtn--ghost mb-bug__report" onClick={report}>
      <MIcon name="bug" /> Report as bug
    </button>
  );
}
