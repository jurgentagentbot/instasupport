// Frontend-facing "Report as bug" action. The browser posts a ticket id; we
// mark the ticket "blocked on dev", stamp the hand-off time, and hand it to the
// n8n bug-writer (an LLM summarises it and creates a Linear issue). Like
// /api/tickets/draft, a 200 means "sent for filing", not "filed" — n8n posts the
// Linear link back to /api/internal/tickets (action: "linear_linked") and it
// appears on the next refresh. See PRDs/BUG_TO_LINEAR.md.

import { NextRequest, NextResponse } from 'next/server';
import { requestBugReport } from '@/lib/tickets';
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
    const result = await requestBugReport(body.ticketId);
    return NextResponse.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    console.error('[api/tickets/report-bug] failed:', message);
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
