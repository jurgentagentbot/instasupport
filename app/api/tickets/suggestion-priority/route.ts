import { NextRequest, NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { setSuggestionPriority } from '@/lib/tickets';

// POST /api/tickets/suggestion-priority — { ticketId, priority }
export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  const { ticketId, priority } = await req.json();
  if (!ticketId) return NextResponse.json({ error: 'ticketId required' }, { status: 400 });
  await setSuggestionPriority(ticketId, priority || null);
  return NextResponse.json({ ok: true });
}
