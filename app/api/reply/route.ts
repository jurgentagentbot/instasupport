// Frontend-facing reply: send the agent's message into the original Gmail thread
// and record it on the ticket, attributed to the signed-in agent. Server-only
// (touches the Gmail token + admin DB). Gated by login.

import { NextRequest, NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { getTicketById, addReply } from '@/lib/tickets';
import { sendReplyInThread } from '@/lib/gmail';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  let body: { ticketId?: string; body?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'invalid JSON body' }, { status: 400 });
  }
  if (!body.ticketId || !body.body?.trim()) {
    return NextResponse.json({ error: 'ticketId and a non-empty body are required' }, { status: 400 });
  }

  try {
    const ticket = await getTicketById(body.ticketId);
    if (!ticket) return NextResponse.json({ error: 'ticket not found' }, { status: 404 });

    // Send into the original thread, then record what we sent (attributed to the
    // signed-in agent). If the Gmail send fails (e.g. the send scope hasn't been
    // granted yet), nothing is recorded and the error surfaces to the UI.
    const gmailMessageId = await sendReplyInThread(ticket.gmailThreadId, body.body);
    await addReply(body.ticketId, body.body, user.email, gmailMessageId);
    return NextResponse.json({ ok: true, gmailMessageId });
  } catch (err) {
    const raw = err instanceof Error ? err.message : 'Unknown error';
    // The most common first-time failure: the mailbox token predates the send
    // scope. Translate Gmail's cryptic message into an actionable one.
    const scopeIssue =
      /insufficient authentication scopes|insufficient permission|ACCESS_TOKEN_SCOPE_INSUFFICIENT/i.test(
        raw,
      );
    const message = scopeIssue
      ? 'The mailbox isn’t authorized to send yet — run `npm run authorize` to grant the Send permission, then try again.'
      : raw;
    console.error('[api/reply] failed:', raw);
    return NextResponse.json({ error: message }, { status: scopeIssue ? 403 : 500 });
  }
}
