// Pure signature rendering — NO server imports (no DB, no Node-only APIs), so it
// runs identically on the server (when sending a reply) and in the browser (the
// live preview). That guarantees the preview an agent sees is exactly what the
// customer receives.
//
// A reply signature has two halves that are combined here:
//   • PERSONAL (per agent):  name, title, phone, contact email, book-a-meeting link
//   • COMPANY  (shared):     greeting, logo, banner, company/legal block, tagline,
//                            disclaimer
//
// Images can be referenced two ways (see RenderOpts.mode):
//   • 'cid'  → <img src="cid:logo"> for email; the bytes are returned in
//              `inlineImages` for lib/gmail.ts to attach inline.
//   • 'data' → <img src="data:..."> inlined directly, for the browser preview.

export interface AgentSignature {
  id: string;
  agentEmail: string;
  displayName: string;
  title: string | null;
  phone: string | null;
  contactEmail: string | null;
  bookMeetingUrl: string | null;
}

export interface CompanySignature {
  id: string;
  greeting: string | null;
  logoBase64: string | null;
  logoMimeType: string | null;
  logoWidth: number | null;
  bannerBase64: string | null;
  bannerMimeType: string | null;
  bannerSize: string | null; // "small" | "medium" | "full"
  companyName: string | null;
  website: string | null;
  legalName: string | null;
  detailsJson: string | null;
  tagline: string | null;
  disclaimer: string | null;
}

export interface DetailRow {
  label: string;
  value: string;
}

export interface RenderedSignature {
  text: string; // appended after the plain-text reply
  html: string; // appended after the HTML reply
  inlineImages: { cid: string; base64: string; mimeType: string }[];
}

export interface RenderOpts {
  mode?: 'cid' | 'data';
}

// Banner display width per size preset (px). Capped to 100% of the email width.
export const BANNER_WIDTHS: Record<string, number> = { small: 300, medium: 450, full: 600 };
const DEFAULT_LOGO_WIDTH = 50;

export function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// Turn the agent's typed (plain-text) reply into the HTML half of the email.
export function plainToHtml(body: string): string {
  const safe = escapeHtml(body).replace(/\r?\n/g, '<br>');
  return `<div style="font-family: Arial, Helvetica, sans-serif; font-size: 14px; color: #1a1a1a;">${safe}</div>`;
}

// The company legal/ID rows are stored as a JSON string; parse defensively so a
// malformed blob can never break sending or the preview.
export function parseDetails(json: string | null | undefined): DetailRow[] {
  if (!json) return [];
  try {
    const parsed = JSON.parse(json);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((r) => r && typeof r.label === 'string' && typeof r.value === 'string')
      .map((r) => ({ label: r.label as string, value: r.value as string }));
  } catch {
    return [];
  }
}

function nonEmpty(v: string | null | undefined): v is string {
  return !!v && v.trim().length > 0;
}

// Add a protocol so a bare "www.instaclause.com" still makes a valid link.
function toHref(url: string): string {
  return /^https?:\/\//i.test(url) ? url : `https://${url}`;
}

function imgSrc(mode: 'cid' | 'data', cid: string, base64: string, mimeType: string): string {
  return mode === 'data' ? `data:${mimeType};base64,${base64}` : `cid:${cid}`;
}

// Build the combined signature in both forms. Every field is optional — blanks are
// simply omitted, and horizontal rules only appear between groups that have content.
export function renderSignature(
  personal: AgentSignature,
  company: CompanySignature | null,
  opts: RenderOpts = {},
): RenderedSignature {
  const mode = opts.mode ?? 'cid';
  const hasLogo = !!(company?.logoBase64 && company.logoMimeType);
  const hasBanner = !!(company?.bannerBase64 && company.bannerMimeType);
  const details = parseDetails(company?.detailsJson);

  // ── HTML ──────────────────────────────────────────────────────────────────
  const bannerW = BANNER_WIDTHS[company?.bannerSize ?? 'full'] ?? BANNER_WIDTHS.full;
  const logoW = company?.logoWidth && company.logoWidth > 0 ? company.logoWidth : DEFAULT_LOGO_WIDTH;

  const greetingHtml = nonEmpty(company?.greeting)
    ? `<div style="color:#333;margin-bottom:10px;">${escapeHtml(company!.greeting!)}</div>`
    : '';

  const bannerHtml = hasBanner
    ? `<div style="margin:10px 0;"><img src="${imgSrc(mode, 'banner', company!.bannerBase64!, company!.bannerMimeType!)}" width="${bannerW}" style="display:block;width:${bannerW}px;max-width:100%;height:auto;border:0;" alt="" /></div>`
    : '';

  const logoImg = hasLogo
    ? `<img src="${imgSrc(mode, 'logo', company!.logoBase64!, company!.logoMimeType!)}" width="${logoW}" style="display:block;width:${logoW}px;height:auto;border:0;" alt="" />`
    : '';
  const companyNameHtml = nonEmpty(company?.companyName)
    ? `<span style="font-weight:700;color:#021C52;font-size:15px;">${escapeHtml(company!.companyName!)}</span>`
    : '';
  let logoRow = '';
  if (logoImg && companyNameHtml) {
    logoRow = `<table cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;margin:4px 0;"><tr><td style="vertical-align:middle;padding-right:10px;">${logoImg}</td><td style="vertical-align:middle;">${companyNameHtml}</td></tr></table>`;
  } else if (logoImg) {
    logoRow = `<div style="margin:4px 0;">${logoImg}</div>`;
  } else if (companyNameHtml) {
    logoRow = `<div style="margin:4px 0;">${companyNameHtml}</div>`;
  }

  const nameHtml = nonEmpty(personal.displayName)
    ? `<div style="font-weight:700;color:#021C52;font-size:14px;">${escapeHtml(personal.displayName)}</div>`
    : '';
  const titleHtml = nonEmpty(personal.title)
    ? `<div style="color:#555;">${escapeHtml(personal.title!)}</div>`
    : '';
  const phoneHtml = nonEmpty(personal.phone)
    ? `<div style="color:#555;">${escapeHtml(personal.phone!)}</div>`
    : '';
  const meetingHtml = nonEmpty(personal.bookMeetingUrl)
    ? `<div style="margin:2px 0;"><a href="${escapeHtml(toHref(personal.bookMeetingUrl!))}" style="color:#2a6fb0;text-decoration:none;">Book a meeting | Boek een afspraak</a></div>`
    : '';

  const emailWebBits: string[] = [];
  if (nonEmpty(personal.contactEmail)) {
    emailWebBits.push(
      `<a href="mailto:${escapeHtml(personal.contactEmail!)}" style="color:#2a6fb0;text-decoration:none;">${escapeHtml(personal.contactEmail!)}</a>`,
    );
  }
  if (nonEmpty(company?.website)) {
    emailWebBits.push(
      `<a href="${escapeHtml(toHref(company!.website!))}" style="color:#2a6fb0;text-decoration:none;">${escapeHtml(company!.website!)}</a>`,
    );
  }
  const emailWebHtml = emailWebBits.length
    ? `<div style="margin:2px 0;">${emailWebBits.join(' &nbsp;|&nbsp; ')}</div>`
    : '';

  const legalNameHtml = nonEmpty(company?.legalName)
    ? `<div style="color:#555;margin-top:2px;">${escapeHtml(company!.legalName!)}</div>`
    : '';
  const detailsHtml = details
    .map(
      (d) =>
        `<div style="margin:1px 0;"><span style="color:#2a6fb0;font-weight:600;">${escapeHtml(d.label)}</span>&nbsp;&nbsp;<span style="color:#333;">${escapeHtml(d.value)}</span></div>`,
    )
    .join('');

  const taglineHtml = nonEmpty(company?.tagline)
    ? `<div style="color:#021C52;font-weight:600;margin:2px 0;">${escapeHtml(company!.tagline!)}</div>`
    : '';
  const disclaimerHtml = nonEmpty(company?.disclaimer)
    ? `<div style="color:#999;font-size:11px;line-height:1.4;margin-top:8px;">${escapeHtml(company!.disclaimer!)}</div>`
    : '';

  // Group the blocks; a rule is drawn only between groups that both have content.
  const identityGroup = [greetingHtml, bannerHtml, logoRow, nameHtml, titleHtml, phoneHtml, meetingHtml]
    .filter(Boolean)
    .join('');
  const contactGroup = [emailWebHtml, legalNameHtml, detailsHtml].filter(Boolean).join('');
  const closingGroup = [taglineHtml, disclaimerHtml].filter(Boolean).join('');

  const rule = '<hr style="border:none;border-top:1px solid #ddd;margin:10px 0;" />';
  const body = [identityGroup, contactGroup, closingGroup].filter(Boolean).join(rule);
  const html = body
    ? `<br><br><div style="font-family: Arial, Helvetica, sans-serif; font-size: 13px; line-height: 1.5;">${body}</div>`
    : '';

  // ── Plain text ──────────────────────────────────────────────────────────────
  const textLines: string[] = ['-- '];
  if (nonEmpty(company?.greeting)) textLines.push(company!.greeting!);
  if (nonEmpty(company?.companyName)) textLines.push(company!.companyName!);
  if (nonEmpty(personal.displayName)) textLines.push(personal.displayName);
  if (nonEmpty(personal.title)) textLines.push(personal.title!);
  if (nonEmpty(personal.phone)) textLines.push(personal.phone!);
  if (nonEmpty(personal.bookMeetingUrl)) textLines.push(`Book a meeting: ${personal.bookMeetingUrl!}`);
  const contactText = [personal.contactEmail, company?.website].filter(nonEmpty);
  if (contactText.length) textLines.push(contactText.join(' | '));
  if (nonEmpty(company?.legalName)) textLines.push(company!.legalName!);
  for (const d of details) textLines.push(`${d.label}: ${d.value}`);
  if (nonEmpty(company?.tagline)) textLines.push(company!.tagline!);
  if (nonEmpty(company?.disclaimer)) textLines.push(company!.disclaimer!);
  const text = textLines.join('\n');

  // ── Inline images (email only) ───────────────────────────────────────────────
  const inlineImages: RenderedSignature['inlineImages'] = [];
  if (mode === 'cid') {
    if (hasLogo) {
      inlineImages.push({ cid: 'logo', base64: company!.logoBase64!, mimeType: company!.logoMimeType! });
    }
    if (hasBanner) {
      inlineImages.push({ cid: 'banner', base64: company!.bannerBase64!, mimeType: company!.bannerMimeType! });
    }
  }

  return { text, html, inlineImages };
}
