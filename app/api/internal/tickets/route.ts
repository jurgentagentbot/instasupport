// Internal doorway: create a ticket from an incoming email, and claim a ticket.
//
// This is called by our own automation (the n8n email workflow) and, later, the
// frontend — never directly by a customer's browser. It runs server-side and is
// the point where "an email arrived" becomes "a ticket exists". The actual
// database work lives in lib/tickets; this file owns the HTTP concerns: the
// shared-secret gate, input validation, and status codes.
//
// Three actions, chosen by the `action` field in the POSTed JSON body:
//   { action: "create",   ...email fields }              -> save a new ticket (idempotent)
//   { action: "claim",    ticketId, uid }                -> an agent grabs the ticket
//   { action: "classify", ticketId, label, confidence, reasoning }
//                                                         -> the n8n classifier's result
//
// firebase-admin needs Node APIs, so this must run on the Node runtime (not Edge).

import { NextRequest, NextResponse } from 'next/server';
import { createTicketFromEmail, claimTicket, setClassification } from '@/lib/tickets';

// The only labels we accept back from n8n (the classifier output is untrusted).
const LABELS = ['product_support', 'legal', 'spam', 'other'];

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// If INTERNAL_API_SECRET is configured, every call must send the matching
// `x-internal-secret` header. Locally (secret unset) the door is open — fine
// because it only listens on your own machine. This MUST be set before any
// non-local deployment so the public internet can't create tickets.
function rejectUnauthorized(req: NextRequest): NextResponse | null {
  const secret = process.env.INTERNAL_API_SECRET;
  if (!secret) return null; // local dev: no secret configured, allow
  if (req.headers.get('x-internal-secret') === secret) return null;
  return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
}

async function handleCreate(body: Record<string, unknown>) {
  const required = ['gmailThreadId', 'gmailMessageId', 'senderEmail', 'subject', 'bodyText'];
  const missing = required.filter((k) => typeof body[k] !== 'string' || body[k] === '');
  if (missing.length) {
    return NextResponse.json({ error: `missing fields: ${missing.join(', ')}` }, { status: 400 });
  }
  const { ticketId, created } = await createTicketFromEmail(body as never);
  return NextResponse.json({ ticketId, created }, { status: created ? 201 : 200 });
}

// n8n posts the classification result back here. The label and confidence are
// untrusted: we accept only the four allowed labels and clamp confidence to
// [0,1] before saving. Always recorded as source "ai" — a human's manual label
// (set via the UI) wins and is never overwritten (enforced in setClassification).
async function handleClassify(body: Record<string, unknown>) {
  const { ticketId, label, confidence, reasoning } = body;
  if (typeof ticketId !== 'string' || ticketId === '') {
    return NextResponse.json({ error: 'ticketId is required' }, { status: 400 });
  }
  if (typeof label !== 'string' || !LABELS.includes(label)) {
    return NextResponse.json({ error: `label must be one of: ${LABELS.join(', ')}` }, { status: 400 });
  }
  if (typeof confidence !== 'number' || Number.isNaN(confidence)) {
    return NextResponse.json({ error: 'confidence must be a number' }, { status: 400 });
  }
  const clamped = Math.min(1, Math.max(0, confidence));
  const result = await setClassification({
    id: ticketId,
    classification: label,
    classificationConfidence: clamped,
    classificationReasoning: typeof reasoning === 'string' ? reasoning : null,
    source: 'ai',
  });
  if (!result.applied && result.reason === 'not_found') {
    return NextResponse.json({ error: 'ticket not found' }, { status: 404 });
  }
  return NextResponse.json({
    classified: result.applied,
    ticketId,
    label,
    confidence: clamped,
    ...(result.applied ? {} : { skipped: result.reason }),
  });
}

async function handleClaim(body: Record<string, unknown>) {
  if (typeof body.ticketId !== 'string' || typeof body.uid !== 'string') {
    return NextResponse.json({ error: 'ticketId and uid are required' }, { status: 400 });
  }
  const won = await claimTicket(body.ticketId, body.uid);
  if (!won) {
    return NextResponse.json(
      { claimed: false, reason: 'already_claimed_or_not_open' },
      { status: 409 },
    );
  }
  return NextResponse.json({ claimed: true, ticketId: body.ticketId, claimedBy: body.uid });
}

export async function POST(req: NextRequest) {
  const denied = rejectUnauthorized(req);
  if (denied) return denied;

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'invalid JSON body' }, { status: 400 });
  }

  try {
    switch (body.action) {
      case 'create':
        return await handleCreate(body);
      case 'claim':
        return await handleClaim(body);
      case 'classify':
        return await handleClassify(body);
      default:
        return NextResponse.json(
          { error: 'unknown action; expected "create", "claim", or "classify"' },
          { status: 400 },
        );
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    console.error('[api/internal/tickets] failed:', message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
