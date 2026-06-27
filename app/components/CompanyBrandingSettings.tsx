'use client';

// The "Company branding" form: edits the SHARED half of the signature (greeting,
// logo, banner + size, company name, website, legal name, repeatable legal/ID
// rows, tagline, disclaimer). Shows a live preview of the FULL combined signature
// (the editor's personal details + this company branding) using the same renderer
// the email sender uses. Saving PUTs to /api/company-signature.

import { useRef, useState } from 'react';
import {
  renderSignature,
  parseDetails,
  type AgentSignature,
  type CompanySignature,
  type DetailRow,
} from '@/lib/signature-render';

const ALLOWED_TYPES = ['image/png', 'image/jpeg', 'image/gif'];
const MAX_LOGO_BYTES = 100 * 1024; // 100 KB
const MAX_BANNER_BYTES = 300 * 1024; // 300 KB

export default function CompanyBrandingSettings({
  initial,
  personal,
  fallbackName,
  fallbackEmail,
}: {
  initial: CompanySignature | null;
  personal: AgentSignature | null;
  fallbackName: string;
  fallbackEmail: string;
}) {
  const [greeting, setGreeting] = useState(initial?.greeting ?? '');
  const [logoBase64, setLogoBase64] = useState(initial?.logoBase64 ?? '');
  const [logoMimeType, setLogoMimeType] = useState(initial?.logoMimeType ?? '');
  const [logoWidth, setLogoWidth] = useState<number>(initial?.logoWidth ?? 50);
  const [bannerBase64, setBannerBase64] = useState(initial?.bannerBase64 ?? '');
  const [bannerMimeType, setBannerMimeType] = useState(initial?.bannerMimeType ?? '');
  const [bannerSize, setBannerSize] = useState(initial?.bannerSize ?? 'full');
  const [companyName, setCompanyName] = useState(initial?.companyName ?? '');
  const [website, setWebsite] = useState(initial?.website ?? '');
  const [legalName, setLegalName] = useState(initial?.legalName ?? '');
  const [details, setDetails] = useState<DetailRow[]>(parseDetails(initial?.detailsJson));
  const [tagline, setTagline] = useState(initial?.tagline ?? '');
  const [disclaimer, setDisclaimer] = useState(initial?.disclaimer ?? '');

  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<{ kind: 'ok' | 'err'; msg: string } | null>(null);
  const logoRef = useRef<HTMLInputElement>(null);
  const bannerRef = useRef<HTMLInputElement>(null);

  function pickImage(
    e: React.ChangeEvent<HTMLInputElement>,
    setB64: (v: string) => void,
    setMime: (v: string) => void,
    maxBytes: number,
    label: string,
  ) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!ALLOWED_TYPES.includes(file.type)) {
      setStatus({ kind: 'err', msg: `${label} must be a PNG, JPEG, or GIF image.` });
      return;
    }
    if (file.size > maxBytes) {
      setStatus({ kind: 'err', msg: `${label} is too large (max ${Math.round(maxBytes / 1024)} KB).` });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setB64(String(reader.result).replace(/^data:[^;]+;base64,/, ''));
      setMime(file.type);
      setStatus(null);
    };
    reader.readAsDataURL(file);
  }

  function updateDetail(i: number, key: 'label' | 'value', val: string) {
    setDetails((rows) => rows.map((r, idx) => (idx === i ? { ...r, [key]: val } : r)));
  }
  function addDetail() {
    setDetails((rows) => [...rows, { label: '', value: '' }]);
  }
  function removeDetail(i: number) {
    setDetails((rows) => rows.filter((_, idx) => idx !== i));
  }

  async function handleSave() {
    setSaving(true);
    setStatus(null);
    try {
      const res = await fetch('/api/company-signature', {
        method: 'PUT',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          greeting,
          logoBase64: logoBase64 || null,
          logoMimeType: logoMimeType || null,
          logoWidth,
          bannerBase64: bannerBase64 || null,
          bannerMimeType: bannerMimeType || null,
          bannerSize,
          companyName,
          website,
          legalName,
          details,
          tagline,
          disclaimer,
        }),
      });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(j.error || `Save failed (${res.status})`);
      setStatus({ kind: 'ok', msg: 'Company branding saved.' });
    } catch (e) {
      setStatus({ kind: 'err', msg: e instanceof Error ? e.message : 'Failed to save' });
    } finally {
      setSaving(false);
    }
  }

  const logoDataUrl = logoBase64 ? `data:${logoMimeType};base64,${logoBase64}` : '';
  const bannerDataUrl = bannerBase64 ? `data:${bannerMimeType};base64,${bannerBase64}` : '';

  // Live preview: this company branding + the editor's personal details (or a
  // sensible stand-in), rendered with the same engine the email sender uses.
  const companyState: CompanySignature = {
    id: initial?.id ?? '',
    greeting,
    logoBase64: logoBase64 || null,
    logoMimeType: logoMimeType || null,
    logoWidth,
    bannerBase64: bannerBase64 || null,
    bannerMimeType: bannerMimeType || null,
    bannerSize,
    companyName,
    website,
    legalName,
    detailsJson: JSON.stringify(details),
    tagline,
    disclaimer,
  };
  const personalPreview: AgentSignature = personal ?? {
    id: '',
    agentEmail: fallbackEmail,
    displayName: fallbackName,
    title: 'Customer Success',
    phone: null,
    contactEmail: fallbackEmail,
    bookMeetingUrl: null,
  };
  const preview = renderSignature(personalPreview, companyState, { mode: 'data' });

  return (
    <>
      <div className="set-card">
        <label className="sig-field">
          <span>Greeting <span className="sub">optional · shown at the very top</span></span>
          <input
            className="sig-input"
            value={greeting}
            onChange={(e) => setGreeting(e.target.value)}
            placeholder="Met vriendelijke groeten | Meilleures salutations | Best regards"
          />
        </label>

        <div className="sig-field">
          <span>Logo <span className="sub">optional · PNG/JPEG/GIF, max 100 KB</span></span>
          <div className="sig-banner-row">
            <input
              ref={logoRef}
              type="file"
              accept="image/png,image/jpeg,image/gif"
              onChange={(e) => pickImage(e, setLogoBase64, setLogoMimeType, MAX_LOGO_BYTES, 'Logo')}
            />
            {logoDataUrl && (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img className="sig-banner-preview" src={logoDataUrl} alt="Logo preview" />
                <button
                  type="button"
                  className="sig-link"
                  onClick={() => {
                    setLogoBase64('');
                    setLogoMimeType('');
                    if (logoRef.current) logoRef.current.value = '';
                  }}
                >
                  Remove
                </button>
              </>
            )}
          </div>
        </div>
        <label className="sig-field">
          <span>Logo width <span className="sub">px</span></span>
          <input
            className="sig-input"
            type="number"
            min={16}
            max={200}
            value={logoWidth}
            onChange={(e) => setLogoWidth(Number(e.target.value) || 50)}
            style={{ maxWidth: 120 }}
          />
        </label>

        <div className="sig-field">
          <span>Banner <span className="sub">optional · PNG/JPEG/GIF, max 300 KB</span></span>
          <div className="sig-banner-row">
            <input
              ref={bannerRef}
              type="file"
              accept="image/png,image/jpeg,image/gif"
              onChange={(e) => pickImage(e, setBannerBase64, setBannerMimeType, MAX_BANNER_BYTES, 'Banner')}
            />
            {bannerDataUrl && (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img className="sig-banner-preview" src={bannerDataUrl} alt="Banner preview" />
                <button
                  type="button"
                  className="sig-link"
                  onClick={() => {
                    setBannerBase64('');
                    setBannerMimeType('');
                    if (bannerRef.current) bannerRef.current.value = '';
                  }}
                >
                  Remove
                </button>
              </>
            )}
          </div>
        </div>
        <label className="sig-field">
          <span>Banner size</span>
          <select className="sig-input sig-select" value={bannerSize} onChange={(e) => setBannerSize(e.target.value)}>
            <option value="small">Small (300px)</option>
            <option value="medium">Medium (450px)</option>
            <option value="full">Full width (600px)</option>
          </select>
        </label>

        <label className="sig-field">
          <span>Company name <span className="sub">shown beside the logo</span></span>
          <input
            className="sig-input"
            value={companyName}
            onChange={(e) => setCompanyName(e.target.value)}
            placeholder="Instaclause"
          />
        </label>
        <label className="sig-field">
          <span>Website <span className="sub">optional</span></span>
          <input
            className="sig-input"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
            placeholder="www.instaclause.com"
          />
        </label>
        <label className="sig-field">
          <span>Legal name <span className="sub">optional</span></span>
          <input
            className="sig-input"
            value={legalName}
            onChange={(e) => setLegalName(e.target.value)}
            placeholder="Legal Software Services BV"
          />
        </label>

        <div className="sig-field">
          <span>Company details <span className="sub">label + value rows (Adres, KBO, RPR, Bank…)</span></span>
          {details.map((row, i) => (
            <div className="sig-detail-row" key={i}>
              <input
                className="sig-input"
                value={row.label}
                onChange={(e) => updateDetail(i, 'label', e.target.value)}
                placeholder="Adres"
                style={{ maxWidth: 160 }}
              />
              <input
                className="sig-input"
                value={row.value}
                onChange={(e) => updateDetail(i, 'value', e.target.value)}
                placeholder="Doornikstraat 12 bus 0101, 9700 Oudenaarde"
              />
              <button type="button" className="sig-link" onClick={() => removeDetail(i)}>
                Remove
              </button>
            </div>
          ))}
          <button type="button" className="sig-link" onClick={addDetail} style={{ marginTop: 6 }}>
            + Add row
          </button>
        </div>

        <label className="sig-field">
          <span>Tagline <span className="sub">optional</span></span>
          <input
            className="sig-input"
            value={tagline}
            onChange={(e) => setTagline(e.target.value)}
            placeholder="Instaclause - Legal made easy. Your digital legal assistant."
          />
        </label>
        <label className="sig-field">
          <span>Legal disclaimer <span className="sub">optional · small print at the bottom</span></span>
          <textarea
            className="sig-input sig-textarea"
            value={disclaimer}
            onChange={(e) => setDisclaimer(e.target.value)}
            placeholder="Legal Notice: This electronic mail and its attachments are intended solely for…"
          />
        </label>
      </div>

      <div className="set-head" style={{ marginTop: 8 }}>
        <h1>Preview</h1>
        <p>The full signature on a reply (using your personal details for this preview).</p>
      </div>
      <div className="sig-preview-card" dangerouslySetInnerHTML={{ __html: preview.html }} />

      <div className="sig-actions">
        <button type="button" className="sig-save" onClick={handleSave} disabled={saving}>
          {saving ? 'Saving…' : 'Save company branding'}
        </button>
        {status && <span className={`sig-status ${status.kind}`}>{status.msg}</span>}
      </div>
    </>
  );
}
