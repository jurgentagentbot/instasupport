# Instaclause Support Hub — Product Requirements Document

**Status:** Draft
**Author:** Jurgen
**Date:** 2026-06-03
**Last revised:** 2026-06-06
**Target go-live (Phase 1):** ~2 weeks from kickoff (includes a short Phase 0 foundation up front)

> **Revision note (2026-06-06):** Re-phased the whole document around a "walk
> before you run" plan. The product is now built in five phases, each one
> shippable on its own:
>
> 1. **Phase 1 — a classic support inbox, no AI at all.** Pull every incoming
>    email into the app, store each as a ticket in the database, let the team
>    reply in-thread, sort/filter the queue, and mark tickets read and resolved.
> 2. **Phase 2 — login.** Real CS colleagues sign in with their Google
>    (@instaclause.com) accounts.
> 3. **Phase 3 — AI classification.** Each ticket is auto-sorted into *legal*,
>    *product support*, *spam*, or *other*.
> 4. **Phase 4 — AI-drafted replies + knowledge base (RAG).** The AI suggests a
>    reply grounded in a Notion knowledge base. This was the centerpiece of the
>    earlier draft; it is kept in the roadmap but deliberately deferred to last.
> 5. **Phase 5 — HubSpot contact enrichment.** When an agent opens a
>    conversation, look up the sender's email in HubSpot (the CRM that holds
>    customer & company records) and fill the right-hand Contact panel — job
>    title, company, phone, location — with their real identity. Read-only and
>    live: nothing is written back to HubSpot and nothing is stored in our
>    database. It depends only on the Phase 1 inbox, so it can ship any time
>    after Phase 1; it is numbered last only because it is lower priority than
>    the core inbox, login, and triage work.
>
> **Phase 0 added:** Before those five product phases there is now a **Phase 0 —
> Foundation**: the groundwork — database provisioning, schema deploy, deploy
> pipeline, and a thin end-to-end "walking skeleton" — that Phases 1–5 build on.
> Unlike Phases 1–5 it ships no user-facing feature on its own; it is the
> scaffolding the rest of the product stands on.
>
> **Plumbing change:** Phase 1–3 use the Gmail API directly from the Next.js app
> (the approach already wired up today). The earlier draft's n8n automation layer
> is no longer required; it can be reconsidered in Phase 4 only if it helps.
>
> Unchanged from the prior revision: database is **Firebase Data Connect** (Cloud
> SQL for PostgreSQL); the AI work (Phase 3–4) uses the **Gemini API**; embeddings
> (Phase 4) use OpenAI `text-embedding-3-small` to match the `Vector(1536)` schema.

---

## Problem Statement

Instaclause receives 20–100 support emails per week at support@instaclause.com. Today there is no dedicated tool to receive, organize, or respond to these emails — every incoming message requires manual reading and forwarding. Support staff have no shared queue, no visibility into what has been answered, and no way to tell what is still waiting. The risk of missed or delayed replies grows as the company scales. Legal questions mixed in with product questions also create liability exposure if they go to the wrong person — a problem we solve once classification arrives in Phase 3.

The fastest way to remove the biggest pain is not AI — it is simply **a shared inbox that captures every email, shows the team one queue, and lets them reply from one place.** That is Phase 1. Everything smarter is built on top of it.

---

## Goals

Goals are listed in the order we deliver them.

1. **Zero missed emails (Phase 1)** — every inbound email is captured and appears in the app as a ticket within 60 seconds of arrival. Production mailbox is support@instaclause.com; during the build we ingest from the **development@instaclause.com** test mailbox.
2. **One shared queue (Phase 1)** — the whole team works from a single ticket list, can see each ticket's status, and can sort/filter so nothing falls through the cracks.
3. **Reply without leaving the tool (Phase 1)** — an agent can reply to the customer in the original email thread, directly from the app.
4. **Secure team access (Phase 2)** — only Instaclause employees can use the tool, via Google sign-in restricted to @instaclause.com.
5. **Accurate auto-triage (Phase 3)** — ≥90% of emails are correctly classified into *legal*, *product support*, *spam*, or *other* without human intervention.
6. **Faster first response + foundation for self-improvement (Phase 4)** — AI-drafted replies (grounded in a knowledge base) cut time-to-send, and the architecture supports a feedback loop that improves quality over time.
7. **Richer context on every ticket (Phase 5)** — opening a ticket auto-fills the Contact panel from HubSpot (CRM) using the sender's email, so agents see who they're talking to — name, role, company, phone, location — without leaving the tool.

---

## Non-Goals

The following are explicitly out of scope. The first two apply to the whole product; the rest are out of scope for the early phases.

- **Inbound channels beyond email** — chat widgets, WhatsApp, phone, or Intercom are not in scope. Email only.
- **External customer portal** — customers do not get login access to this tool. It is internal only.
- **No AI in Phase 1** — Phase 1 is a deliberately "dumb" classic inbox. No classification, no drafting, no knowledge base. Those come in Phase 3 and 4.
- **No login in Phase 1** — Phase 1 runs as an internal, single-shared-inbox tool (used locally / behind the company network) until login lands in Phase 2.
- **Automated sending without human approval** — at every phase, a human must click send. The AI may *draft* (Phase 4) but never sends on its own.
- **Custom LLM training / fine-tuning** — the Phase 4 self-improvement loop uses RAG and structured feedback, not model fine-tuning.
- **Writing back to the CRM** — the HubSpot integration (Phase 5) is read-only. We never create or edit HubSpot records, and we don't copy HubSpot data into our database — it's a live lookup each time.
- **Analytics dashboards** — basic ticket counts are fine; full BI / reporting tooling is out of scope.

---

## User Personas

### 1. Support Agent
An Instaclause employee who handles incoming support tickets — reads them, replies, and marks them resolved. The primary user of Phase 1.

### 2. Legal Reviewer
An Instaclause employee (legal team or designated person) who handles legal questions. Becomes a distinct role in Phase 3, when tickets are auto-sorted and a legal view appears. In Phase 1–2 they are just another agent working the shared queue.

### 3. Support Admin
An Instaclause admin (likely Jurgen or a team lead) who manages access (Phase 2), and later tunes classification and maintains the knowledge base (Phase 3–4).

---

## User Stories

### Phase 1 — Support Agent (no login yet)

- As an agent, I want every incoming support email to show up as a ticket automatically, so I never have to watch a mailbox.
- As an agent, I want to see all tickets in one shared list with their status, so the team isn't duplicating work or missing anything.
- As an agent, I want to sort and filter the list (newest first, only open, only unread), so I can focus on what needs attention.
- As an agent, I want to open a ticket, read the full email thread, and reply to the customer in that same thread — without leaving the tool.
- As an agent, I want to mark a ticket as read (so the team knows it's been looked at) and as resolved (so it leaves the open queue).

### Phase 2 — Login

- As an admin, I want everyone to sign in with their Google @instaclause.com account, so there are no separate passwords and outsiders can't get in.
- As an agent, I want my name attached to the replies I send and the tickets I'm working on, so the team can see who did what.

### Phase 3 — Classification

- As an agent, I want tickets automatically sorted into legal / product support / spam / other, so I can focus on the ones meant for me.
- As a legal reviewer, I want a view showing only legal-classified tickets, so I'm not distracted by product noise.
- As any agent, I want to manually re-classify a ticket when the AI gets it wrong.
- As an admin, I want to see the AI's confidence score, so I can spot when it's unsure.

### Phase 4 — AI drafts + knowledge base

- As an agent, I want a suggested reply pre-filled when I open a ticket, so I can approve, edit, or discard it instead of writing from scratch.
- As an agent, I want to see which knowledge base sources the draft used, so I can trust it's grounded in correct information.
- As an admin, I want to maintain the knowledge base in Notion, so there's no separate upload tool to learn.

### Phase 5 — HubSpot contact enrichment

- As an agent, when I open a ticket, I want the Contact panel to show the sender's real name, job title, company, phone, and location pulled from HubSpot, so I know who I'm talking to without switching tools.
- As an agent, when the sender isn't in HubSpot, I want a clear "Not in HubSpot" note (with their email still shown), so blank rows don't confuse me.

---

## Requirements

The requirement blocks are grouped by phase. **Phase 0 (foundation) plus Phase 1 are the must-haves for the first ship** — Phase 0 stands up the architecture, Phase 1 is the first usable product built on top of it.

### Phase 0 (P0) — Foundation / Architecture

> No user-facing features, and (by design) no user stories or personas — this phase
> builds the rails everything else runs on. It turns today's read-only,
> nothing-stored app into a deployed app backed by a real database. "Done" means
> the skeleton is standing: deployed, connected, and provably end-to-end — even
> with no real tickets in it yet.

#### Firebase project & environment
- Create/confirm the Firebase project and choose the Cloud SQL region (EU —
  europe-west1/3 — pending Open Question #4 on data residency).
- Pin the runtime (Node 22 / `.nvmrc`) and define the required environment
  variables and the secrets layout (`.secrets/` holds the OAuth client config +
  mailbox token; never committed).
- **Acceptance:** a teammate can clone the repo and, following the README, get the
  app running locally against the emulator.

#### Database provisioning & schema deploy
- Stand up Firebase Data Connect (Cloud SQL for PostgreSQL) and run the local
  PGlite emulator for development.
- Deploy the Phase 1 schema (`Ticket`, `TicketReply`) so the tables physically
  exist (`firebase deploy --only dataconnect`).
- **Acceptance:** the Phase 1 tables exist in both the emulator and the deployed
  database.

#### Data access layer (queries / mutations + SDK)
- Define the core predefined GraphQL operations Phase 1 will use — list tickets,
  get ticket + replies, create/append ticket, mark read, mark resolved, save
  reply — and (re)generate the type-safe SDK in `src/dataconnect-generated/`.
- Switch the inbox screen from reading Gmail live to reading tickets from Data
  Connect (the shift flagged in the Phase 1 note below).
- **Acceptance:** the inbox renders from the database, not from a live Gmail read.

#### Deploy pipeline (CI/CD)
- Configure Firebase App Hosting (Cloud Run) to build and deploy the app on push,
  and to deploy Data Connect schema changes.
- **Acceptance:** a push to the main branch produces a live, updated deployment.

#### End-to-end "walking skeleton"
- Prove every layer is connected with one thin slice: a single test ticket written
  to the database (by hand or a seed script) appears in the deployed UI. No
  ingestion and no reply-sending yet — just the rails.
- **Acceptance:** a test ticket in the database is visible in the deployed app,
  exercising browser → API → Data Connect end to end.

### Phase 1 (P0) — Classic Support Inbox, No AI

#### Email Ingestion → Tickets
- Connect to the mailbox via the Gmail API (Google Workspace OAuth). Build/test against **development@instaclause.com**; switch to **support@instaclause.com** for production.
- A scheduled job polls Gmail roughly every 60 seconds for new messages. (The Gmail API has no true inbound webhook. Polling is the simplest reliable approach; if we later need lower latency, a Gmail `users.watch()` → Pub/Sub push can replace the poll — not needed for Phase 1.)
- For each new email, parse: sender name + address, subject, body (plain text + HTML), Gmail thread ID, Gmail message ID, received time.
- Each new email thread creates one **Ticket** record in the database. A later message on an existing thread is appended to that ticket rather than creating a duplicate.
- **Acceptance:** a test email sent to the mailbox appears as a new ticket in the app within 60 seconds.

> **Note — this is a real shift from how the app works today.** Right now the app
> reads Gmail live every time you open the page (nothing is stored). Phase 1
> changes that: a background job copies new email *into the database as tickets*,
> and the screen reads from the database. That's what makes status, read/unread,
> resolved, and sorting possible — they're properties we store on the ticket, not
> things Gmail can tell us.

#### Shared Ticket Queue UI
- A single web screen showing all tickets in one shared list.
- Each row shows: sender, subject, received time, status (open / resolved), and a read/unread indicator.
- Opening a ticket shows the full email thread (all messages, oldest → newest) and a reply box.
- **Acceptance:** all incoming tickets are visible in the list; opening one shows its full thread.

#### Sorting & Filtering
- Sort the list by received time (newest first by default; oldest first available).
- Filter by status (open / resolved / all) and by read state (unread only / all).
- **Acceptance:** changing a sort or filter immediately reorders/narrows the visible list and matches the underlying data.

#### Read / Unread
- A ticket is **unread** when created. Opening it marks it **read**.
- An agent can manually toggle a ticket back to unread.
- **Acceptance:** opening an unread ticket flips it to read and the indicator updates; toggling unread restores it.

#### Reply to Sender (in-thread)
- From a ticket, an agent types a reply and sends it. The reply posts back into the original Gmail thread via the Gmail API (preserving the thread ID).
- The customer receives it as a normal reply from the support mailbox.
- The sent reply is stored on the ticket (so the app shows what was sent) and the thread view updates to include it.
- **Acceptance:** a sent reply lands in the customer's inbox and the Gmail sent folder within 30 seconds, and shows up in the ticket's thread.

#### Mark Resolved
- An agent can mark a ticket **resolved**, which moves it out of the open queue (still findable via the "resolved" / "all" filter).
- An agent can re-open a resolved ticket.
- **Acceptance:** resolving a ticket removes it from the default open view; it reappears under the resolved filter.

---

### Phase 2 (P0 for Phase 2) — Team Login

#### Authentication
- Users sign in with Firebase Auth + Google OAuth (Google Workspace SSO).
- Only @instaclause.com accounts may access the app — enforced via Firebase Auth domain restriction or a custom claim.
- Sessions and token refresh handled by the Firebase Auth SDK.
- **Acceptance:** a non-@instaclause.com Google account cannot access the app; an @instaclause.com account can.

#### Attribution & Claiming (enabled by login)
- Replies record **who** sent them (the signed-in user).
- An agent can **claim** a ticket so colleagues know it's being handled; claiming is shown in the list and prevents two people from replying at once.
- **Acceptance:** two signed-in agents see the same shared state; a claimed ticket shows who claimed it, and the app prevents double-sending.

---

### Phase 3 (P0 for Phase 3) — AI Classification

- When a ticket is created, call the Gemini API to classify the email as exactly one of:
  - `product_support` — questions about the Instaclause software, features, bugs, billing, account access, onboarding.
  - `legal` — questions about contracts, liability, GDPR/privacy, terms of service, legal disputes, regulatory compliance.
  - `spam` — marketing, out-of-office bounces, irrelevant blasts.
  - `other` — anything that doesn't fit the above.
- Store the classification label and a confidence score (0–1) on the ticket.
- Add a category filter / view to the queue (e.g. a "Legal" view) driven by the label.
- Agents can manually re-classify; the manual label wins over the AI's.
- **Acceptance:** ≥90% classification accuracy on a test set of 50 representative historic emails. *(Test set still needs sourcing — see Open Questions.)*

---

### Phase 4 (P1) — AI-Drafted Replies + Knowledge Base (RAG)

> Deferred from the original Phase 1 scope. Kept here so the long-term vision and
> data model stay coherent. Built only after Phases 1–3 are live.

#### AI Draft Generation (RAG)
- After classification (for `product_support` or `legal` tickets), generate a suggested reply:
  1. Embed the ticket content (OpenAI `text-embedding-3-small`).
  2. Retrieve the top-k most relevant chunks from the knowledge base vector store.
  3. Pass the retrieved context + ticket to the Gemini API to draft a reply.
- Store the draft on the ticket and show the source Notion page titles + links it cited.
- The agent edits/approves before anything is sent (human-in-the-loop is permanent).
- **Acceptance:** every non-spam ticket has a non-empty draft when an agent opens it.

#### Knowledge Base Management
- The knowledge base lives in a dedicated Notion database (FAQs, feature guides, policies, legal reference).
- Admins add/edit/archive entries directly in Notion — no upload UI in the app.
- A sync job pulls Notion pages, chunks + embeds them, and upserts into the `KbChunk` vector table on a ~15-minute schedule (and on Notion page updates). Each chunk keeps its source Notion page ID + URL for citations.
- **Acceptance:** adding/editing a Notion KB page causes drafts to reference it within ~15 minutes.

#### Feedback Loop & Self-Learning (later within Phase 4)
- Record whether the agent sent the AI draft as-is, edited it, or discarded it.
- Store the final sent reply alongside the original ticket as a labeled example.
- Admin view to review "good answers" and flag them for the KB; periodically re-index approved answers.
- Surface KB gaps ("8 tickets about X where the draft was discarded — consider a doc on X") and one-click "add to KB".

---

### Phase 5 (P1) — HubSpot Contact Enrichment

> Detailed build plan: [PRDs/HUBSPOT_CONTACT_ENRICHMENT.md](HUBSPOT_CONTACT_ENRICHMENT.md).
>
> **Dependency note:** Phase 5 needs only the Phase 1 inbox (real sender emails)
> and the Contact panel that already exists in the UI. It does **not** depend on
> login, classification, or AI drafts — it is numbered last only because it is a
> lower priority than the core inbox and triage work, and can be slotted in any
> time after Phase 1.

#### Contact lookup by sender email
- When an agent opens a conversation, take the sender's email and look it up in HubSpot via a **server-side** call, so the HubSpot secret never reaches the browser.
- The lookup runs **on-demand** (only when a conversation is opened), not across the whole inbox — that keeps us well under HubSpot's rate limits.
- Search HubSpot contacts by email; if a match is found, fetch the associated company; map the result into the existing Contact panel shape (no type or schema changes).
- **Stateless and read-only:** nothing is written back to HubSpot and nothing is saved in our database — it's a fresh lookup each time. A short-lived in-memory cache keyed by email avoids re-fetching when an agent flips between conversations in the same session.
- **Graceful degradation:** if the token is missing or HubSpot errors, the panel simply shows the Gmail data — the feature degrades quietly and never crashes the app.
- The panel shows three states: **Looking up** ("Looking up in HubSpot…"), **Found** (rows fill in), **Not in HubSpot** (muted note; email still shown).
- **Acceptance:** opening a conversation whose sender exists in HubSpot fills the Contact panel with their company / phone / role / location; a sender not in HubSpot shows "Not in HubSpot".

#### Field mapping (HubSpot → Contact panel)

| Panel row | Filled from HubSpot |
|-----------|---------------------|
| role | contact `jobtitle` + " · " + company `name` (e.g. "Accountant · Maes & Partners") |
| email | kept from Gmail (always present) |
| phone | contact `phone` (fall back to company `phone`) |
| company | company `name` (fall back to contact `company` property) |
| location | `city` + ", " + `country` |

Any field HubSpot doesn't have stays blank — no breakage.

---

### Cross-phase Nice-to-Haves (P2)

- **Spam auto-archiving** — `spam` tickets with confidence > 0.95 auto-archive (Phase 3+).
- **SLA indicators** — red/amber badge when a ticket is open > 2 hours without reply.
- **Internal notes** — agents leave private notes on a ticket (Phase 2+, needs login for attribution).
- **Full-text search** across all tickets.
- **Re-open on customer reply** — if a customer replies to a resolved ticket, re-open it and append to the thread.
- **Queue notification emails** — e.g. notify legal@ when a legal ticket arrives (Phase 3+).

---

## Recommended Tech Stack

The "Phase in" column shows when each layer first becomes necessary — you do not need all of it on day one.

| Layer | Recommendation | Phase in | Rationale |
|---|---|---|---|
| Frontend | Next.js 14 (App Router) + React 18 + TypeScript | 0 | Already scaffolded; fast to build on |
| Email in/out | Gmail API via `googleapis` (direct from the Next.js app) | 1 | Already wired up (`lib/gmail.ts`); no extra service to run |
| Scheduled ingestion | Cron / scheduled function that polls Gmail ~every 60s | 1 | Simplest reliable "new mail → ticket" mechanism |
| Database | [Firebase Data Connect](https://firebase.google.com/docs/data-connect) (Cloud SQL for PostgreSQL) | 0 | Relational schema, GraphQL API, type-safe auto-generated SDKs |
| Hosting | Firebase App Hosting (Cloud Run) | 0 | Runs the Next.js app; deploy on push |
| Auth | Firebase Auth + Google OAuth | 2 | Native Google integration; @instaclause.com domain restriction |
| AI classification | Gemini API (`gemini-2.0-flash`) | 3 | Fast, cheap, strong instruction-following for triage |
| AI drafting | Gemini API (`gemini-2.5-pro`) | 4 | Long-context, higher quality for written replies |
| Embeddings | OpenAI `text-embedding-3-small` | 4 | Matches the `Vector(1536)` schema |
| Vector store | Firebase Data Connect (pgvector) | 4 | Vector search on the same Postgres instance — no separate service |
| Knowledge base | Notion | 4 | Team manages the KB in a familiar tool |
| Workflow orchestration (optional) | n8n | 4 (if needed) | Only if the Phase 4 sync/draft pipelines get complex enough to warrant it |
| CRM enrichment | HubSpot CRM API (Private App token, plain `fetch`) | 5 | Read-only contact + company lookup by sender email; no new dependency |

> **Setup:** Use the [Data Connect quickstart](https://firebase.google.com/docs/data-connect). A local PGlite emulator runs for development; deploy with `firebase deploy --only dataconnect`.
>
> **Operations note:** Data Connect queries and mutations are predefined GraphQL operations deployed server-side (not issued ad hoc from the client). Every data access pattern — list tickets, mark read, mark resolved, save reply, and later claim/classify/vector-search — is defined in `dataconnect/` and type-safe SDKs are generated from it.

### Why Data Connect (SQL), not Firestore

We use a **relational/SQL** database (Data Connect, backed by PostgreSQL) rather than Firestore (a document database). Reasons that hold from Phase 1 onward:

- **The data is inherently relational.** A ticket has replies (and later a draft, a classification, citations). The queue filters by *status + read-state* (and later *category*), and the detail screen joins *ticket + replies* (and later *latest draft + citations*). That "combine linked records and filter them" work is exactly what SQL is built for. In Firestore you'd hand-assemble those joins in code and pre-build an index per filter combination.
- **Direct SQL access is itself a feature.** Ad-hoc reporting ("how many tickets resolved last week?"), debugging, and exports are trivial in SQL and impossible in Firestore.
- **The Phase 4 AI search (RAG) leans on it.** Vector search over knowledge-base snippets uses Postgres's mature `pgvector`, built into the same database. For a search-driven feature, the proven path matters.
- **It's already built around this.** The schema, queries, mutations, and claim-safety logic are written for SQL. SQL would be the recommendation even on a blank slate; the existing work just makes it the obvious choice.

---

## How It Works (Architecture)

### Phase 0 — the foundation (walking skeleton)

Phase 0 lays the rails; no real mail flows yet. The point is that every box below
exists, is deployed, and is wired to its neighbour — so Phases 1+ only have to fill
them in.

```
   git push              Firebase App Hosting              Browser
   ────────              (Cloud Run)                       ───────
      │                  ┌──────────────────┐
      └──build+deploy──► │  Next.js app     │ ◄───opens────┐
                         │  (deployed)      │              │
                         └────────┬─────────┘              │
                                  │ GraphQL (type-safe SDK)│
                                  ▼                        │
                         ┌────────────────────────┐       │
                         │ Firebase Data Connect   │ ──────┘
                         │ (Postgres): Ticket,     │  renders one
                         │ TicketReply             │  test ticket
                         │ [schema deployed, empty]│  end-to-end
                         └────────────────────────┘

   Local dev mirrors this against the PGlite emulator instead of Cloud SQL.
```

### Phase 1 — the classic inbox

```
   Gmail mailbox                  Next.js app                         Browser
   (development@)                 ───────────                         ───────

        │  poll ~every 60s
        ▼
  ┌───────────────┐   reads new   ┌────────────────────┐
  │  lib/gmail.ts │ ────mail────► │ /api/ingest (cron)  │
  └───────────────┘               └─────────┬──────────┘
        ▲                                    │ create / append ticket
        │                                    ▼
        │                         ┌────────────────────────┐  GraphQL   ┌──────────────┐
        │                         │ Firebase Data Connect   │ ◄───────►  │  inbox UI    │
        │                         │ (Postgres): Ticket,     │  read +    │  app/page.tsx│
        │                         │ TicketReply             │  update    │  + components│
        │                         └────────────────────────┘            └──────┬───────┘
        │                                    ▲                                  │
        │  send reply in-thread              │ save reply                       │ click "Send",
        └──────────────────────────┐        │                                  │ "Resolve",
                                    │        │                                  │ "Mark read"
                              ┌─────┴────────┴──────┐                           │
                              │ /api/reply (Gmail   │ ◄─────────────────────────┘
                              │ send + save reply)  │
                              └─────────────────────┘
```

Two simple flows:
- **Inbound:** a scheduled job reads new Gmail messages and writes/updates tickets in the database. The UI reads tickets from the database.
- **Outbound:** the agent's actions (send, resolve, mark read) update the database; sending also posts the reply back into the Gmail thread.

### Phase 2 adds login

```
   Browser ──► Firebase Auth (Google, @instaclause.com only) ──► app
                       │
                       └─ user identity attached to claims & sent replies
```

### Phase 3 adds classification

```
   new ticket created ──► Gemini (gemini-2.0-flash) ──► label + confidence
                                                         stored on the ticket
                                                         → drives category views
```

### Phase 4 adds AI drafts + knowledge base

```
   Notion KB ──sync──► chunk + embed ──► KbChunk (pgvector)
                                              ▲
   new ticket ──► embed ──► vector search ────┘──► Gemini (2.5-pro) ──► draft + citations
```

### Phase 5 adds HubSpot contact enrichment

```
   open a conversation ──► GET /api/contact?email=… ──► lib/hubspot.ts ──► HubSpot CRM
                                                        (server-only)      1) search contact
                                                                           2) get its company
   Contact panel  ◄── { contact } or null ◄───────────────────────────────────────┘
   (fills the rows, or shows "Not in HubSpot")
```

Live, read-only lookup keyed by the sender's email — nothing is stored.

---

## Data Model (Firebase Data Connect — PostgreSQL Schema)

Data Connect uses a GraphQL schema that auto-generates the underlying Postgres tables. Fields are annotated with the phase that introduces them, so Phase 1 ships with a small schema and later phases add columns/tables. (The Phase 1 tables — `Ticket`, `TicketReply` — are physically created and deployed during **Phase 0**; see the Foundation requirements.)

```graphql
# Tickets
type Ticket @table {
  id: UUID! @default(expr: "uuidV4()")
  gmailThreadId: String!
  gmailMessageId: String!          # message id of the first email in the thread
  senderEmail: String!
  senderName: String
  subject: String!
  bodyText: String!
  bodyHtml: String
  receivedAt: Timestamp!
  status: String!                  # Phase 1: open | resolved   (Phase 3 adds: archived)
  isRead: Boolean! @default(expr: "false")   # Phase 1: read/unread
  createdAt: Timestamp! @default(expr: "request.time")

  # Phase 2 (login)
  claimedBy: String                # Firebase Auth uid, nullable

  # Phase 3 (classification)
  classification: String           # product_support | legal | spam | other
  classificationConfidence: Float
}

# Replies the team sends back to the customer
type TicketReply @table {
  id: UUID! @default(expr: "uuidV4()")
  ticket: Ticket!
  body: String!
  sentAt: Timestamp!
  gmailMessageId: String!

  # Phase 2 (login)
  sentBy: String                   # Firebase Auth uid, nullable until login exists

  # Phase 4 (feedback signals)
  draftUsed: Boolean
  draftEdited: Boolean
}

# ── Phase 4 tables ───────────────────────────────────────────────

# AI-generated draft replies
type TicketDraft @table {
  id: UUID! @default(expr: "uuidV4()")
  ticket: Ticket!
  draftBody: String!
  sourceNotionPages: String        # JSON array: [{ page_id, title, url }]
  modelUsed: String!
  generatedAt: Timestamp!
}

# Knowledge-base chunks synced from Notion — stored with pgvector embeddings
type KbChunk @table {
  id: UUID! @default(expr: "uuidV4()")
  notionPageId: String!
  notionPageTitle: String!
  notionPageUrl: String!
  content: String!
  embedding: Vector(1536)          # OpenAI text-embedding-3-small dimensions
  syncedAt: Timestamp!
}
```

> Phase 4 vector search on `KbChunk.embedding` uses Data Connect's native pgvector support, defined as a predefined GraphQL operation. Not needed before Phase 4.

> **Phase 5 (HubSpot enrichment) adds no schema.** Contact details are looked up
> live from HubSpot when a conversation is opened and rendered straight into the
> Contact panel — nothing is stored, so there are no new tables or columns.

---

## Success Metrics

### Phase 0 (the foundation stands up)
- The app deploys green from a push, and the database has the Phase 1 schema.
- A test ticket written to the database renders in the deployed UI (end-to-end skeleton verified).

### Phase 1 (the inbox works)
- % of inbound emails captured as tickets within 60s (target: 100%).
- Median time from email received to first reply (target: down from "hours" to well under an hour).
- Zero double-sends / lost tickets reported by the team in the first two weeks.

### Phase 2 (login)
- 100% of access is authenticated @instaclause.com; no anonymous access remains.

### Phase 3 (classification)
- % of emails correctly triaged without manual re-classification (target: ≥90%).

### Phase 4 (AI drafts)
- % of AI drafts sent as-is or with minor edits (target: ≥50% within 4 weeks).
- AI draft acceptance rate trend over time (should rise as the KB grows).
- CSAT on support interactions (baseline established after launch).

### Phase 5 (HubSpot enrichment)
- % of opened conversations where the sender is matched in HubSpot and the Contact panel is enriched.
- Contact-panel fill time after opening a conversation (target: under ~1s).
- Zero app errors caused by HubSpot lookups (graceful degradation holds when the sender is unknown or the token/API is unavailable).

---

## Open Questions

| # | Question | Owner | Needed by |
|---|---|---|---|
| 1 | Does the Gmail API integration need IT / Google Workspace admin approval, or can Jurgen self-authorize the mailbox connection? | Google Workspace admin | Phase 1, day 1 |
| 2 | Should replies be sent from the shared support@instaclause.com address, or from the individual agent's address? | Jurgen | Phase 1 |
| 3 | What happens to emails received outside business hours — just left for next-day triage in the queue, or some notification? | Jurgen | Phase 1 |
| 4 | Any data residency requirements? Data Connect runs on Cloud SQL for PostgreSQL — EU regions available (europe-west1/3). Confirm if required. | Jurgen / Legal | Phase 0 (DB setup) |
| 5 | Who are the designated legal reviewers? Which @instaclause.com accounts should see the legal view? | Jurgen / Legal team | Phase 3 |
| 6 | Which 50 historic emails form the labeled test set for the ≥90% classification accuracy target? | Jurgen / Content | Phase 3 |
| 7 | What KB documents exist (FAQs, help articles, policy docs), and which Notion workspace/database should serve as the Support KB? | Jurgen / Content | Phase 4 |
| 8 | Who is the HubSpot admin to mint the Private App token (read scopes: `crm.objects.contacts.read`, `crm.objects.companies.read`), stored as `HUBSPOT_TOKEN` in `.env.local`? | Jurgen / HubSpot admin | Phase 5, day 1 |

---

## Timeline

### Phase 0 — Foundation (target: ~2–3 days, before Phase 1 feature work)

| Day | Milestone |
|---|---|
| 1 | Confirm Firebase project + Cloud SQL region; pin Node 22; secrets/env layout in place |
| 1–2 | Provision Data Connect; local PGlite emulator running; deploy the Phase 1 schema (Ticket, TicketReply) |
| 2 | Define core queries/mutations + regenerate the SDK; point the inbox at Data Connect instead of live Gmail |
| 3 | Deploy pipeline live (push → deploy); walking skeleton verified — a test ticket round-trips database → UI in the deployed app |

### Phase 1 — Classic inbox (target: ~2 weeks of feature work, after Phase 0)

| Day | Milestone |
|---|---|
| 1–2 | Confirm mailbox access; verify the Phase 0 foundation is in place (schema deployed, emulator + deploy pipeline running) before feature work |
| 3–5 | Ingestion: scheduled Gmail poll → parse → create/append tickets in Data Connect. Acceptance: test email becomes a ticket within 60s |
| 6–8 | Queue UI: shared list (sender, subject, time, status, read/unread); ticket detail with full thread |
| 9–10 | Sorting + filtering (by time, status, read); mark read/unread; mark resolved + re-open |
| 11–12 | Reply in-thread via Gmail API; save sent reply on the ticket; thread updates |
| 13 | End-to-end testing on the development@ mailbox |
| 14 | Internal soft launch (no login yet — used internally) |

### Phase 2 — Team login (target: ~3–5 days post Phase 1)
- Firebase Auth + Google OAuth, @instaclause.com restriction.
- Attribution on replies; claim-a-ticket to prevent double-handling.
- Onboard all Instaclause employees via Google SSO.

### Phase 3 — AI classification (target: ~1 week)
- Gemini classification (`gemini-2.0-flash`) on ticket creation → label + confidence.
- Category views/filters (incl. Legal); manual re-classification.
- Validate ≥90% accuracy on the historic test set.

### Phase 4 — AI drafts + knowledge base (target: 2–4 weeks)
- Notion KB created; sync → chunk → embed → `KbChunk` (pgvector).
- RAG draft generation (`gemini-2.5-pro`) with citations shown in the ticket.
- Feedback signals (used/edited/discarded); admin review of good answers; KB gap surfacing.

### Phase 5 — HubSpot contact enrichment (target: ~2–3 days)
- Mint HubSpot Private App token (read scopes: contacts + companies); store as `HUBSPOT_TOKEN`.
- `lib/hubspot.ts`: `lookupContactByEmail(email)` — search contact, fetch company, map to the Contact shape.
- `app/api/contact/route.ts`: `GET ?email=` server route (returns `{ contact }` or `{ contact: null }`).
- Wire the Contact panel: fetch on open, three states (looking up / found / not in HubSpot), overlay HubSpot fields on the Gmail contact.
- Full build plan: [PRDs/HUBSPOT_CONTACT_ENRICHMENT.md](HUBSPOT_CONTACT_ENRICHMENT.md).

---

## Appendix: Classification Prompt Sketch (Phase 3)

> Model: `gemini-2.0-flash`. Returns structured JSON; validate `label` against the
> allowed enum and clamp `confidence` to [0, 1] before writing to the ticket.

```
You are a support email triage system for Instaclause, a contract lifecycle management platform.

Classify the following inbound email as exactly one of:
- product_support: questions about using the Instaclause software, features, bugs, billing, account access, onboarding
- legal: questions about contracts, legal liability, GDPR/privacy, terms of service, legal disputes, regulatory compliance
- spam: marketing, out-of-office replies, irrelevant mass mail
- other: anything that does not fit the categories above

Respond with JSON: { "label": "<label>", "confidence": <0.0–1.0>, "reasoning": "<one sentence>" }

Email:
Subject: {{subject}}
Body: {{body}}
```
