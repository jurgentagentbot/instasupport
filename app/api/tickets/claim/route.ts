// Frontend-facing claim. The browser posts just the ticket id; the agent
// identity is the signed-in user (from the session cookie, never the browser).
// This wraps the same race-safe claim used by the internal doorway.

import { NextRequest, NextResponse } from 'next/server';
import { claimTicket } from '@/lib/tickets';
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
    // We store the agent's email as the claimant — human-readable in the UI and
    // stable enough for an internal team (no separate user directory to keep).
    const won = await claimTicket(body.ticketId, user.email);
    if (!won) {
      return NextResponse.json(
        { claimed: false, reason: 'already_claimed_or_not_open' },
        { status: 409 },
      );
    }
    return NextResponse.json({ claimed: true, claimedBy: user.email });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    console.error('[api/tickets/claim] failed:', message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
