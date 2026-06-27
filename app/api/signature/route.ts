// The signed-in agent's own PERSONAL signature: read it (GET) and save it (PUT).
// Server-only (touches the admin DB). Gated by login. The owner is always taken
// from the session — an agent can only ever read/write their OWN signature,
// never someone else's, and the request body's email (if any) is ignored. The
// shared company/branding half lives at /api/company-signature.

import { NextRequest, NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { getSignature, upsertSignature, type SignatureFields } from '@/lib/signature';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const MAX_FIELD_LEN = 300;

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  try {
    const signature = await getSignature(user.email);
    return NextResponse.json({ signature });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    console.error('[api/signature] GET failed:', message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

// Trim a string field; turn empty into null, and reject anything too long.
function cleanField(value: unknown, label: string): string | null {
  if (value == null) return null;
  if (typeof value !== 'string') throw new Error(`${label} must be text`);
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (trimmed.length > MAX_FIELD_LEN) throw new Error(`${label} is too long`);
  return trimmed;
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
    const displayName = cleanField(body.displayName, 'Display name');
    if (!displayName) {
      return NextResponse.json({ error: 'Display name is required' }, { status: 400 });
    }

    const fields: SignatureFields = {
      displayName,
      title: cleanField(body.title, 'Title'),
      phone: cleanField(body.phone, 'Phone'),
      contactEmail: cleanField(body.contactEmail, 'Contact email'),
      bookMeetingUrl: cleanField(body.bookMeetingUrl, 'Book-a-meeting link'),
    };

    await upsertSignature(user.email, fields);
    const signature = await getSignature(user.email);
    return NextResponse.json({ ok: true, signature });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    console.error('[api/signature] PUT failed:', message);
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
