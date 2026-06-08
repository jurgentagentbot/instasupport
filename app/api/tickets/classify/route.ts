// Frontend-facing "Label with AI" action. The browser posts a ticket id; we hand
// that ticket to the n8n classifier and wait long enough to confirm n8n accepted
// it. n8n posts the actual label back to /api/internal/tickets later, so a 200
// here means "sent for labelling", not "labelled" — the label appears on the next
// refresh once n8n calls back.

import { NextRequest, NextResponse } from 'next/server';
import { sendTicketToClassifier } from '@/lib/tickets';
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
    await sendTicketToClassifier(body.ticketId);
    return NextResponse.json({ sent: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    console.error('[api/tickets/classify] failed:', message);
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
