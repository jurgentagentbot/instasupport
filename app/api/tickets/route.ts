// The inbox UI reads its tickets from here. Returns database tickets already
// mapped into the `Conversation` shape, so the existing components render them
// unchanged. Same pattern as /api/conversations (which reads live Gmail).

import { NextResponse } from 'next/server';
import { listTickets, ticketToConversation } from '@/lib/tickets';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const tickets = await listTickets();
    return NextResponse.json({ conversations: tickets.map(ticketToConversation) });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    console.error('[api/tickets] failed:', message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
