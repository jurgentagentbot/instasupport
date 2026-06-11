'use client';

import { ReactNode, useEffect, useState } from 'react';
import Icon from './Icon';
import Avatar from './Avatar';
import { CH, Contact, Conversation } from '@/lib/mockData';

export type DetailsTab = 'contact' | 'copilot';

// Session-only cache so flipping tabs or re-opening the same conversation
// doesn't re-hit HubSpot. Keyed by email; null means "looked up, not found".
const hubspotCache = new Map<string, Contact | null>();

function Section({ title, defaultOpen, children }: { title: string; defaultOpen?: boolean; children: ReactNode }) {
  const [open, setOpen] = useState(!!defaultOpen);
  return (
    <div className={`section ${open ? 'open' : ''}`}>
      <div className="section__head" onClick={() => setOpen((o) => !o)}>
        <span className="ttl">{title}</span>
        <Icon name="expand_more" />
      </div>
      <div className="section__body">{children}</div>
    </div>
  );
}

export default function DetailsPanel({
  conv,
  idx,
  tab,
  onTab,
}: {
  conv: Conversation;
  idx: number;
  tab: DetailsTab;
  onTab: (t: DetailsTab) => void;
}) {
  const [hubspot, setHubspot] = useState<Contact | null>(null);
  const [lookup, setLookup] = useState<'idle' | 'loading' | 'found' | 'missing'>('idle');
  const email = conv.contact.email;

  useEffect(() => {
    if (!email) {
      setHubspot(null);
      setLookup('idle');
      return;
    }
    if (hubspotCache.has(email)) {
      const cached = hubspotCache.get(email) ?? null;
      setHubspot(cached);
      setLookup(cached ? 'found' : 'missing');
      return;
    }
    let cancelled = false;
    setHubspot(null);
    setLookup('loading');
    fetch(`/api/contact?email=${encodeURIComponent(email)}`)
      .then((r) => (r.ok ? r.json() : { contact: null }))
      .then(({ contact }: { contact: Contact | null }) => {
        hubspotCache.set(email, contact ?? null);
        if (cancelled) return;
        setHubspot(contact ?? null);
        setLookup(contact ? 'found' : 'missing');
      })
      .catch(() => {
        if (!cancelled) setLookup('missing');
      });
    return () => {
      cancelled = true;
    };
  }, [email]);

  // Overlay any non-empty HubSpot fields on top of the Gmail-derived contact.
  const base = conv.contact;
  const c = hubspot
    ? {
        role: hubspot.role || base.role,
        email: base.email,
        phone: hubspot.phone || base.phone,
        company: hubspot.company || base.company,
        location: hubspot.location || base.location,
      }
    : base;
  const team = conv.tags[0]
    ? conv.tags[0].t.charAt(0).toUpperCase() + conv.tags[0].t.slice(1)
    : '—';
  const messageCount = conv.msgs.filter((m) => m.type === 'in' || m.type === 'out').length;

  return (
    <aside className="pane details">
      <div className="details__tabs">
        <div className={`dtab ${tab === 'contact' ? 'is-active' : ''}`} onClick={() => onTab('contact')}>
          Contact
        </div>
        <div className={`dtab ${tab === 'copilot' ? 'is-active' : ''}`} onClick={() => onTab('copilot')}>
          Copilot
        </div>
      </div>

      {tab === 'contact' ? (
        <div className="details__scroll">
          <div className="contactcard">
            <Avatar name={conv.name} idx={idx} size={76} />
            <div className="name">{conv.name}</div>
            <div className="role">{c.role}</div>
          </div>
          <div className="cinfo">
            <div className="cinfo__row">
              <Icon name="mail" />
              <span>{c.email}</span>
            </div>
            <div className="cinfo__row">
              <Icon name="call" />
              <span>{c.phone}</span>
            </div>
            <div className="cinfo__row">
              <Icon name="business" />
              <span>{c.company}</span>
            </div>
            <div className="cinfo__row">
              <Icon name="location_on" />
              <span>{c.location}</span>
            </div>
            {lookup === 'loading' && (
              <div className="cinfo__row" style={{ color: 'var(--fg-3)' }}>
                <Icon name="sync" />
                <span>Looking up in HubSpot…</span>
              </div>
            )}
            {lookup === 'missing' && (
              <div className="cinfo__row" style={{ color: 'var(--fg-3)' }}>
                <Icon name="search" />
                <span>Not in HubSpot</span>
              </div>
            )}
          </div>
          <div className="socials">
            <Icon name="public" />
            <Icon name="share" />
            <Icon name="link" />
          </div>

          <Section title="Conversation actions" defaultOpen>
            <div className="actionrow">
              <Icon name="person_outline" /> Assignee{' '}
              <span className="val">
                {conv.assignedToMe ? 'You' : conv.claimedBy ?? 'Unassigned'}
              </span>
            </div>
            <div className="actionrow">
              <Icon name="groups" /> Team <span className="val">{team}</span>
            </div>
            <div className="actionrow">
              <Icon name="outlined_flag" /> Priority{' '}
              {conv.priority === 'High' ? (
                <span className="loz loz--high">High</span>
              ) : (
                <span className="val">Normal</span>
              )}
            </div>
            <div className="actionrow">
              <Icon name="radio_button_checked" /> Status <span className="loz loz--open">Open</span>
            </div>
          </Section>

          <Section title="Conversation information">
            <div className="actionrow">
              <Icon name="tag" /> Channel <span className="val">{CH[conv.channel].label}</span>
            </div>
            <div className="actionrow">
              <Icon name="schedule" /> First reply <span className="val">6 min</span>
            </div>
            <div className="actionrow">
              <Icon name="forum" /> Messages <span className="val">{messageCount}</span>
            </div>
          </Section>

          <Section title="Previous conversations">
            <div className="actionrow" style={{ color: 'var(--fg-3)' }}>
              No earlier conversations with this contact.
            </div>
          </Section>
        </div>
      ) : (
        <div className="copilot is-active">
          <div className="copilot__icon">
            <Icon name="auto_awesome" />
          </div>
          <div className="copilot__title">Captain Copilot</div>
          <div className="copilot__text">
            Draft a reply, summarise the thread, or look up the right help article — grounded in this
            conversation.
          </div>
          <button className="copilot__sugg">
            <Icon name="summarize" /> Summarise this conversation
          </button>
          <button className="copilot__sugg">
            <Icon name="edit_note" /> Draft a reply for me
          </button>
          <button className="copilot__sugg">
            <Icon name="menu_book" /> Suggest a help article
          </button>
        </div>
      )}
    </aside>
  );
}
