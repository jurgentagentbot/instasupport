// Frontend-facing read/unread toggle. The browser posts the ticket id and the
// desired read state; opening a ticket marks it read, the "Mark unread" action
// flips it back. Mirrors the claim route's shape.

import { NextRequest, NextResponse } from 'next/server';
import { setTicketRead } from '@/lib/tickets';
import { getSessionUser } from '@/lib/auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  let body: { ticketId?: string; isRead?: boolean };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'invalid JSON body' }, { status: 400 });
  }
  if (!body.ticketId || typeof body.isRead !== 'boolean') {
    return NextResponse.json({ error: 'ticketId and isRead are required' }, { status: 400 });
  }
  try {
    await setTicketRead(body.ticketId, body.isRead);
    return NextResponse.json({ ok: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    console.error('[api/tickets/read] failed:', message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
