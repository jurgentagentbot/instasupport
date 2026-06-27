'use client';

// The "My signature" form: the agent edits their PERSONAL details (name, title,
// contact email, phone, book-a-meeting link) and sees a live preview of the FULL
// combined signature — personal block + the shared company branding — exactly as
// the customer will receive it. Saving PUTs to /api/signature (the owner is taken
// from the session, never from here). The shared company half is edited separately
// on Settings → Company branding.

import { useState } from 'react';
import { renderSignature, type AgentSignature, type CompanySignature } from '@/lib/signature-render';

export default function SignatureSettings({
  initial,
  company,
  fallbackName,
  fallbackEmail,
}: {
  initial: AgentSignature | null;
  company: CompanySignature | null;
  fallbackName: string;
  fallbackEmail: string;
}) {
  // Pre-fill a brand-new signature with the agent's name + login email, and
  // default the title to "Customer Success".
  const [displayName, setDisplayName] = useState(initial?.displayName ?? fallbackName);
  const [title, setTitle] = useState(initial ? (initial.title ?? '') : 'Customer Success');
  const [contactEmail, setContactEmail] = useState(initial?.contactEmail ?? fallbackEmail);
  const [phone, setPhone] = useState(initial?.phone ?? '');
  const [bookMeetingUrl, setBookMeetingUrl] = useState(initial?.bookMeetingUrl ?? '');

  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<{ kind: 'ok' | 'err'; msg: string } | null>(null);

  async function handleSave() {
    if (!displayName.trim()) {
      setStatus({ kind: 'err', msg: 'Display name is required.' });
      return;
    }
    setSaving(true);
    setStatus(null);
    try {
      const res = await fetch('/api/signature', {
        method: 'PUT',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ displayName, title, phone, contactEmail, bookMeetingUrl }),
      });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(j.error || `Save failed (${res.status})`);
      setStatus({ kind: 'ok', msg: 'Signature saved.' });
    } catch (e) {
      setStatus({ kind: 'err', msg: e instanceof Error ? e.message : 'Failed to save' });
    } finally {
      setSaving(false);
    }
  }

  // Build the live preview from the current form state + the shared company half,
  // using the SAME renderer the email sender uses (data: image mode for the browser).
  const personal: AgentSignature = {
    id: initial?.id ?? '',
    agentEmail: initial?.agentEmail ?? fallbackEmail,
    displayName,
    title,
    phone,
    contactEmail,
    bookMeetingUrl,
  };
  const preview = renderSignature(personal, company, { mode: 'data' });

  return (
    <>
      <div className="set-card">
        <label className="sig-field">
          <span>Display name</span>
          <input
            className="sig-input"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            placeholder="Jurgen Suls"
          />
        </label>
        <label className="sig-field">
          <span>Title <span className="sub">optional</span></span>
          <input
            className="sig-input"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Customer Success"
          />
        </label>
        <label className="sig-field">
          <span>Contact email <span className="sub">optional</span></span>
          <input
            className="sig-input"
            value={contactEmail}
            onChange={(e) => setContactEmail(e.target.value)}
            placeholder="you@instaclause.com"
          />
        </label>
        <label className="sig-field">
          <span>Phone <span className="sub">optional</span></span>
          <input
            className="sig-input"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+32 472 11 47 88"
          />
        </label>
        <label className="sig-field">
          <span>Book-a-meeting link <span className="sub">optional · your calendar URL</span></span>
          <input
            className="sig-input"
            value={bookMeetingUrl}
            onChange={(e) => setBookMeetingUrl(e.target.value)}
            placeholder="https://cal.com/you"
          />
        </label>
      </div>

      <div className="set-head" style={{ marginTop: 8 }}>
        <h1>Preview</h1>
        <p>
          The full signature below each reply (your details + company branding).
          {!company && ' Set up the shared parts on Company branding.'}
        </p>
      </div>
      <div className="sig-preview-card" dangerouslySetInnerHTML={{ __html: preview.html }} />

      <div className="sig-actions">
        <button type="button" className="sig-save" onClick={handleSave} disabled={saving}>
          {saving ? 'Saving…' : 'Save signature'}
        </button>
        {status && <span className={`sig-status ${status.kind}`}>{status.msg}</span>}
      </div>
    </>
  );
}
