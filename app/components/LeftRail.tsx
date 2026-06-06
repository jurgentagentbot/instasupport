'use client';

import { useState } from 'react';
import Icon from './Icon';

/** The rail filters that are wired to real data. */
export type RailView = 'inbox' | 'all' | 'unattended' | 'email';

/** Human label for each wired view, reused by the conversation list header. */
export const VIEW_LABEL: Record<RailView, string> = {
  inbox: 'My Inbox',
  all: 'All conversations',
  unattended: 'Unattended',
  email: 'Email',
};

/**
 * Left navigation rail.
 *
 * Wired items (My Inbox, All conversations, Unattended, Email) actually filter
 * the conversation list and show live counts. Items that have no real backing
 * data yet (Mentions, Teams, other channels) are shown but dimmed and inert —
 * nothing is faked.
 */
// First letters of up to two words, e.g. "Nina Dewael" → "ND", "jane" → "J".
function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join('');
}

export default function LeftRail({
  view,
  counts,
  onView,
  currentUser,
  onSignOut,
}: {
  view: RailView;
  counts: Record<RailView, number>;
  onView: (v: RailView) => void;
  currentUser: { email: string; name: string };
  onSignOut: () => void;
}) {
  const [collapsed, setCollapsed] = useState(false);
  return (
    <aside className={`pane rail ${collapsed ? 'is-collapsed' : ''}`}>
      <div className="rail__top">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/assets/logo-full.png" alt="Instaclause" />
        <button
          className="rail__toggle"
          onClick={() => setCollapsed((c) => !c)}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          <Icon name={collapsed ? 'chevron_right' : 'chevron_left'} />
        </button>
      </div>
      <div className="rail__search">
        <Icon name="search" />
        <input type="text" placeholder="Search conversations" />
      </div>
      <nav className="rail__nav">
        <div
          className={`navitem ${view === 'inbox' ? 'is-active' : ''}`}
          onClick={() => onView('inbox')}
        >
          <Icon name="inbox" /> My Inbox <span className="count">{counts.inbox}</span>
        </div>

        {/* Section header, not a filter on its own. */}
        <div className="navitem is-header">
          <Icon name="forum" /> Conversations
        </div>
        <div
          className={`navsub ${view === 'all' ? 'is-active' : ''}`}
          onClick={() => onView('all')}
        >
          <span className="dot" style={{ background: 'var(--primary)' }} /> All conversations{' '}
          <span className="count">{counts.all}</span>
        </div>
        <div
          className="navsub is-soon"
          title="Mentions aren’t connected yet — real email has no internal @notes."
        >
          <span className="dot" style={{ background: 'var(--green)' }} /> Mentions
        </div>
        <div
          className={`navsub ${view === 'unattended' ? 'is-active' : ''}`}
          onClick={() => onView('unattended')}
        >
          <span className="dot" style={{ background: 'var(--warning)' }} /> Unattended{' '}
          <span className="count">{counts.unattended}</span>
        </div>

        <div className="rail__group-label">Teams</div>
        <div className="navitem is-soon" title="Teams aren’t connected yet — emails carry no team tag.">
          <Icon name="groups" /> Onboarding
        </div>
        <div className="navitem is-soon" title="Teams aren’t connected yet — emails carry no team tag.">
          <Icon name="groups" /> Signatures
        </div>
        <div className="navitem is-soon" title="Teams aren’t connected yet — emails carry no team tag.">
          <Icon name="groups" /> Billing
        </div>

        <div className="rail__group-label">Channels</div>
        <div
          className={`navitem ${view === 'email' ? 'is-active' : ''}`}
          onClick={() => onView('email')}
        >
          <Icon name="mail" /> Email <span className="count">{counts.email}</span>
        </div>
        <div className="navitem is-soon" title="Only email is connected today.">
          <Icon name="chat_bubble" /> Live chat
        </div>
        <div className="navitem is-soon" title="Only email is connected today.">
          <Icon name="sync" /> AdminPulse
        </div>
      </nav>
      <div className="rail__user">
        <span
          className="av presence"
          style={{ width: 38, height: 38, background: 'var(--primary-dark)', color: 'var(--green)', fontSize: 13 }}
        >
          {initials(currentUser.name)}
        </span>
        <div style={{ minWidth: 0 }}>
          <div className="name">{currentUser.name}</div>
          <div className="mail">{currentUser.email}</div>
        </div>
        <button className="rail__signout" onClick={onSignOut} title="Sign out" aria-label="Sign out">
          <Icon name="logout" />
        </button>
      </div>
    </aside>
  );
}
