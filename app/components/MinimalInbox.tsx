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
import { AV, Conversation, Message } from '@/lib/mockData';
import SecondaryButton from './SecondaryButton';

// Inline line-icons (ported subset of the prototype's set). Self-contained so
// the minimal layout doesn't depend on the app's Material-style Icon component.
const ICONS: Record<string, string> = {
  inbox:
    '<polyline points="22 12 16 12 14 15 10 15 8 12 2 12"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>',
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
const TABS: { key: Tab; label: string }[] = [
  { key: 'mine', label: 'Mine' },
  { key: 'unassigned', label: 'Unassigned' },
  { key: 'all', label: 'All' },
  { key: 'resolved', label: 'Resolved' },
];

function isResolved(c: Conversation): boolean {
  return c.ticketStatus === 'resolved' || c.status === 'Resolved';
}

export interface MinimalInboxProps {
  data: Conversation[];
  currentUser: { email: string; name: string };
  activeId: string | null;
  claiming: boolean;
  classifying: boolean;
  onSelect: (id: string) => void;
  onBack: () => void;
  onClaim: (id: string) => void;
  onClassify: (id: string) => void;
  onResolve: (id: string) => void;
  onReopen: (id: string) => void;
  onSend: (id: string, body: string) => Promise<void>;
  onDraft: (id: string) => Promise<void>;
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
  onSelect,
  onBack,
  onClaim,
  onClassify,
  onResolve,
  onReopen,
  onSend,
  onDraft,
  onRefresh,
  onSignOut,
}: MinimalInboxProps) {
  const [tab, setTab] = useState<Tab>('all');
  const [cursorId, setCursorId] = useState<string | null>(null);
  const [draftSeed, setDraftSeed] = useState<DraftSeed | null>(null);

  // The conversations visible under the current tab, newest first. Resolved
  // tickets live only under the Resolved tab; the others show open work.
  const items = useMemo(() => {
    const inTab = (c: Conversation) => {
      if (tab === 'resolved') return isResolved(c);
      if (isResolved(c)) return false;
      if (tab === 'mine') return c.assignedToMe;
      if (tab === 'unassigned') return !c.assigned;
      return true; // all
    };
    return data.filter(inTab).sort((a, b) => (b.ts ?? 0) - (a.ts ?? 0));
  }, [data, tab]);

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
  const view: 'list' | 'thread' = active ? 'thread' : 'list';
  const panelConv = active ?? (cursorId ? data.find((c) => c.id === cursorId) : null) ?? items[0] ?? null;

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
        onBack();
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
  }, [view, items, cursorId, active, onSelect, onBack, onClaim, onResolve, onReopen]);

  return (
    <div className="minb">
      {/* icon rail */}
      <aside className="minb-pane mb-rail">
        <div className="mb-rail__mark">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/assets/logo-full.png" alt="Instaclause" />
        </div>
        <button className="mb-railbtn is-active" title="Inbox">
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
        <button className="mb-railbtn" title="Sign out" onClick={onSignOut}>
          <MIcon name="logout" />
        </button>
      </aside>

      {/* center: list ↔ thread */}
      <section className="minb-pane mb-center">
        {view === 'list' ? (
          <ListView
            items={items}
            tab={tab}
            counts={counts}
            cursorId={cursorId}
            onTab={setTab}
            onSelect={onSelect}
            onResolve={onResolve}
          />
        ) : (
          <ThreadView
            conv={active!}
            currentUser={currentUser}
            seed={draftSeed}
            onBack={onBack}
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
          claiming={claiming}
          classifying={classifying}
          composerOpen={view === 'thread'}
          onClaim={onClaim}
          onClassify={onClassify}
          onDraft={onDraft}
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

/* ===================== List ===================== */
function ListView({
  items,
  tab,
  counts,
  cursorId,
  onTab,
  onSelect,
  onResolve,
}: {
  items: Conversation[];
  tab: Tab;
  counts: Record<Tab, number>;
  cursorId: string | null;
  onTab: (t: Tab) => void;
  onSelect: (id: string) => void;
  onResolve: (id: string) => void;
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
      <div className="mb-listscroll">
        {!items.length ? (
          <div className="mb-empty">There are no conversations to display.</div>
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
  claiming,
  classifying,
  composerOpen,
  onClaim,
  onClassify,
  onDraft,
  onRefresh,
  onUseDraft,
}: {
  conv: Conversation | null;
  currentUser: { email: string; name: string };
  claiming: boolean;
  classifying: boolean;
  composerOpen: boolean;
  onClaim: (id: string) => void;
  onClassify: (id: string) => void;
  onDraft: (id: string) => Promise<void>;
  onRefresh: () => Promise<void> | void;
  onUseDraft: (ticketId: string, text: string) => void;
}) {
  const [panelTab, setPanelTab] = useState<'contact' | 'copilot'>('contact');
  if (!conv) return <div className="mb-contact__scroll" />;
  const idx = Math.max(0, conv.name.charCodeAt(0)) % AV.length;
  const a = AV[idx];
  const resolved = isResolved(conv);
  const assignee = conv.assignedToMe ? currentUser.name : conv.assigned ? 'Claimed' : 'Unassigned';
  const tag = conv.tags[0];

  const tabs = (
    <div className="mb-ptabs">
      <button
        className={`mb-ptab ${panelTab === 'contact' ? 'is-active' : ''}`}
        onClick={() => setPanelTab('contact')}
      >
        Contact
      </button>
      <button
        className={`mb-ptab ${panelTab === 'copilot' ? 'is-active' : ''}`}
        onClick={() => setPanelTab('copilot')}
      >
        <MIcon name="sparkle" /> Copilot
      </button>
    </div>
  );

  if (panelTab === 'copilot') {
    return (
      <div className="mb-contact__scroll">
        {tabs}
        <CopilotTab
          conv={conv}
          composerOpen={composerOpen}
          onDraft={onDraft}
          onRefresh={onRefresh}
          onUseDraft={onUseDraft}
        />
      </div>
    );
  }

  return (
    <div className="mb-contact__scroll">
      {tabs}
      <div className="mb-contact__name">{conv.name}</div>
      <div className="mb-contact__email">
        <span className="mb-av" style={{ background: a.bg, color: a.fg }}>
          {initials(conv.name)}
        </span>
        <span>{conv.contact.email}</span>
      </div>

      <div className="mb-cmeta">
        <div className="mb-cmeta__row">
          <span className="k">
            <MIcon name="person" /> Assignee
          </span>
          {conv.assigned && !conv.assignedToMe ? (
            <span className="v">{assignee}</span>
          ) : conv.assignedToMe ? (
            <span className="v">{currentUser.name}</span>
          ) : (
            <button
              className="mb-loz mb-loz--open"
              style={{ border: 'none', cursor: 'pointer' }}
              disabled={claiming}
              onClick={() => onClaim(conv.id)}
            >
              {claiming ? 'Claiming…' : 'Claim'}
            </button>
          )}
        </div>
        <div className="mb-cmeta__row">
          <span className="k">
            <MIcon name="status" /> Status
          </span>
          <span className={`mb-loz ${resolved ? 'mb-loz--resolved' : 'mb-loz--open'}`}>
            {resolved ? 'Resolved' : 'Open'}
          </span>
        </div>
        <div className="mb-cmeta__row">
          <span className="k">
            <MIcon name="flag" /> Priority
          </span>
          {conv.priority === 'High' ? (
            <span className="mb-loz mb-loz--high">High</span>
          ) : (
            <span className="v">Normal</span>
          )}
        </div>
        <div className="mb-cmeta__row">
          <span className="k">
            <MIcon name="tag" /> Classification
          </span>
          {tag ? (
            <span className="mb-loz mb-loz--tag">{tag.t}</span>
          ) : (
            <SecondaryButton disabled={classifying} onClick={() => onClassify(conv.id)}>
              {classifying ? 'Classifying…' : 'Classify'}
            </SecondaryButton>
          )}
        </div>
        {conv.contact.role && (
          <div className="mb-cmeta__row">
            <span className="k">
              <MIcon name="business" /> Role
            </span>
            <span className="v">{conv.contact.role}</span>
          </div>
        )}
        {conv.contact.company && (
          <div className="mb-cmeta__row">
            <span className="k">
              <MIcon name="business" /> Company
            </span>
            <span className="v">{conv.contact.company}</span>
          </div>
        )}
        {conv.contact.location && (
          <div className="mb-cmeta__row">
            <span className="k">
              <MIcon name="place" /> Location
            </span>
            <span className="v">{conv.contact.location}</span>
          </div>
        )}
        {conv.contact.phone && (
          <div className="mb-cmeta__row">
            <span className="k">
              <MIcon name="phone" /> Phone
            </span>
            <span className="v">{conv.contact.phone}</span>
          </div>
        )}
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
