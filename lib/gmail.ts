// Server-side reader for the connected development@instaclause.com mailbox.
//
// Uses the read-only OAuth "pass" saved by `npm run authorize`
// (.secrets/token.json) to pull recent inbox threads from Gmail and map each
// one into the same `Conversation` shape the UI already renders. This module
// touches the filesystem + secrets, so it must only ever run on the server
// (it is imported by app/api/conversations/route.ts, never by a component).

import { google, gmail_v1 } from 'googleapis';
import sanitizeHtml from 'sanitize-html';
import { existsSync, readFileSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import path from 'node:path';
import type { Conversation, Message } from './mockData';

const SECRETS_DIR = path.join(process.cwd(), '.secrets');

// Load one credential blob. Locally it comes from a file in .secrets/ (written by
// `npm run authorize`). In the cloud that folder isn't deployed (it's gitignored),
// so we fall back to an environment variable holding the same JSON — supplied via
// Firebase Secret Manager (see apphosting.yaml). Same secret, two delivery routes.
function loadCredential(fileName: string, envVar: string): unknown {
  const filePath = path.join(SECRETS_DIR, fileName);
  if (existsSync(filePath)) return JSON.parse(readFileSync(filePath, 'utf8'));
  const fromEnv = process.env[envVar];
  if (fromEnv) return JSON.parse(fromEnv);
  throw new Error(
    `Gmail credential missing: no .secrets/${fileName} file and no ${envVar} env var. ` +
      `Run \`npm run authorize\` locally, or set ${envVar} in Firebase Secret Manager.`,
  );
}

function gmailClient(): gmail_v1.Gmail {
  const client = loadCredential('oauth-client.json', 'GMAIL_OAUTH_CLIENT') as {
    installed?: Record<string, string>;
    web?: Record<string, string>;
  };
  const token = loadCredential('token.json', 'GMAIL_TOKEN');
  const cfg = client.installed ?? client.web;
  if (!cfg) throw new Error('Gmail oauth-client credential has no "installed" or "web" section');
  const auth = new google.auth.OAuth2(cfg.client_id, cfg.client_secret);
  // The token includes a long-lived refresh_token; the library swaps it for a
  // fresh access token automatically when the current one expires.
  auth.setCredentials(token as Parameters<typeof auth.setCredentials>[0]);
  return google.gmail({ version: 'v1', auth });
}

function headerValue(
  headers: gmail_v1.Schema$MessagePartHeader[] | undefined,
  name: string,
): string {
  return headers?.find((h) => h.name?.toLowerCase() === name.toLowerCase())?.value ?? '';
}

function parseAddress(value: string): { name: string; email: string } {
  const m = value.match(/^\s*"?([^"<]*?)"?\s*<([^>]+)>\s*$/);
  if (m) return { name: m[1].trim() || m[2].trim(), email: m[2].trim() };
  const v = value.trim();
  return { name: v, email: v };
}

// RFC 2047-encode a header value if it contains non-ASCII (so unicode subjects
// survive transit). Plain ASCII is left untouched.
function encodeHeader(value: string): string {
  // eslint-disable-next-line no-control-regex
  return /^[\x00-\x7F]*$/.test(value)
    ? value
    : `=?UTF-8?B?${Buffer.from(value, 'utf8').toString('base64')}?=`;
}

function decode(data?: string | null): string {
  return data ? Buffer.from(data, 'base64url').toString('utf8') : '';
}

function codePoint(n: number): string {
  return n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : '';
}

function decodeEntities(s: string): string {
  return s
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#x([0-9a-fA-F]+);/g, (_, h) => codePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, n) => codePoint(parseInt(n, 10)));
}

// Drop zero-width / invisible formatting characters (the "preheader" padding
// marketing emails stuff in) and normalise exotic unicode spaces to a space.
// Filters by numeric code point so there are no invisible chars in the source.
function stripInvisibles(s: string): string {
  let out = '';
  for (const ch of s) {
    const c = ch.codePointAt(0)!;
    const invisible =
      c === 0x00ad || // soft hyphen
      c === 0x034f || // combining grapheme joiner
      (c >= 0x200b && c <= 0x200f) || // zero-width space..RTL mark
      (c >= 0x202a && c <= 0x202e) || // bidi embedding/override
      c === 0x2060 || // word joiner
      c === 0xfeff; // BOM / zero-width no-break space
    if (invisible) continue;
    const exoticSpace =
      (c >= 0x2000 && c <= 0x200a) || c === 0x202f || c === 0x205f || c === 0x3000;
    out += exoticSpace ? ' ' : ch;
  }
  return out;
}

function stripTags(html: string): string {
  return html
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<[^>]+>/g, ' ');
}

// Final readability pass applied to whatever body text we choose to show.
function clean(s: string): string {
  return stripInvisibles(decodeEntities(s))
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/ *\n */g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

// Strip anything dangerous from an email's HTML (scripts, event handlers, forms,
// iframes, etc.) while keeping the formatting, tables, links and images that
// make it render like the real email. Defence-in-depth: the result is also shown
// inside a sandboxed, no-scripts iframe.
function sanitizeEmail(html: string): string {
  return sanitizeHtml(html, {
    allowedTags: sanitizeHtml.defaults.allowedTags.concat([
      'img', 'center', 'span', 'font', 'u', 's', 'strike', 'small', 'big', 'hr',
      'table', 'thead', 'tbody', 'tfoot', 'tr', 'td', 'th', 'col', 'colgroup', 'caption',
    ]),
    allowedAttributes: {
      '*': ['style', 'class', 'align', 'valign', 'dir', 'title', 'width', 'height', 'bgcolor', 'color', 'border', 'cellpadding', 'cellspacing'],
      a: ['href', 'name', 'target', 'rel'],
      img: ['src', 'alt', 'width', 'height', 'style'],
      font: ['color', 'face', 'size'],
      td: ['colspan', 'rowspan', 'width', 'height', 'align', 'valign', 'bgcolor', 'style'],
      th: ['colspan', 'rowspan', 'width', 'height', 'align', 'valign', 'bgcolor', 'style'],
      table: ['width', 'height', 'align', 'border', 'bgcolor', 'cellpadding', 'cellspacing', 'style'],
    },
    allowedSchemes: ['http', 'https', 'mailto', 'tel'],
    allowedSchemesByTag: { img: ['http', 'https', 'data'] },
    allowProtocolRelative: true,
    transformTags: {
      a: sanitizeHtml.simpleTransform('a', { target: '_blank', rel: 'noopener noreferrer' }),
    },
  });
}

// Wrap a sanitized HTML fragment in a minimal document with sensible defaults,
// so it renders cleanly inside the iframe (readable font, images that don't
// overflow, links that open in a new tab).
function wrapHtmlDoc(innerHtml: string): string {
  return [
    '<!doctype html><html><head><meta charset="utf-8"><base target="_blank"><style>',
    'html,body{margin:0;padding:0;}',
    'body{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;',
    'font-size:14px;line-height:1.5;color:#172b4d;word-wrap:break-word;overflow-wrap:anywhere;}',
    'img{max-width:100%;height:auto;}a{color:#0052cc;}table{max-width:100%;}',
    '</style></head><body>',
    innerHtml,
    '</body></html>',
  ].join('');
}

// Find the first MIME part of a given type anywhere in the payload tree.
function findPart(
  payload: gmail_v1.Schema$MessagePart | undefined,
  mime: string,
): gmail_v1.Schema$MessagePart | undefined {
  if (!payload) return undefined;
  if (payload.mimeType === mime && payload.body?.data) return payload;
  for (const part of payload.parts ?? []) {
    const found = findPart(part, mime);
    if (found) return found;
  }
  return undefined;
}

// Number of real words, ignoring URLs — used to tell a genuine message apart
// from a near-empty "view this in your browser" stub.
function wordCount(s: string): number {
  return s
    .replace(/https?:\/\/\S+/g, ' ')
    .split(/\s+/)
    .filter(Boolean).length;
}

function extractBody(payload: gmail_v1.Schema$MessagePart | undefined, snippet: string): string {
  const plainPart = findPart(payload, 'text/plain');
  const htmlPart = findPart(payload, 'text/html');
  const plain = plainPart ? clean(decode(plainPart.body?.data)) : '';
  const html = htmlPart ? clean(stripTags(decode(htmlPart.body?.data))) : '';

  // Prefer the human-readable plain-text part. But many marketing emails ship a
  // near-empty plain-text stub with the real content only in HTML, so when the
  // plain-text looks like a stub, fall back to the stripped HTML.
  if (wordCount(plain) >= 20) return plain;
  if (html) return html;
  if (plain) return plain;
  return clean(snippet);
}

function messageDate(message: gmail_v1.Schema$Message): Date {
  const headerDate = headerValue(message.payload?.headers, 'Date');
  if (headerDate) return new Date(headerDate);
  if (message.internalDate) return new Date(Number(message.internalDate));
  return new Date();
}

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

async function buildConversation(
  gmail: gmail_v1.Gmail,
  threadId: string,
  myAddress: string,
): Promise<Conversation | null> {
  const res = await gmail.users.threads.get({ userId: 'me', id: threadId, format: 'full' });
  const messages = res.data.messages ?? [];
  if (!messages.length) return null;

  const subject = headerValue(messages[0].payload?.headers, 'Subject') || '(no subject)';

  // The "contact" is the first party in the thread who isn't us.
  let contact = parseAddress(headerValue(messages[0].payload?.headers, 'From'));
  for (const m of messages) {
    const from = parseAddress(headerValue(m.payload?.headers, 'From'));
    if (from.email.toLowerCase() !== myAddress) {
      contact = from;
      break;
    }
  }

  const msgs: Message[] = messages.map((m) => {
    const from = parseAddress(headerValue(m.payload?.headers, 'From'));
    const date = messageDate(m);
    const text = extractBody(m.payload, m.snippet ?? '');
    const htmlPart = findPart(m.payload, 'text/html');
    const rawHtml = htmlPart ? decode(htmlPart.body?.data) : '';
    const html = rawHtml.trim() ? wrapHtmlDoc(sanitizeEmail(rawHtml)) : undefined;
    const isOut = from.email.toLowerCase() === myAddress;
    return isOut
      ? { type: 'out', t: text, at: clockTime(date), read: true, html }
      : { type: 'in', t: text, at: clockTime(date), html };
  });

  const last = messages[messages.length - 1];

  return {
    id: threadId,
    name: contact.name || contact.email,
    channel: 'email',
    time: relativeTime(messageDate(last)),
    ts: messageDate(last).getTime(),
    tags: [],
    assignedToMe: false,
    assigned: false,
    priority: 'Normal',
    status: 'Open',
    unread: messages.some((m) => m.labelIds?.includes('UNREAD')) ? 1 : undefined,
    preview: clean(res.data.snippet ?? subject),
    contact: { role: '', email: contact.email, phone: '', company: '', location: '' },
    msgs,
  };
}

export async function fetchConversations(maxThreads = 12): Promise<Conversation[]> {
  const gmail = gmailClient();
  const profile = await gmail.users.getProfile({ userId: 'me' });
  const myAddress = (profile.data.emailAddress ?? '').toLowerCase();

  const list = await gmail.users.threads.list({
    userId: 'me',
    maxResults: maxThreads,
    q: 'in:inbox',
  });
  const threads = list.data.threads ?? [];

  const built = await Promise.all(
    threads.map((t) => buildConversation(gmail, t.id!, myAddress)),
  );
  return built.filter((c): c is Conversation => c !== null);
}

// Read one full Gmail thread (every message, oldest→newest, inbound + our sent
// replies) for the ticket detail view. Reuses the same parsing as the live
// inbox. Returns [] if the thread can't be read (e.g. a hand-inserted ticket
// with no real Gmail thread) so the caller can keep its placeholder.
export async function fetchThreadMessages(threadId: string): Promise<Message[]> {
  const gmail = gmailClient();
  const profile = await gmail.users.getProfile({ userId: 'me' });
  const myAddress = (profile.data.emailAddress ?? '').toLowerCase();
  const conv = await buildConversation(gmail, threadId, myAddress);
  return conv?.msgs ?? [];
}

// The raw fields needed to store one inbox email as a support ticket. Distinct
// from `Conversation` (which is display-shaped): this carries the stable Gmail
// ids and the true received time the database keys on.
export interface InboxTicket {
  gmailThreadId: string;
  gmailMessageId: string;
  senderName: string;
  senderEmail: string;
  subject: string;
  bodyText: string;
  bodyHtml?: string; // sanitized + wrapped, ready for the iframe (absent if email had no HTML)
  receivedAt: string; // ISO 8601
}

// Pull recent inbox threads and turn each into a ticket-ready record, using the
// FIRST message of the thread (the customer's original request). Idempotency
// downstream is keyed on that first message's id, so re-running is safe.
export async function fetchInboxTickets(maxThreads = 20): Promise<InboxTicket[]> {
  const gmail = gmailClient();
  const list = await gmail.users.threads.list({
    userId: 'me',
    maxResults: maxThreads,
    q: 'in:inbox',
  });
  const threads = list.data.threads ?? [];

  const tickets: InboxTicket[] = [];
  for (const t of threads) {
    const res = await gmail.users.threads.get({ userId: 'me', id: t.id!, format: 'full' });
    const first = (res.data.messages ?? [])[0];
    if (!first) continue;
    const from = parseAddress(headerValue(first.payload?.headers, 'From'));
    // Sanitize + wrap the email's real HTML the same way the live Gmail view
    // does, so the ticket renders like the original email (not stripped text).
    const htmlPart = findPart(first.payload, 'text/html');
    const rawHtml = htmlPart ? decode(htmlPart.body?.data) : '';
    const bodyHtml = rawHtml.trim() ? wrapHtmlDoc(sanitizeEmail(rawHtml)) : undefined;
    tickets.push({
      gmailThreadId: t.id!,
      gmailMessageId: first.id!,
      senderName: from.name,
      senderEmail: from.email,
      subject: headerValue(first.payload?.headers, 'Subject') || '(no subject)',
      bodyText: extractBody(first.payload, first.snippet ?? ''),
      bodyHtml,
      receivedAt: messageDate(first).toISOString(),
    });
  }
  return tickets;
}

// What to send as a reply. `text` is always required (the plain-text fallback);
// `html` and any `inlineImages` are added when the agent has a signature (see
// lib/signature-render.ts). Each image travels inside the email as an inline
// attachment referenced by `cid:<cid>` (e.g. cid:logo, cid:banner), so it renders
// without external loading.
export interface OutgoingReply {
  text: string;
  html?: string;
  inlineImages?: { cid: string; base64: string; mimeType: string }[];
}

// Base64-encode for a MIME body part, wrapped at 76 chars per line (RFC 2045).
function encodeBase64Lines(input: Buffer | string): string {
  const buf = typeof input === 'string' ? Buffer.from(input, 'utf8') : input;
  return buf.toString('base64').replace(/(.{76})/g, '$1\r\n');
}

// Build the content section of the email (from the top-level Content-Type header
// through the body). Three shapes, simplest first:
//   • text only             → text/plain
//   • text + html           → multipart/alternative
//   • text + html + images  → multipart/related { alternative, inline image(s) }
function buildReplyContent(message: OutgoingReply): string {
  const textPart = encodeBase64Lines(message.text);

  if (!message.html) {
    return [
      'Content-Type: text/plain; charset="UTF-8"',
      'Content-Transfer-Encoding: base64',
      '',
      textPart,
    ].join('\r\n');
  }

  const altBoundary = `alt_${randomUUID()}`;
  const alternative = [
    `--${altBoundary}`,
    'Content-Type: text/plain; charset="UTF-8"',
    'Content-Transfer-Encoding: base64',
    '',
    textPart,
    `--${altBoundary}`,
    'Content-Type: text/html; charset="UTF-8"',
    'Content-Transfer-Encoding: base64',
    '',
    encodeBase64Lines(message.html),
    `--${altBoundary}--`,
  ].join('\r\n');

  const images = message.inlineImages ?? [];
  if (images.length === 0) {
    return [`Content-Type: multipart/alternative; boundary="${altBoundary}"`, '', alternative].join(
      '\r\n',
    );
  }

  // multipart/related: the alternative (text + html) as the first part, then one
  // inline image part per image, each addressable from the HTML via cid:<cid>.
  const relBoundary = `rel_${randomUUID()}`;
  const parts: string[] = [
    `Content-Type: multipart/related; boundary="${relBoundary}"`,
    '',
    `--${relBoundary}`,
    `Content-Type: multipart/alternative; boundary="${altBoundary}"`,
    '',
    alternative,
  ];
  for (const img of images) {
    const ext = img.mimeType.split('/')[1] || 'png';
    parts.push(
      `--${relBoundary}`,
      `Content-Type: ${img.mimeType}`,
      'Content-Transfer-Encoding: base64',
      `Content-ID: <${img.cid}>`,
      `Content-Disposition: inline; filename="${img.cid}.${ext}"`,
      '',
      encodeBase64Lines(Buffer.from(img.base64, 'base64')),
    );
  }
  parts.push(`--${relBoundary}--`);
  return parts.join('\r\n');
}

// Send a reply into an existing Gmail thread, as the connected mailbox. Threads
// it correctly (To = the customer, Re: subject, In-Reply-To/References set) so the
// customer sees a normal reply. Requires the gmail.send scope (re-run
// `npm run authorize`). Returns the sent message's Gmail id.
export async function sendReplyInThread(
  threadId: string,
  message: OutgoingReply,
): Promise<string> {
  const gmail = gmailClient();
  const profile = await gmail.users.getProfile({ userId: 'me' });
  const myAddress = (profile.data.emailAddress ?? '').toLowerCase();

  const res = await gmail.users.threads.get({ userId: 'me', id: threadId, format: 'full' });
  const messages = res.data.messages ?? [];
  if (!messages.length) throw new Error('cannot reply: thread has no messages');

  // Reply to the most recent inbound (customer) message; fall back to the first.
  const inbound =
    [...messages]
      .reverse()
      .find(
        (m) =>
          parseAddress(headerValue(m.payload?.headers, 'From')).email.toLowerCase() !== myAddress,
      ) ?? messages[0];
  const last = messages[messages.length - 1];

  const to = parseAddress(headerValue(inbound.payload?.headers, 'From')).email;
  const baseSubject = headerValue(messages[0].payload?.headers, 'Subject') || '(no subject)';
  const subject = /^re:/i.test(baseSubject) ? baseSubject : `Re: ${baseSubject}`;

  // Threading headers tie the reply to the last message in the thread.
  const lastMsgId =
    headerValue(last.payload?.headers, 'Message-ID') ||
    headerValue(last.payload?.headers, 'Message-Id');
  const references = [headerValue(last.payload?.headers, 'References'), lastMsgId]
    .filter(Boolean)
    .join(' ');

  // The envelope headers (filter only the OPTIONAL ones); the Content-Type and
  // body — which vary by whether there's HTML / a banner — are built separately.
  const envelope = [
    `To: ${to}`,
    `Subject: ${encodeHeader(subject)}`,
    lastMsgId ? `In-Reply-To: ${lastMsgId}` : '',
    references ? `References: ${references}` : '',
    'MIME-Version: 1.0',
  ]
    .filter(Boolean)
    .join('\r\n');
  const content = buildReplyContent(message);
  const raw = Buffer.from(`${envelope}\r\n${content}`, 'utf8').toString('base64url');
  const sent = await gmail.users.messages.send({ userId: 'me', requestBody: { raw, threadId } });
  return sent.data.id ?? '';
}
