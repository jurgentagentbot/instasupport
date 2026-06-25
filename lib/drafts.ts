// AI draft-reply pipeline (Phase 4, P4-M2). Server-only.
//
// Requesting a draft is a hand-off, exactly like the classifier (lib/tickets):
//   1. retrieve the KB chunks most relevant to the ticket (lib/kb, our DB),
//   2. POST {ticket + chunks} to the n8n draft-writer webhook and return —
//      n8n runs Gemini with the PM-owned prompt on its own time,
//   3. n8n posts {draftBody, citedPageIds} back to /api/internal/tickets
//      (action: "draft"), which lands in storeDraft below.
//
// Drafts are append-only: the newest row per ticket is "the draft". A human
// always reviews and sends — nothing here can send email.

import { adminGraphql } from './dataconnect-admin';
import { searchKbChunks, getKbPagesByIds, type KbPage } from './kb';

// How many KB chunks ride along to the draft-writer.
const RETRIEVAL_K = 6;
// Cap the ticket text we embed + send (very long emails add noise, not signal).
const MAX_QUERY_CHARS = 6000;
// A request younger than this is "in flight": the auto path won't re-fire.
const IN_FLIGHT_MS = 3 * 60_000;

export interface DraftCitation extends KbPage {}

// ── Query clean-up (sharpen what we search the KB with) ──────────────────────

// Trim an incoming email down to just the customer's own message before we embed
// it for KB search. Quoted reply chains, signatures, sign-offs and "this email is
// confidential" footers are noise: the embedding averages everything together, so
// the real question gets blurred and the search drifts off-target.
//
// This only shapes the SEARCH QUERY — the full, untouched bodyText still goes to
// the draft-writer, so nothing is hidden from the reply itself. If the rules would
// leave almost nothing behind they have misfired, so we fall back to the original
// text: better a noisy query than an empty one.
function cleanQuery(bodyText: string): string {
  const lines = bodyText.replace(/\r\n/g, '\n').split('\n');

  // Cut at the first line that begins quoted history or a signature block —
  // everything from there down is the previous thread or a sign-off, not the
  // new question. Earliest match wins.
  const cutPatterns: RegExp[] = [
    /^\s*On\b.*\bwrote:\s*$/i, // Gmail/Apple Mail: "On <date>, <name> wrote:"
    /^\s*-{3,}\s*Original Message\s*-{3,}/i, // Outlook: "-----Original Message-----"
    /^\s*--\s*$/, // standard signature delimiter ("-- ")
    /^\s*[─_]{3,}\s*$/, // horizontal-rule signature separator
  ];
  let end = lines.length;
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].startsWith('>')) {
      end = i;
      break;
    } // quoted line
    if (cutPatterns.some((re) => re.test(lines[i]))) {
      end = i;
      break;
    }
  }
  let kept = lines.slice(0, end);

  // Trim a trailing sign-off ("Thanks,\nJane\nAcme Corp") when there's no "-- "
  // delimiter. Only look at the last few lines so this can never eat the message.
  for (let i = kept.length - 1; i >= Math.max(0, kept.length - 6); i--) {
    if (
      /^\s*(thanks|thank you|many thanks|best|best regards|kind regards|warm regards|regards|cheers|sincerely)[,.! ]*$/i.test(
        kept[i],
      )
    ) {
      kept = kept.slice(0, i);
      break;
    }
  }

  let body = kept.join('\n');
  // Drop a leading greeting line ("Hi team,") and any confidentiality footer.
  body = body.replace(/^\s*(hi|hello|hey|dear|good (morning|afternoon|evening))\b[^\n]*\n/i, '');
  body = body.replace(
    /\n+\s*This (e-?mail|message|communication)\b[\s\S]*?(confidential|privileged)[\s\S]*$/i,
    '',
  );

  const cleaned = body.trim();
  // Safety net: if stripping left fewer than 3 words, a rule misfired — keep the
  // original rather than searching the KB with a near-empty query.
  return cleaned.split(/\s+/).filter(Boolean).length >= 3 ? cleaned : bodyText.trim();
}

// ── Queries / mutations ────────────────────────────────────────────────────

const GET_TICKET_FOR_DRAFT = `
  query GetTicketForDraft($id: UUID!) {
    ticket(id: $id) {
      id subject bodyText senderEmail draftRequestedAt
      drafts: drafts_on_ticket(orderBy: [{ createdAt: DESC }], limit: 1) { id }
    }
  }`;

const SET_DRAFT_REQUESTED_AT = `
  mutation SetDraftRequestedAt($id: UUID!, $draftRequestedAt: Timestamp) {
    ticket_update(id: $id, data: { draftRequestedAt: $draftRequestedAt })
  }`;

const INSERT_DRAFT = `
  mutation CreateDraft($ticketId: UUID!, $body: String!, $model: String!, $citationsJson: String!) {
    draft_insert(data: {
      ticketId: $ticketId
      body: $body
      model: $model
      citationsJson: $citationsJson
    })
  }`;

// ── Requesting a draft ─────────────────────────────────────────────────────

export type DraftRequestResult =
  | { requested: true }
  | { requested: false; skipped: 'draft_exists' | 'in_flight' };

// Hand one ticket to the n8n draft-writer. `force` (the Copilot tab's button)
// always regenerates; the auto path (after classification) skips tickets that
// already have a draft or a request in flight. Throws if the ticket is missing,
// the webhook is unconfigured, or n8n rejects the hand-off — callers decide
// whether to surface or swallow (same contract as the classifier).
export async function requestDraft(
  ticketId: string,
  opts: { force?: boolean } = {},
): Promise<DraftRequestResult> {
  const { ticket } = await adminGraphql<{
    ticket: {
      id: string;
      subject: string;
      bodyText: string;
      senderEmail: string;
      draftRequestedAt: string | null;
      drafts: { id: string }[];
    } | null;
  }>(GET_TICKET_FOR_DRAFT, { id: ticketId });
  if (!ticket) throw new Error('ticket not found');

  if (!opts.force) {
    if (ticket.drafts.length) return { requested: false, skipped: 'draft_exists' };
    const requestedAt = ticket.draftRequestedAt ? Date.parse(ticket.draftRequestedAt) : null;
    if (requestedAt && Date.now() - requestedAt < IN_FLIGHT_MS) {
      return { requested: false, skipped: 'in_flight' };
    }
  }

  const url = process.env.N8N_DRAFT_WEBHOOK_URL;
  if (!url) throw new Error('N8N_DRAFT_WEBHOOK_URL is not set');

  // Stamp "drafting…" first so the UI shows progress while retrieval + n8n run.
  await adminGraphql(SET_DRAFT_REQUESTED_AT, {
    id: ticketId,
    draftRequestedAt: new Date().toISOString(),
  });

  try {
    const queryText = `${ticket.subject}\n\n${cleanQuery(ticket.bodyText)}`.slice(0, MAX_QUERY_CHARS);
    const chunks = await searchKbChunks(queryText, RETRIEVAL_K);
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ticketId: ticket.id,
        subject: ticket.subject,
        senderEmail: ticket.senderEmail,
        bodyText: ticket.bodyText.slice(0, MAX_QUERY_CHARS),
        chunks: chunks.map((c) => ({
          notionPageId: c.notionPageId,
          pageTitle: c.pageTitle,
          content: c.content,
        })),
      }),
    });
    if (!res.ok) throw new Error(`n8n draft webhook returned ${res.status}`);
  } catch (err) {
    // The hand-off never happened — clear the stamp so the UI doesn't show a
    // spinner for a draft that will never arrive.
    await adminGraphql(SET_DRAFT_REQUESTED_AT, { id: ticketId, draftRequestedAt: null }).catch(
      () => {},
    );
    throw err;
  }
  return { requested: true };
}

// Fire-and-forget wrapper used by the auto path (the classify callback): never
// awaited, never throws outward — if n8n is down the ticket just has no draft
// and the Copilot tab's button remains. Mirrors pushToClassifier.
export function pushDraftRequest(ticketId: string): void {
  requestDraft(ticketId).catch((err) => {
    console.error('[n8n draft push] failed:', err instanceof Error ? err.message : err);
  });
}

// ── Storing the result ─────────────────────────────────────────────────────

export type StoreDraftResult =
  | { stored: true; citations: DraftCitation[] }
  | { stored: false; reason: 'not_found' };

// Save a draft that n8n posted back. The cited page ids are UNTRUSTED: each is
// resolved against our own KbChunk table and the canonical title/url is stored;
// ids we don't know are silently dropped. Clears the "drafting…" stamp.
export async function storeDraft(args: {
  ticketId: string;
  draftBody: string;
  citedPageIds: string[];
  model: string;
}): Promise<StoreDraftResult> {
  const { ticket } = await adminGraphql<{ ticket: { id: string } | null }>(
    `query GetTicketId($id: UUID!) { ticket(id: $id) { id } }`,
    { id: args.ticketId },
  );
  if (!ticket) return { stored: false, reason: 'not_found' };

  const citations = await getKbPagesByIds(args.citedPageIds);
  await adminGraphql(INSERT_DRAFT, {
    ticketId: args.ticketId,
    body: args.draftBody,
    model: args.model,
    citationsJson: JSON.stringify(citations),
  });
  await adminGraphql(SET_DRAFT_REQUESTED_AT, { id: args.ticketId, draftRequestedAt: null });
  return { stored: true, citations };
}
