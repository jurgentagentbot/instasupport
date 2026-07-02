// Mock data for the Support Inbox, ported from the design prototype.
// Frontend-only: this stands in for what the backend (Gmail ingestion +
// triage + AI drafts) will eventually provide. No network calls.

export type ChannelKey = 'email' | 'web' | 'chat' | 'sync';

export type Message =
  | { type: 'sep'; t: string }
  | { type: 'sys'; t: string }
  | { type: 'note'; who: string; at: string; html: string }
  | { type: 'in'; t: string; at: string; html?: string }
  | { type: 'out'; t: string; at: string; read?: boolean; html?: string };

export interface Tag {
  t: string;
  c: string; // dot color
}

export interface Contact {
  role: string;
  email: string;
  phone: string;
  company: string;
  location: string;
}

// Phase 4: an AI reply draft, grounded in knowledge-base pages (the citations).
export interface DraftInfo {
  id: string;
  body: string;
  model: string;
  createdAt: number; // epoch ms
  citations: { notionPageId: string; pageTitle: string; pageUrl: string }[];
}

export interface Conversation {
  id: string;
  name: string;
  channel: ChannelKey;
  time: string;
  ts?: number; // epoch ms of the latest message; used for Newest/Oldest sorting
  tags: Tag[];
  assignedToMe: boolean;
  assigned: boolean;
  priority: 'High' | 'Normal';
  status: string;
  // Real support-ticket fields, present when a Conversation is backed by a
  // database ticket (absent for the prototype mock rows). ticketStatus is the
  // raw DB status ("open" | "claimed" | "resolved"); claimedBy is the agent uid
  // that holds it, or null if unclaimed.
  ticketStatus?: string;
  claimedBy?: string | null;
  gmailThreadId?: string; // Gmail thread id, used to load the full conversation
  threadLoaded?: boolean; // client-only: the full thread has been fetched into msgs
  // Phase 4: the latest AI reply draft, if one has been generated, and when a
  // draft was last requested (drives the Copilot tab's "Drafting…" state).
  draft?: DraftInfo;
  draftRequestedAt?: number; // epoch ms
  // Two-level labelling (PRD: LABELLING_AND_CATEGORISATION)
  subcategory?: string;
  suggestionPriority?: string;
  // Bug → Linear (see PRDs/BUG_TO_LINEAR.md). A blocked ticket is "blocked on
  // dev" once linearIssueKey is set. linearRequestedAt (with no key yet) drives
  // the "Filing bug…" state; linearDoneAt is the "fix shipped — reply" flag.
  linearIssueKey?: string;
  linearIssueUrl?: string;
  linearRequestedAt?: number; // epoch ms
  linearDoneAt?: number; // epoch ms
  unread?: number;
  preview: string;
  previewNote?: boolean;
  contact: Contact;
  msgs: Message[];
}

// Bug → Linear card state, derived from the Linear fields (see
// PRDs/BUG_TO_LINEAR.md). Shared by the board card and the contact panel so the
// two always agree:
//   none    — not a dev bug (show "Report as bug" if claimed & open)
//   filing  — handed to n8n, the DEV-### link hasn't come back yet
//   failed  — filing has been pending too long (n8n likely down) → offer retry
//   linked  — has a Linear issue ("blocked on dev")
//   done    — the Linear issue reached "Done" ("fix shipped — reply")
const LINEAR_FILING_TIMEOUT_MS = 2 * 60_000;
export type LinearState = 'none' | 'filing' | 'failed' | 'linked' | 'done';
export function linearState(c: Conversation): LinearState {
  if (c.linearDoneAt) return 'done';
  if (c.linearIssueKey) return 'linked';
  if (c.linearRequestedAt) {
    return Date.now() - c.linearRequestedAt < LINEAR_FILING_TIMEOUT_MS ? 'filing' : 'failed';
  }
  return 'none';
}

// Avatar palettes, cycled by the conversation's index.
export const AV = [
  { bg: '#DCEBFA', fg: '#043172' },
  { bg: '#D0FCD2', fg: '#056255' },
  { bg: '#EBECF0', fg: '#42526E' },
  { bg: '#FAF7C8', fg: '#514500' },
  { bg: '#E7E2F7', fg: '#473C7A' },
];

export const CH: Record<ChannelKey, { icon: string; label: string }> = {
  email: { icon: 'mail', label: 'Email' },
  web: { icon: 'language', label: 'Live chat · Website' },
  chat: { icon: 'chat_bubble', label: 'Live chat' },
  sync: { icon: 'sync', label: 'AdminPulse' },
};

export const DATA: Conversation[] = [
  {
    id: 'lieve', name: 'Lieve Maes', channel: 'email', time: '34m', tags: [{ t: 'signatures', c: '#DE350B' }],
    assignedToMe: true, assigned: true, priority: 'High', status: 'Open',
    contact: {
      role: 'Accountant · Maes & Partners', email: 'lieve@maespartners.be', phone: '+32 9 234 11 80',
      company: 'Maes & Partners', location: 'Gent, Belgium',
    },
    preview: '@Signatures the Connective webhook returned a 502 around that time …', previewNote: true,
    msgs: [
      { type: 'sep', t: 'Today' },
      { type: 'in', t: 'The signature request for my client’s engagement letter wasn’t delivered. The client says they never received the email.', at: '09:12' },
      { type: 'out', t: 'Thanks for flagging this, Lieve. Could you share the contract reference and which provider you sent it through — Connective, Penneo or DocuSign?', at: '09:18', read: true },
      { type: 'in', t: 'It’s contract IC-20294, sent through Connective yesterday afternoon.', at: '09:25' },
      { type: 'sys', t: 'Assigned to Signatures by Nina Dewael' },
      { type: 'sys', t: 'Nina Dewael set the priority to High' },
      { type: 'note', who: 'Nina Dewael', at: '09:31', html: '<b>@Signatures</b> the Connective webhook returned a 502 around the send time. Re-queued the request — confirming with the integrations team before we tell the client.' },
    ],
  },
  {
    id: 'thomas', name: 'Thomas Dubois', channel: 'web', time: '1h', tags: [{ t: 'sync', c: '#4EA5D2' }],
    assignedToMe: true, assigned: true, priority: 'Normal', status: 'Open',
    contact: {
      role: 'Partner · Dubois Fiduciaire', email: 't.dubois@dubois-fid.be', phone: '+32 2 511 09 44',
      company: 'Dubois Fiduciaire', location: 'Brussels, Belgium',
    },
    preview: 'Sure — the sync ran again and your clients are up to date now.',
    msgs: [
      { type: 'sep', t: 'Today' },
      { type: 'in', t: 'My client list from AdminPulse isn’t showing the three offices I added this morning.', at: '08:40' },
      { type: 'out', t: 'Thanks Thomas. The AdminPulse sync runs hourly — I’ve triggered it manually for your account now. Could you refresh the client list in a minute?', at: '08:47', read: true },
      { type: 'in', t: 'That did it, all three are there. Thank you.', at: '08:52' },
      { type: 'out', t: 'Sure — the sync ran again and your clients are up to date now. Let me know if anything else looks off.', at: '08:54', read: true },
    ],
  },
  {
    id: 'sophie', name: 'Sophie Janssens', channel: 'web', time: '2h', tags: [{ t: 'templates', c: '#1BCE6C' }],
    assignedToMe: true, assigned: true, priority: 'Normal', status: 'Open',
    contact: {
      role: 'Office manager · Janssens & Co', email: 'sophie@janssens.co', phone: '+32 3 290 77 12',
      company: 'Janssens & Co', location: 'Antwerp, Belgium',
    },
    preview: 'I’ll send over the steps to duplicate the template before editing.',
    msgs: [
      { type: 'sep', t: 'Today' },
      { type: 'in', t: 'I can’t edit our engagement letter template — the question tree is greyed out.', at: '07:30' },
      { type: 'out', t: 'That template is published, so it’s locked for editing. The cleanest way is to create a new version from it. I’ll send over the steps to duplicate the template before editing.', at: '07:41', read: true },
    ],
  },
  {
    id: 'marc', name: 'Marc Peeters', channel: 'email', time: '3h', tags: [{ t: 'billing', c: '#FFC400' }],
    assignedToMe: false, assigned: false, priority: 'Normal', status: 'Open', unread: 2,
    contact: {
      role: 'Managing partner · Peeters Accountants', email: 'marc@peeters-acc.be', phone: '+32 11 23 56 78',
      company: 'Peeters Accountants', location: 'Hasselt, Belgium',
    },
    preview: 'We’d like to add two more seats before the next billing cycle.',
    msgs: [
      { type: 'sep', t: 'Today' },
      { type: 'in', t: 'We’d like to add two more seats before the next billing cycle. How is that prorated?', at: '06:55' },
    ],
  },
  {
    id: 'anke', name: 'Anke Willems', channel: 'chat', time: '4h', tags: [{ t: 'onboarding', c: '#5996D4' }],
    assignedToMe: false, assigned: false, priority: 'Normal', status: 'Open', unread: 1,
    contact: {
      role: 'Accountant · Willems Fiscaal', email: 'anke@willemsfiscaal.be', phone: '+32 50 33 21 09',
      company: 'Willems Fiscaal', location: 'Bruges, Belgium',
    },
    preview: 'How do I invite a colleague to review a contract before it’s sent?',
    msgs: [
      { type: 'sep', t: 'Today' },
      { type: 'in', t: 'How do I invite a colleague to review a contract before it’s sent to the client?', at: '06:10' },
    ],
  },
  {
    id: 'koen', name: 'Koen Vermeersch', channel: 'email', time: '5h', tags: [{ t: 'signatures', c: '#DE350B' }],
    assignedToMe: false, assigned: true, priority: 'Normal', status: 'Open',
    contact: {
      role: 'Accountant · VDK Office', email: 'koen@vdk-office.be', phone: '+32 56 21 44 90',
      company: 'VDK Office', location: 'Kortrijk, Belgium',
    },
    preview: 'Thanks — the signed copy is in the client’s folder now.',
    msgs: [
      { type: 'sep', t: 'Today' },
      { type: 'in', t: 'Where can I download the signed PDF once all parties have signed?', at: '05:20' },
      { type: 'out', t: 'It’s saved automatically to the contract’s documents. Thanks — the signed copy is in the client’s folder now.', at: '05:28', read: true },
    ],
  },
];
