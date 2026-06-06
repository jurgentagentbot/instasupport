// Frontend-facing resolve / re-open. The browser posts the ticket id and the
// target status ("open" or "resolved"). Mirrors the claim route's shape.

import { NextRequest, NextResponse } from 'next/server';
import { setTicketStatus } from '@/lib/tickets';
import { getSessionUser } from '@/lib/auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const ALLOWED = new Set(['open', 'resolved']);

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  let body: { ticketId?: string; status?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'invalid JSON body' }, { status: 400 });
  }
  if (!body.ticketId || !body.status || !ALLOWED.has(body.status)) {
    return NextResponse.json(
      { error: 'ticketId and status ("open" | "resolved") are required' },
      { status: 400 },
    );
  }
  try {
    await setTicketStatus(body.ticketId, body.status);
    return NextResponse.json({ ok: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    console.error('[api/tickets/status] failed:', message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
