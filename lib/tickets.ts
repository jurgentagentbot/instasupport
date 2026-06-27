// Ticket operations against the database, plus the mapping that lets the
// existing inbox UI render database tickets without any component changes.
//
// All the privileged GraphQL lives here (one source of truth); the API routes
// just call these functions. Server-only (pulls in the admin DB client).

import { adminGraphql } from './dataconnect-admin';
import { fetchInboxTickets } from './gmail';
import { listDirectoryUsers } from './auth';
import type { Conversation } from './mockData';

export interface DraftRow {
  id: string;
  body: string;
  model: string;
  citationsJson: string;
  createdAt: string;
}

export interface TicketRow {
  id: string;
  gmailThreadId: string;
  gmailMessageId: string;
  senderEmail: string;
  senderName: string | null;
  subject: string;
  bodyText: string;
  bodyHtml: string | null;
  receivedAt: string;
  status: string;
  isRead: boolean;
  classification: string | null;
  classificationConfidence: number | null;
  claimedBy: string | null;
  draftRequestedAt: string | null;
  drafts: DraftRow[]; // newest-first, limited to 1 — "the draft"
}

export interface NewTicket {
  gmailThreadId: string;
  gmailMessageId: string;
  senderEmail: string;
  senderName?: string | null;
  subject: string;
  bodyText: string;
  bodyHtml?: string | null;
  receivedAt?: string | null;
  classification?: string | null;
  classificationConfidence?: number | null;
}

// ── Queries / mutations ────────────────────────────────────────────────────

const LIST_TICKETS = `
  query ListTickets {
    tickets(orderBy: [{ receivedAt: DESC }]) {
      id gmailThreadId gmailMessageId senderEmail senderName subject bodyText bodyHtml
      receivedAt status isRead classification classificationConfidence claimedBy
      draftRequestedAt
      drafts: drafts_on_ticket(orderBy: [{ createdAt: DESC }], limit: 1) {
        id body model citationsJson createdAt
      }
    }
  }`;

const FIND_BY_THREAD_ID = `
  query FindByThreadId($threadId: String!) {
    tickets(where: { gmailThreadId: { eq: $threadId } }) { id bodyHtml }
  }`;

// Fill in the rich HTML for a ticket that was ingested before we stored it.
const BACKFILL_HTML = `
  mutation BackfillHtml($id: UUID!, $bodyHtml: String!) {
    ticket_update(id: $id, data: { bodyHtml: $bodyHtml })
  }`;

const INSERT_TICKET = `
  mutation InsertTicket(
    $gmailThreadId: String!, $gmailMessageId: String!, $senderEmail: String!,
    $senderName: String, $subject: String!, $bodyText: String!, $bodyHtml: String,
    $receivedAt: Timestamp!, $status: String!, $classification: String,
    $classificationConfidence: Float
  ) {
    ticket_insert(data: {
      gmailThreadId: $gmailThreadId
      gmailMessageId: $gmailMessageId
      senderEmail: $senderEmail
      senderName: $senderName
      subject: $subject
      bodyText: $bodyText
      bodyHtml: $bodyHtml
      receivedAt: $receivedAt
      status: $status
      classification: $classification
      classificationConfidence: $classificationConfidence
    })
  }`;

// Race-safe claim: only flips rows still `open`; returns rows changed (0 = lost).
const CLAIM_TICKET = `
  mutation ClaimTicket($id: UUID!, $uid: String!) {
    ticket_updateMany(
      where: { id: { eq: $id }, status: { eq: "open" } }
      data: { status: "claimed", claimedBy: $uid }
    )
  }`;

// Force-assign a ticket to any team member by email (no status gate — works on
// open, claimed, and resolved tickets alike).
const ASSIGN_TICKET = `
  mutation AssignTicket($id: UUID!, $email: String!) {
    ticket_update(id: $id, data: { claimedBy: $email, status: "claimed" })
  }`;

// Single-field updates: mark read/unread, and resolve/re-open.
const SET_READ = `
  mutation SetRead($id: UUID!, $isRead: Boolean!) {
    ticket_update(id: $id, data: { isRead: $isRead })
  }`;

const SET_STATUS = `
  mutation SetStatus($id: UUID!, $status: String!) {
    ticket_update(id: $id, data: { status: $status })
  }`;

const GET_TICKET_BY_ID = `
  query GetTicketById($id: UUID!) {
    ticket(id: $id) { id gmailThreadId senderEmail subject bodyText }
  }`;

// Just the field the "manual wins" guard needs before writing a classification.
const GET_CLASSIFICATION_SOURCE = `
  query GetClassificationSource($id: UUID!) {
    ticket(id: $id) { id classificationSource }
  }`;

// Write a classification (label + confidence + the model's one-line reasoning).
// source is "ai" (the n8n classifier) or "manual" (a human re-classified).
const UPDATE_CLASSIFICATION = `
  mutation UpdateClassification(
    $id: UUID!, $classification: String!, $classificationConfidence: Float!,
    $classificationReasoning: String, $classificationSource: String!
  ) {
    ticket_update(id: $id, data: {
      classification: $classification
      classificationConfidence: $classificationConfidence
      classificationReasoning: $classificationReasoning
      classificationSource: $classificationSource
    })
  }`;

// Record a sent reply on the ticket. draftUsed/draftEdited are false for a
// hand-written reply (the AI-draft feedback signals arrive in Phase 4).
const ADD_REPLY = `
  mutation AddReply($ticketId: UUID!, $body: String!, $sentBy: String!, $gmailMessageId: String!) {
    ticketReply_insert(data: {
      ticketId: $ticketId
      body: $body
      sentBy: $sentBy
      gmailMessageId: $gmailMessageId
      draftUsed: false
      draftEdited: false
    })
  }`;

// ── Operations ─────────────────────────────────────────────────────────────

export async function listTickets(): Promise<TicketRow[]> {
  const { tickets } = await adminGraphql<{ tickets: TicketRow[] }>(LIST_TICKETS);
  return tickets;
}

export interface Agent {
  email: string;
  name: string;
  claimed: number;
}

// The people who use the hub — one source of truth for both the Users settings
// page and the "assign to" dropdown, so the two can never drift. All real, no
// invented teammates. Combines three honest signals:
//   • Firebase Auth sign-ins (anyone who can log in)
//   • distinct ticket claimers (claimedBy on tickets)
//   • the current caller
export async function listAgents(currentUserEmail?: string | null): Promise<Agent[]> {
  const tickets = await listTickets();
  let signIns: { email: string; name: string }[] = [];
  try {
    signIns = await listDirectoryUsers();
  } catch {
    // If the auth directory is briefly unavailable, fall back to claim-derived
    // agents rather than failing the whole list.
  }

  // Count how many tickets each agent email has claimed.
  const claims = new Map<string, number>();
  for (const t of tickets) {
    if (t.claimedBy) claims.set(t.claimedBy, (claims.get(t.claimedBy) ?? 0) + 1);
  }
  // Prefer a real display name from Auth; fall back to the email's local part.
  const names = new Map<string, string>();
  for (const u of signIns) names.set(u.email, u.name);

  const emails = new Set<string>([...signIns.map((u) => u.email), ...claims.keys()]);
  if (currentUserEmail) emails.add(currentUserEmail);

  return [...emails].sort().map((email) => ({
    email,
    name: names.get(email) ?? email.split('@')[0],
    claimed: claims.get(email) ?? 0,
  }));
}

// Idempotent on gmailThreadId: re-ingesting the same thread returns the existing
// ticket rather than creating a duplicate.
export async function createTicketFromEmail(
  t: NewTicket,
): Promise<{ ticketId: string; created: boolean }> {
  const existing = await adminGraphql<{ tickets: { id: string; bodyHtml: string | null }[] }>(
    FIND_BY_THREAD_ID,
    { threadId: t.gmailThreadId },
  );
  if (existing.tickets.length) {
    const row = existing.tickets[0];
    // Backfill rich HTML for tickets ingested before we stored it.
    if (!row.bodyHtml && t.bodyHtml) {
      await adminGraphql(BACKFILL_HTML, { id: row.id, bodyHtml: t.bodyHtml });
    }
    return { ticketId: row.id, created: false };
  }
  const inserted = await adminGraphql<{ ticket_insert: { id: string } }>(INSERT_TICKET, {
    gmailThreadId: t.gmailThreadId,
    gmailMessageId: t.gmailMessageId,
    senderEmail: t.senderEmail,
    senderName: t.senderName ?? null,
    subject: t.subject,
    bodyText: t.bodyText,
    bodyHtml: t.bodyHtml ?? null,
    receivedAt: t.receivedAt ?? new Date().toISOString(),
    status: 'open',
    classification: t.classification ?? null,
    classificationConfidence: t.classificationConfidence ?? null,
  });
  return { ticketId: inserted.ticket_insert.id, created: true };
}

// POST one ticket's text to the n8n classifier webhook. n8n runs the label and
// posts the result back to /api/internal/tickets (action: "classify") on its own
// time — this call only hands off the work. Throws if the webhook isn't configured
// or n8n rejects the request, so callers can decide whether to surface or swallow.
async function postToClassifier(payload: {
  ticketId: string;
  subject: string;
  bodyText: string;
  senderEmail: string;
}): Promise<void> {
  const url = process.env.N8N_CLASSIFY_WEBHOOK_URL;
  if (!url) throw new Error('N8N_CLASSIFY_WEBHOOK_URL is not set');
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error(`n8n webhook returned ${res.status}`);
}

// Fire-and-forget hand-off used by Sync (Phase 3, P3-M4): never awaited, never
// throws outward — if n8n is slow or down the ticket just stays unlabeled and
// Sync still returns fast. Does nothing if N8N_CLASSIFY_WEBHOOK_URL is unset.
function pushToClassifier(ticketId: string, email: NewTicket): void {
  postToClassifier({
    ticketId,
    subject: email.subject,
    bodyText: email.bodyText,
    senderEmail: email.senderEmail,
  }).catch((err) => {
    console.error('[n8n classify push] failed:', err instanceof Error ? err.message : err);
  });
}

// Manual "Label with AI" button: load the ticket and hand it to n8n, awaiting the
// hand-off so the route can report success or failure to the user. Unlike the Sync
// path this is deliberate, so a missing webhook / n8n error is surfaced, not swallowed.
export async function sendTicketToClassifier(ticketId: string): Promise<void> {
  const ticket = await getTicketById(ticketId);
  if (!ticket) throw new Error('ticket not found');
  await postToClassifier({
    ticketId: ticket.id,
    subject: ticket.subject,
    bodyText: ticket.bodyText,
    senderEmail: ticket.senderEmail,
  });
}

// One ingestion pass: read recent inbox email and upsert each as a ticket.
// Idempotent (createTicketFromEmail keys on gmailThreadId), so running it again
// only picks up new mail. Shared by the manual "Sync" button (/api/tickets/sync)
// and the automatic scheduler (/api/ingest); returns how many were new vs seen.
export async function syncInboxToTickets(): Promise<{ created: number; total: number }> {
  const emails = await fetchInboxTickets();
  let created = 0;
  for (const email of emails) {
    const { ticketId, created: isNew } = await createTicketFromEmail(email);
    if (isNew) {
      created += 1;
      pushToClassifier(ticketId, email); // only new tickets go to the classifier
    }
  }
  return { created, total: emails.length };
}

// Assign a ticket to any team member by email (manager/admin action; no race
// guard needed — last write wins, same as a standard reassignment flow).
export async function assignTicket(ticketId: string, email: string): Promise<void> {
  await adminGraphql(ASSIGN_TICKET, { id: ticketId, email });
}

// Returns true if this caller won the claim, false if it was already taken.
export async function claimTicket(ticketId: string, uid: string): Promise<boolean> {
  const res = await adminGraphql<{ ticket_updateMany: number }>(CLAIM_TICKET, {
    id: ticketId,
    uid,
  });
  return res.ticket_updateMany > 0;
}

// Mark a ticket read (on open) or back to unread (manual toggle).
export async function setTicketRead(id: string, isRead: boolean): Promise<void> {
  await adminGraphql(SET_READ, { id, isRead });
}

// Resolve or re-open a ticket.
export async function setTicketStatus(id: string, status: string): Promise<void> {
  await adminGraphql(SET_STATUS, { id, status });
}

export type ClassificationResult =
  | { applied: true }
  | { applied: false; reason: 'not_found' | 'manual_override' };

// Save a classification onto a ticket. "Manual wins": an AI result never
// overwrites a ticket a human already re-classified (source "manual"); a manual
// result always writes. Returns whether it was applied (and if not, why).
export async function setClassification(args: {
  id: string;
  classification: string;
  classificationConfidence: number;
  classificationReasoning?: string | null;
  source: 'ai' | 'manual';
}): Promise<ClassificationResult> {
  const { ticket } = await adminGraphql<{
    ticket: { id: string; classificationSource: string | null } | null;
  }>(GET_CLASSIFICATION_SOURCE, { id: args.id });
  if (!ticket) return { applied: false, reason: 'not_found' };
  if (args.source === 'ai' && ticket.classificationSource === 'manual') {
    return { applied: false, reason: 'manual_override' };
  }
  await adminGraphql(UPDATE_CLASSIFICATION, {
    id: args.id,
    classification: args.classification,
    classificationConfidence: args.classificationConfidence,
    classificationReasoning: args.classificationReasoning ?? null,
    classificationSource: args.source,
  });
  return { applied: true };
}

export interface TicketBasics {
  id: string;
  gmailThreadId: string;
  senderEmail: string;
  subject: string;
  bodyText: string;
}

// The few fields the reply path needs (which thread to reply into, who to).
export async function getTicketById(id: string): Promise<TicketBasics | null> {
  const { ticket } = await adminGraphql<{ ticket: TicketBasics | null }>(GET_TICKET_BY_ID, { id });
  return ticket;
}

// Record a reply we sent back to the customer on the ticket.
export async function addReply(
  ticketId: string,
  body: string,
  sentBy: string,
  gmailMessageId: string,
): Promise<void> {
  await adminGraphql(ADD_REPLY, { ticketId, body, sentBy, gmailMessageId });
}

// ── Mapping to the display shape ────────────────────────────────────────────

// Colours for the real AI classification label (shown as a chip when present).
const CLASS_COLOR: Record<string, string> = {
  product_support: '#5996D4',
  legal: '#473C7A',
  spam_or_other: '#7A869A',
};

function relativeTime(date: Date): string {
  const minutes = Math.floor((Date.now() - date.getTime()) / 60000);
  if (minutes < 1) return 'now';
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d`;
  return `${Math.floor(days / 7)}w`;
}

function clockTime(date: Date): string {
  return date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
}

// Turn a database ticket into the Conversation shape the inbox UI already
// renders. Only real fields are filled; unknowns (phone, company, priority) are
// left blank rather than invented. `currentUserEmail` is the signed-in agent, so
// the UI can mark the tickets they personally claimed.
// Citations were validated server-side when the draft was stored, but parse
// defensively anyway — a malformed JSON blob must never break the inbox.
function parseCitations(json: string): { notionPageId: string; pageTitle: string; pageUrl: string }[] {
  try {
    const parsed = JSON.parse(json);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (c) =>
        c &&
        typeof c.notionPageId === 'string' &&
        typeof c.pageTitle === 'string' &&
        typeof c.pageUrl === 'string',
    );
  } catch {
    return [];
  }
}

export function ticketToConversation(t: TicketRow, currentUserEmail: string): Conversation {
  const received = new Date(t.receivedAt);
  const claimedByMe = t.claimedBy === currentUserEmail;
  const latestDraft = t.drafts?.[0];
  return {
    id: t.id,
    name: t.senderName || t.senderEmail,
    channel: 'email',
    time: relativeTime(received),
    ts: received.getTime(),
    tags: t.classification
      ? [{ t: t.classification, c: CLASS_COLOR[t.classification] ?? '#7A869A' }]
      : [],
    assignedToMe: claimedByMe,
    assigned: t.claimedBy != null,
    priority: 'Normal',
    status: t.status === 'resolved' ? 'Resolved' : 'Open',
    ticketStatus: t.status,
    gmailThreadId: t.gmailThreadId,
    claimedBy: t.claimedBy,
    unread: t.isRead ? undefined : 1,
    draft: latestDraft
      ? {
          id: latestDraft.id,
          body: latestDraft.body,
          model: latestDraft.model,
          createdAt: new Date(latestDraft.createdAt).getTime(),
          citations: parseCitations(latestDraft.citationsJson),
        }
      : undefined,
    draftRequestedAt: t.draftRequestedAt ? new Date(t.draftRequestedAt).getTime() : undefined,
    preview: t.bodyText.replace(/\s+/g, ' ').trim().slice(0, 140),
    contact: { role: '', email: t.senderEmail, phone: '', company: '', location: '' },
    msgs: [{ type: 'in', t: t.bodyText, at: clockTime(received), html: t.bodyHtml ?? undefined }],
  };
}
