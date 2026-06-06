// Reads the full Gmail thread (all messages, oldest→newest) for a ticket's
// detail view. The inbox passes the ticket's gmailThreadId; we return the parsed
// message list. Server-only (touches the Gmail token via lib/gmail).

import { NextRequest, NextResponse } from 'next/server';
import { fetchThreadMessages } from '@/lib/gmail';
import { getSessionUser } from '@/lib/auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  const threadId = req.nextUrl.searchParams.get('threadId');
  if (!threadId) {
    return NextResponse.json({ error: 'threadId is required' }, { status: 400 });
  }
  try {
    const msgs = await fetchThreadMessages(threadId);
    return NextResponse.json({ msgs });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    console.error('[api/thread] failed:', message);
    return NextResponse.json({ error: message, msgs: [] }, { status: 500 });
  }
}
