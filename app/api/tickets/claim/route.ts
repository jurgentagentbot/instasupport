// Frontend-facing claim. The browser posts just the ticket id; the agent
// identity comes from the server (CURRENT_AGENT stand-in until real auth). This
// wraps the same race-safe claim used by the internal doorway.

import { NextRequest, NextResponse } from 'next/server';
import { claimTicket } from '@/lib/tickets';
import { CURRENT_AGENT } from '@/lib/currentAgent';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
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
    const won = await claimTicket(body.ticketId, CURRENT_AGENT.uid);
    if (!won) {
      return NextResponse.json(
        { claimed: false, reason: 'already_claimed_or_not_open' },
        { status: 409 },
      );
    }
    return NextResponse.json({ claimed: true, claimedBy: CURRENT_AGENT.uid });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    console.error('[api/tickets/claim] failed:', message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
