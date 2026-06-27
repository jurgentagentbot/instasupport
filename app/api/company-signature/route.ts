// The SHARED company signature/branding: read it (GET) and save it (PUT).
// Server-only (touches the admin DB). Gated by login. There's one row for the
// whole workspace; any signed-in @instaclause.com agent can edit it (the app has
// no role system yet — per-role admin is a future improvement).

import { NextRequest, NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { getCompanySignature, upsertCompanySignature, type CompanyFields } from '@/lib/signature';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const ALLOWED_IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/gif'];
const MAX_LOGO_BASE64_LEN = 140_000; // ~100 KB
const MAX_BANNER_BASE64_LEN = 420_000; // ~300 KB
const BANNER_SIZES = ['small', 'medium', 'full'];

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  try {
    const company = await getCompanySignature();
    return NextResponse.json({ company });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    console.error('[api/company-signature] GET failed:', message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

// Trim a string field; turn empty into null, and reject anything too long.
function cleanField(value: unknown, label: string, max: number): string | null {
  if (value == null) return null;
  if (typeof value !== 'string') throw new Error(`${label} must be text`);
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (trimmed.length > max) throw new Error(`${label} is too long`);
  return trimmed;
}

// Validate an optional image; accepts base64 with or without a data: prefix.
function cleanImage(
  base64: unknown,
  mimeType: unknown,
  maxLen: number,
  label: string,
): { base64: string | null; mimeType: string | null } {
  if (!base64) return { base64: null, mimeType: null };
  if (typeof base64 !== 'string') throw new Error(`${label} image is invalid`);
  const stripped = base64.replace(/^data:[^;]+;base64,/, '');
  const mt = typeof mimeType === 'string' ? mimeType : '';
  if (!ALLOWED_IMAGE_TYPES.includes(mt)) throw new Error(`${label} must be a PNG, JPEG, or GIF image`);
  if (stripped.length > maxLen) throw new Error(`${label} image is too large`);
  return { base64: stripped, mimeType: mt };
}

// Validate the repeatable legal/ID rows and return them as a JSON string.
function cleanDetails(value: unknown): string {
  if (value == null) return JSON.stringify([]);
  if (!Array.isArray(value)) throw new Error('Company details must be a list');
  if (value.length > 20) throw new Error('Too many company detail rows (max 20)');
  const rows = value
    .map((r) => ({
      label: typeof r?.label === 'string' ? r.label.trim() : '',
      value: typeof r?.value === 'string' ? r.value.trim() : '',
    }))
    .filter((r) => r.label || r.value);
  for (const r of rows) {
    if (r.label.length > 200 || r.value.length > 200) throw new Error('A company detail row is too long');
  }
  return JSON.stringify(rows);
}

export async function PUT(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'invalid JSON body' }, { status: 400 });
  }

  try {
    const logo = cleanImage(body.logoBase64, body.logoMimeType, MAX_LOGO_BASE64_LEN, 'Logo');
    const banner = cleanImage(body.bannerBase64, body.bannerMimeType, MAX_BANNER_BASE64_LEN, 'Banner');

    let logoWidth: number | null = null;
    if (typeof body.logoWidth === 'number' && isFinite(body.logoWidth)) {
      logoWidth = Math.min(200, Math.max(16, Math.round(body.logoWidth)));
    }

    const bannerSize =
      typeof body.bannerSize === 'string' && BANNER_SIZES.includes(body.bannerSize)
        ? body.bannerSize
        : 'full';

    const fields: CompanyFields = {
      greeting: cleanField(body.greeting, 'Greeting', 300),
      logoBase64: logo.base64,
      logoMimeType: logo.mimeType,
      logoWidth,
      bannerBase64: banner.base64,
      bannerMimeType: banner.mimeType,
      bannerSize,
      companyName: cleanField(body.companyName, 'Company name', 200),
      website: cleanField(body.website, 'Website', 200),
      legalName: cleanField(body.legalName, 'Legal name', 200),
      detailsJson: cleanDetails(body.details),
      tagline: cleanField(body.tagline, 'Tagline', 300),
      disclaimer: cleanField(body.disclaimer, 'Disclaimer', 2000),
    };

    await upsertCompanySignature(fields);
    const company = await getCompanySignature();
    return NextResponse.json({ ok: true, company });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    console.error('[api/company-signature] PUT failed:', message);
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
