// The inbox UI reads its tickets from here. Returns database tickets already
// mapped into the `Conversation` shape, so the existing components render them
// unchanged. Same pattern as /api/conversations (which reads live Gmail).

import { NextResponse } from 'next/server';
import { listTickets, ticketToConversation } from '@/lib/tickets';
import { getSessionUser } from '@/lib/auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  try {
    const tickets = await listTickets();
    return NextResponse.json({
      conversations: tickets.map((t) => ticketToConversation(t, user.email)),
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    console.error('[api/tickets] failed:', message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
