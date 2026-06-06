// Ticket operations against the database, plus the mapping that lets the
// existing inbox UI render database tickets without any component changes.
//
// All the privileged GraphQL lives here (one source of truth); the API routes
// just call these functions. Server-only (pulls in the admin DB client).

import { adminGraphql } from './dataconnect-admin';
import { CURRENT_AGENT } from './currentAgent';
import type { Conversation } from './mockData';

export interface TicketRow {
  id: string;
  gmailThreadId: string;
  gmailMessageId: string;
  senderEmail: string;
  senderName: string | null;
  subject: string;
  bodyText: string;
  receivedAt: string;
  status: string;
  classification: string | null;
  classificationConfidence: number | null;
  claimedBy: string | null;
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
      id gmailThreadId gmailMessageId senderEmail senderName subject bodyText
      receivedAt status classification classificationConfidence claimedBy
    }
  }`;

const FIND_BY_MESSAGE_ID = `
  query FindByMessageId($mid: String!) {
    tickets(where: { gmailMessageId: { eq: $mid } }) { id }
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

// ── Operations ─────────────────────────────────────────────────────────────

export async function listTickets(): Promise<TicketRow[]> {
  const { tickets } = await adminGraphql<{ tickets: TicketRow[] }>(LIST_TICKETS);
  return tickets;
}

// Idempotent on gmailMessageId: re-ingesting the same email returns the existing
// ticket rather than creating a duplicate.
export async function createTicketFromEmail(
  t: NewTicket,
): Promise<{ ticketId: string; created: boolean }> {
  const existing = await adminGraphql<{ tickets: { id: string }[] }>(FIND_BY_MESSAGE_ID, {
    mid: t.gmailMessageId,
  });
  if (existing.tickets.length) {
    return { ticketId: existing.tickets[0].id, created: false };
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

// Returns true if this caller won the claim, false if it was already taken.
export async function claimTicket(ticketId: string, uid: string): Promise<boolean> {
  const res = await adminGraphql<{ ticket_updateMany: number }>(CLAIM_TICKET, {
    id: ticketId,
    uid,
  });
  return res.ticket_updateMany > 0;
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
// left blank rather than invented.
export function ticketToConversation(t: TicketRow): Conversation {
  const received = new Date(t.receivedAt);
  const claimedByMe = t.claimedBy === CURRENT_AGENT.uid;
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
    claimedBy: t.claimedBy,
    preview: t.bodyText.replace(/\s+/g, ' ').trim().slice(0, 140),
    contact: { role: '', email: t.senderEmail, phone: '', company: '', location: '' },
    msgs: [{ type: 'in', t: t.bodyText, at: clockTime(received) }],
  };
}
