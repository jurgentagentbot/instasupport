'use client';

// The left rail shown across the Settings area. Mirrors the inbox rail's look
// (.rail / .navitem / .navsub classes are shared) but lists the Settings
// sub-sections instead of conversation views. The active item is decided by the
// current URL, so deep-linking to /settings/labels highlights "Labels".

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut } from 'firebase/auth';
import Icon from './Icon';
import { clientAuth } from '@/lib/firebase-client';

// The settings sub-menu: one entry per section, in display order.
const SECTIONS: { href: string; icon: string; label: string }[] = [
  { href: '/settings/account', icon: 'business', label: 'Account settings' },
  { href: '/settings/signature', icon: 'edit_note', label: 'My signature' },
  { href: '/settings/company', icon: 'public', label: 'Company branding' },
  { href: '/settings/users', icon: 'groups', label: 'Users' },
  { href: '/settings/labels', icon: 'tag', label: 'Labels' },
  { href: '/settings/agents', icon: 'auto_awesome', label: 'Agents (n8n)' },
  { href: '/settings/integrations', icon: 'link', label: 'Integrations' },
  { href: '/settings/webhooks', icon: 'sync', label: 'Webhooks' },
  { href: '/settings/inboxes', icon: 'inbox', label: 'Inboxes' },
  { href: '/settings/knowledge-base', icon: 'library_books', label: 'Knowledge base' },
];

// First letters of up to two words, e.g. "Nina Dewael" → "ND" (same as the rail).
function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join('');
}

export default function SettingsNav({
  currentUser,
}: {
  currentUser: { email: string; name: string };
}) {
  const pathname = usePathname();

  // Sign out: drop the server cookie and the Firebase session, then to /login.
  // (Same flow as the inbox rail — kept here so settings works standalone.)
  async function handleSignOut() {
    try {
      await fetch('/api/auth/session', { method: 'DELETE' });
      await signOut(clientAuth());
    } catch {
      // Ignore — we navigate to /login regardless.
    }
    window.location.assign('/login');
  }

  return (
    <aside className="pane rail">
      <div className="rail__top">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/assets/logo-full.png" alt="Instaclause" />
      </div>
      <nav className="rail__nav">
        <Link href="/" className="settings-back">
          <Icon name="chevron_left" /> Back to inbox
        </Link>

        <div className="navitem is-header">
          <Icon name="settings" /> Settings
        </div>
        {SECTIONS.map((s) => (
          <Link
            key={s.href}
            href={s.href}
            className={`navsub ${pathname === s.href ? 'is-active' : ''}`}
            style={{ textDecoration: 'none', color: 'inherit' }}
          >
            <Icon name={s.icon} /> {s.label}
          </Link>
        ))}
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
        <button className="rail__signout" onClick={handleSignOut} title="Sign out" aria-label="Sign out">
          <Icon name="logout" />
        </button>
      </div>
    </aside>
  );
}
