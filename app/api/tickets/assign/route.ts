import { NextRequest, NextResponse } from 'next/server';
import { assignTicket } from '@/lib/tickets';
import { getSessionUser } from '@/lib/auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  let body: { ticketId?: string; assignTo?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'invalid JSON body' }, { status: 400 });
  }
  if (!body.ticketId) return NextResponse.json({ error: 'ticketId is required' }, { status: 400 });
  if (!body.assignTo) return NextResponse.json({ error: 'assignTo is required' }, { status: 400 });
  try {
    await assignTicket(body.ticketId, body.assignTo);
    return NextResponse.json({ assigned: true, assignedTo: body.assignTo });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    console.error('[api/tickets/assign] failed:', message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
