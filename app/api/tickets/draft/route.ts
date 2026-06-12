// Frontend-facing "Draft a reply" / "Regenerate" action (the Copilot tab).
// The browser posts a ticket id; we retrieve the relevant KB chunks and hand
// everything to the n8n draft-writer. Like /api/tickets/classify, a 200 means
// "sent for drafting", not "drafted" — n8n posts the finished draft back to
// /api/internal/tickets (action: "draft") and it appears on the next refresh.

import { NextRequest, NextResponse } from 'next/server';
import { requestDraft } from '@/lib/drafts';
import { getSessionUser } from '@/lib/auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  let body: { ticketId?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'invalid JSON body' }, { status: 400 });
  }
  if (!body.ticketId) {
    return NextResponse.json({ error: 'ticketId is required' }, { status: 400 });
  }
  try {
    // The button is always a deliberate ask, so always regenerate.
    await requestDraft(body.ticketId, { force: true });
    return NextResponse.json({ requested: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    console.error('[api/tickets/draft] failed:', message);
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
