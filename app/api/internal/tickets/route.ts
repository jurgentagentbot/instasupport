// Internal doorway: create a ticket from an incoming email, and claim a ticket.
//
// This is called by our own automation (the n8n email workflow) and, later, the
// frontend — never directly by a customer's browser. It runs server-side and is
// the point where "an email arrived" becomes "a ticket exists". The actual
// database work lives in lib/tickets; this file owns the HTTP concerns: the
// shared-secret gate, input validation, and status codes.
//
// Four actions, chosen by the `action` field in the POSTed JSON body:
//   { action: "create",   ...email fields }              -> save a new ticket (idempotent)
//   { action: "claim",    ticketId, uid }                -> an agent grabs the ticket
//   { action: "classify", ticketId, label, confidence, reasoning }
//                                                         -> the n8n classifier's result
//   { action: "draft",    ticketId, draftBody, citedPageIds, model }
//                                                         -> the n8n draft-writer's result
//   { action: "linear_linked", ticketId, linearIssueId, linearIssueKey, linearIssueUrl }
//                                                         -> the n8n bug-writer's Linear issue
//
// firebase-admin needs Node APIs, so this must run on the Node runtime (not Edge).

import { NextRequest, NextResponse } from 'next/server';
import { createTicketFromEmail, claimTicket, setClassification, storeLinearLink } from '@/lib/tickets';
import { storeDraft, pushDraftRequest } from '@/lib/drafts';
import { rejectUnauthorized } from '@/lib/internal-auth';

// The only labels we accept back from n8n (the classifier output is untrusted).
const LABELS = ['product_support', 'legal', 'spam', 'other'];

// Caps on the draft callback (LLM output is untrusted network data).
const MAX_DRAFT_CHARS = 20_000;
const MAX_CITED_PAGES = 12;
const MAX_PAGE_ID_CHARS = 128;
const MAX_MODEL_CHARS = 100;

// Caps on the Linear-link callback (n8n-supplied, treated as untrusted).
const MAX_ISSUE_ID_CHARS = 128;
const MAX_ISSUE_KEY_CHARS = 32;
const MAX_ISSUE_URL_CHARS = 512;

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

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
  // PRD 4: the classifier may also return a subcategory (Level 2 label).
  const { subcategory } = body;
  const result = await setClassification({
    id: ticketId,
    classification: label,
    classificationConfidence: clamped,
    classificationReasoning: typeof reasoning === 'string' ? reasoning : null,
    subcategory: typeof subcategory === 'string' ? subcategory : null,
    source: 'ai',
  });
  if (!result.applied && result.reason === 'not_found') {
    return NextResponse.json({ error: 'ticket not found' }, { status: 404 });
  }
  // Phase 4 auto-trigger: a freshly labeled non-spam ticket will need a reply,
  // so hand it to the draft-writer now. Fire-and-forget — the classify response
  // never waits on (or fails because of) drafting.
  if (result.applied && label !== 'spam') {
    pushDraftRequest(ticketId);
  }
  return NextResponse.json({
    classified: result.applied,
    ticketId,
    label,
    confidence: clamped,
    ...(result.applied ? {} : { skipped: result.reason }),
  });
}

// n8n posts the finished draft back here. The body and citations are untrusted
// LLM output: lengths are capped and every cited page id is resolved against
// our own KB (unknown ids are dropped) before anything is stored. The draft is
// only ever SHOWN to an agent — storing it can never send email.
async function handleDraft(body: Record<string, unknown>) {
  const { ticketId, draftBody, citedPageIds, model } = body;
  if (typeof ticketId !== 'string' || ticketId === '') {
    return NextResponse.json({ error: 'ticketId is required' }, { status: 400 });
  }
  if (typeof draftBody !== 'string' || draftBody.trim() === '') {
    return NextResponse.json({ error: 'draftBody is required' }, { status: 400 });
  }
  if (draftBody.length > MAX_DRAFT_CHARS) {
    return NextResponse.json({ error: `draftBody exceeds ${MAX_DRAFT_CHARS} chars` }, { status: 400 });
  }
  const ids = citedPageIds ?? [];
  if (
    !Array.isArray(ids) ||
    ids.length > MAX_CITED_PAGES ||
    ids.some((id) => typeof id !== 'string' || id.length > MAX_PAGE_ID_CHARS)
  ) {
    return NextResponse.json(
      { error: `citedPageIds must be ≤${MAX_CITED_PAGES} strings of ≤${MAX_PAGE_ID_CHARS} chars` },
      { status: 400 },
    );
  }
  const result = await storeDraft({
    ticketId,
    draftBody,
    citedPageIds: ids as string[],
    model: typeof model === 'string' ? model.slice(0, MAX_MODEL_CHARS) : 'unknown',
  });
  if (!result.stored) {
    return NextResponse.json({ error: 'ticket not found' }, { status: 404 });
  }
  return NextResponse.json({ stored: true, ticketId, citations: result.citations.length });
}

// n8n's bug-writer posts the created Linear issue back here (see
// PRDs/BUG_TO_LINEAR.md). The three values are untrusted network input: each is
// required, a non-empty string, and length-capped before we store it. Storing a
// link can never send email or change anything customer-facing.
async function handleLinearLinked(body: Record<string, unknown>) {
  const { ticketId, linearIssueId, linearIssueKey, linearIssueUrl } = body;
  if (typeof ticketId !== 'string' || ticketId === '') {
    return NextResponse.json({ error: 'ticketId is required' }, { status: 400 });
  }
  const checks: [unknown, number, string][] = [
    [linearIssueId, MAX_ISSUE_ID_CHARS, 'linearIssueId'],
    [linearIssueKey, MAX_ISSUE_KEY_CHARS, 'linearIssueKey'],
    [linearIssueUrl, MAX_ISSUE_URL_CHARS, 'linearIssueUrl'],
  ];
  for (const [value, max, name] of checks) {
    if (typeof value !== 'string' || value === '' || value.length > max) {
      return NextResponse.json(
        { error: `${name} must be a non-empty string of ≤${max} chars` },
        { status: 400 },
      );
    }
  }
  const result = await storeLinearLink(ticketId, {
    issueId: linearIssueId as string,
    issueKey: linearIssueKey as string,
    issueUrl: linearIssueUrl as string,
  });
  if (!result.stored) {
    return NextResponse.json({ error: 'ticket not found' }, { status: 404 });
  }
  return NextResponse.json({ linked: true, ticketId, linearIssueKey });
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
      case 'draft':
        return await handleDraft(body);
      case 'linear_linked':
        return await handleLinearLinked(body);
      default:
        return NextResponse.json(
          {
            error:
              'unknown action; expected "create", "claim", "classify", "draft", or "linear_linked"',
          },
          { status: 400 },
        );
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    console.error('[api/internal/tickets] failed:', message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
