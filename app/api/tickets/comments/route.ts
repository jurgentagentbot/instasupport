import { NextRequest, NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { listComments, addComment } from '@/lib/tickets';

// GET /api/tickets/comments?ticketId=...
export async function GET(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  const ticketId = req.nextUrl.searchParams.get('ticketId');
  if (!ticketId) return NextResponse.json({ error: 'ticketId required' }, { status: 400 });
  const comments = await listComments(ticketId);
  return NextResponse.json({ comments });
}

// POST /api/tickets/comments — { ticketId, body, onDraftId? }
export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  const { ticketId, body, onDraftId } = await req.json();
  if (!ticketId || !body?.trim()) {
    return NextResponse.json({ error: 'ticketId and body required' }, { status: 400 });
  }
  await addComment(ticketId, user.email, body.trim(), onDraftId);
  return NextResponse.json({ ok: true });
}
