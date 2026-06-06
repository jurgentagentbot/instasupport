# Instaclause Support Hub — Product Requirements Document

**Status:** Draft
**Author:** Jurgen
**Date:** 2026-06-03
**Last revised:** 2026-06-05
**Target go-live (Phase 1):** ~2 weeks from kickoff

> **Revision note (2026-06-05):** Resolved three internal inconsistencies present in the original draft so the document is now self-consistent end to end:
> 1. **Database — standardized on Firebase Data Connect** (Cloud SQL for PostgreSQL + pgvector). All earlier "Firestore" references were leftovers from an earlier draft and have been corrected; the data model, vector store, and all four workflows now consistently target Data Connect via GraphQL operations.
> 2. **LLM — standardized on the Gemini API** (`gemini-2.0-flash` for triage, `gemini-2.5-pro` for drafting). Stray "Claude" references in the n8n node list and timeline have been updated to Gemini. (Embeddings remain OpenAI `text-embedding-3-small` — a separate, deliberate choice that matches the `Vector(1536)` schema.)
> 3. **Naming — corrected "Firebase SQL Connect" → "Firebase Data Connect"** globally (the former is not a real product name).
>
> A couple of minor technical-accuracy nits were also tightened (Gmail ingestion mechanism); see inline. Open Question #3 (sourcing a labeled test set for the ≥90% accuracy target) remains unresolved and is called out below.

---

## Problem Statement

Instaclause receives 20–100 support emails per week at support@instaclause.com. Today there is no dedicated tool to receive, classify, or route these emails — every incoming message requires manual reading and forwarding. Support staff have no shared queue, no visibility into what has been answered, and no way to leverage existing knowledge to speed up responses. The risk of missed or delayed replies grows as the company scales, and legal questions mixed in with product questions create liability exposure if they go to the wrong person.

---

## Goals

1. **Zero missed emails** — every inbound email is captured and appears in the shared support app as a conversation within 60 seconds of arrival. The production mailbox is support@instaclause.com; during Phase 1 build and testing we ingest from the **development@instaclause.com** test mailbox.
2. **Accurate triage** — ≥90% of emails are correctly classified as "legal" or "product support" without human intervention.
3. **Faster first response** — AI-drafted replies reduce average time-to-send from hours to minutes; target median first-response time under 30 minutes during business hours.
4. **Human control at every send** — no email is sent to a customer without explicit approval from a logged-in Instaclause employee.
5. **Foundation for self-improvement** — architecture supports a feedback loop so accepted/edited answers improve AI quality over time (Phase 2–3).

---

## Non-Goals

**Phase 1 scope only. The following are explicitly out of scope for the initial build:**

- **Inbound channels beyond email** — chat widgets, WhatsApp, phone, or Intercom are not in scope. Email only.
- **External customer portal** — customers do not get login access to this tool. It is internal only.
- **Automated sending without human approval** — the AI may draft replies, but a human must always click send or approve in Phase 1.
- **Custom LLM training / fine-tuning** — the self-learning loop in Phase 2–3 uses RAG and structured feedback, not model fine-tuning.
- **Analytics dashboards** — basic ticket counts are fine, but full BI / reporting tooling is out of scope for Phase 1.

---

## User Personas

### 1. Support Agent
An Instaclause employee assigned to handle product support tickets. Reviews AI-drafted replies, adjusts them, and sends responses to customers.

### 2. Legal Reviewer
An Instaclause employee (legal team or designated person) who handles tickets classified as legal questions. Reviews and responds to legal-triage queue.

### 3. Support Admin
An Instaclause admin (likely Jurgen or a team lead) who configures the tool — manages the knowledge base, monitors queue health, and adjusts AI settings.

---

## User Stories

### Support Agent

- As a support agent, I want to see all open tickets in a shared queue so I can pick up and respond without duplicating effort with a colleague.
- As a support agent, I want to see the AI's suggested reply pre-filled when I open a ticket so I can approve, edit, or discard it without writing from scratch.
- As a support agent, I want to see which knowledge base sources the AI used so I can verify the answer is grounded in correct information.
- As a support agent, I want to claim a ticket so my colleague knows it's being handled.
- As a support agent, I want to send a reply directly from the tool, with it delivered as an email reply in the same thread.

### Legal Reviewer

- As a legal reviewer, I want a separate queue showing only legal-classified tickets so I'm not distracted by product support noise.
- As a legal reviewer, I want to manually re-classify a ticket as product support (and vice versa) when the AI gets it wrong.

### Support Admin

- As an admin, I want to add and edit knowledge base entries directly in Notion so I can maintain the KB without any technical overhead.
- As an admin, I want to see classification confidence scores so I can identify when the AI is uncertain and tune thresholds.
- As an admin, I want all employees to authenticate via Google (SSO) so there is no separate password management.

---

## Requirements

### P0 — Must-Have (Phase 1)

#### Email Ingestion
- Connect to support@instaclause.com via the Gmail API (Google Workspace OAuth).
- Receive new emails within 60 seconds of arrival via the n8n Gmail Trigger. (The Gmail API has no true inbound webhook; the n8n Gmail Trigger polls on a short interval. For lower latency a Gmail `users.watch()` → Pub/Sub push topic can drive an n8n webhook instead — decide during Workflow 1 build.)
- Parse sender, subject, body (plain text + HTML), thread ID, and attachments.
- Each inbound email creates a Ticket record in the database.
- Acceptance criteria: a test email to support@instaclause.com appears as a new ticket in the UI within 60 seconds.

#### AI Classification / Triage
- On ticket creation, call the Gemini API to classify the email as one of:
  - `product_support` — questions about the Instaclause software, features, bugs, onboarding.
  - `legal` — questions about contracts, liability, GDPR, terms of service, legal disputes.
  - `spam_or_other` — marketing, out-of-office bounces, irrelevant messages.
- Store classification label and confidence score (0–1) on the ticket.
- Route ticket to the correct queue based on label (`product_support` → support queue, `legal` → legal queue).
- Acceptance criteria: ≥90% classification accuracy on a test set of 50 representative historic emails. *(Test set still needs to be sourced — see Open Question #3.)*

#### AI Draft Generation (RAG)
- On ticket creation (after classification as product_support or legal), an n8n workflow generates a suggested reply:
  1. Embed the ticket content using an embedding model (OpenAI text-embedding-3-small via n8n node).
  2. Retrieve top-k relevant chunks from the vector store (seeded from Notion KB pages).
  3. Pass retrieved context + ticket to the Gemini API to generate a draft reply.
- Store the draft on the ticket in Firebase Data Connect. Show source Notion page titles and links cited.
- Acceptance criteria: every non-spam ticket has a non-empty AI draft when an agent opens it.

#### Shared Ticket Queue UI
- Web app with two queue views: "Product Support" and "Legal".
- Ticket list shows: sender, subject, received time, classification confidence, status (open / claimed / resolved).
- Ticket detail view shows: full email thread, AI classification with confidence, AI draft reply (editable textarea), source documents cited.
- Agent can: claim ticket, edit draft, send reply, mark as resolved, re-classify.
- Acceptance criteria: two logged-in agents opening the same ticket see the same state; claiming prevents double-sending.

#### Reply Sending
- Sending a reply posts back to the Gmail thread via the Gmail API (reply-to thread, preserving thread ID).
- The reply appears in the customer's inbox as if sent from support@instaclause.com.
- Ticket status is updated to `resolved` after send.
- Acceptance criteria: a sent reply appears in the Gmail sent folder and in the customer's inbox within 30 seconds.

#### Authentication
- All users authenticate via Firebase Auth with Google OAuth (Google Workspace SSO, @instaclause.com domain).
- Only @instaclause.com accounts may log in — enforced via Firebase Auth domain restriction or custom claim.
- Session tokens managed by Firebase Auth SDK; refresh handled automatically.
- Acceptance criteria: a non-@instaclause.com Google account cannot access the app.

#### Knowledge Base Management
- The knowledge base lives in a dedicated Notion database (e.g. "Instaclause Support KB") with pages for FAQs, feature guides, policies, and legal reference material.
- Admins add, edit, or archive KB entries directly in Notion — no separate upload UI needed in the app.
- An n8n workflow (Workflow 4, see below) syncs Notion pages to the vector store on a 15-minute schedule and via Notion webhook on page updates.
- Each vector chunk stores its source Notion page ID and URL, surfaced as citations in AI drafts.
- Acceptance criteria: adding or editing a page in the Notion KB causes the AI draft to reference it within 15 minutes.

---

### P1 — Nice-to-Have (Phase 1 stretch / Phase 2)

- **Spam auto-archiving** — tickets classified as `spam_or_other` with confidence > 0.95 are auto-archived without appearing in either queue.
- **SLA indicators** — show a red/amber badge when a ticket has been open > 2 hours without a reply.
- **Internal notes** — agents can leave internal notes on a ticket (not sent to the customer).
- **Search** — full-text search across all tickets.
- **Email threading** — if a customer replies to a closed ticket, re-open it and append to the existing thread.
- **Notification emails** — notify the relevant queue (e.g., legal@instaclause.com) when a new ticket arrives in their queue.

---

### P2 — Future Considerations (Phase 2–3)

#### Feedback Loop (Phase 2)
- When an agent sends a reply, record whether they sent the AI draft as-is, edited it, or discarded it.
- Store the final sent reply alongside the original ticket content as a labeled example.
- Expose an admin interface to review "good answers" and flag them for inclusion in the knowledge base.
- Periodically re-index approved answers as new knowledge base entries, improving future RAG retrieval.

#### Self-Learning Quality Improvement (Phase 3)
- Track per-topic accuracy: identify knowledge base gaps where agents consistently discard AI drafts.
- Surface suggested knowledge base additions: "You have 8 tickets about X where the AI draft was discarded — consider adding a doc on X."
- Allow agents to directly submit improved answers back to the knowledge base with one click ("Add this answer to KB").
- Optional: A/B test answer quality before and after KB updates to measure improvement.

---

## Recommended Tech Stack

| Layer | Recommendation | Rationale |
|---|---|---|
| Frontend | Next.js 14 (App Router) | Fast to scaffold; works well with Cursor/Windsurf |
| Auth | Firebase Auth + Google OAuth | Native Google integration; domain restriction to @instaclause.com |
| Database | [Firebase Data Connect](https://firebase.google.com/docs/data-connect) (Cloud SQL for PostgreSQL) | Relational schema, GraphQL API, type-safe auto-generated SDKs, native vector search — all under the Firebase umbrella |
| Vector store | Firebase Data Connect (pgvector) | Built-in vector search on the same Postgres instance — no separate vector service needed |
| Workflow / AI orchestration | n8n Cloud | Visual pipelines replace custom agent code; pre-built Gmail, Notion, and Google Gemini nodes |
| Knowledge base | Notion | Team manages KB in a familiar interface; synced to the Data Connect vector store by n8n |
| Email ingestion | Gmail node in n8n | Polling trigger (or Gmail `watch()` → Pub/Sub push) — minimal custom Gmail API code needed |
| AI classification + drafting | Gemini API via n8n AI node | `gemini-2.0-flash` (triage) or `gemini-2.5-pro` (drafting); long-context support, strong instruction-following, native Google ecosystem integration |
| Embeddings | OpenAI text-embedding-3-small via n8n | Native n8n node; stored as 1536-dim vectors in Data Connect |
| Hosting | Firebase App Hosting | Runs the Next.js app (frontend + API) on Google Cloud Run; zero-ops, deploy on push — all under the Firebase umbrella |

> **Setup:** Use the [automatic quickstart](https://firebase.google.com/docs/data-connect) (macOS/Linux). One curl command installs the Firebase CLI and the Data Connect VS Code extension, then scaffolds the project via `firebase init dataconnect`. A local PGlite emulator spins up for development; deploy to production with `firebase deploy --only dataconnect`.
>
> **Note on operations:** queries and mutations must be predefined and deployed server-side — not issued ad hoc from the client. All data access patterns (ticket listing, claiming, draft fetching, reply saving, vector search) need to be defined as GraphQL operations in `dataconnect/` before deployment. Type-safe client SDKs are auto-generated from these operations.

### Why Data Connect (SQL), not Firestore

We use a **relational/SQL** database (Data Connect, backed by PostgreSQL) rather than Firestore (a document database). Four reasons this fits the app:

- **The data is inherently relational.** A ticket has a draft, has replies, has a classification and status. The two queue views filter by *category + status*, and the detail screen joins *ticket + latest draft + replies + citations*. That "combine these linked records and filter them" work is exactly what SQL databases are built for. In Firestore you'd hand-assemble those joins in code and pre-build an index for every filter combination — more plumbing, more ways to get it subtly wrong.
- **The AI search (RAG) leans on it.** The heart of the draft feature is finding the most relevant knowledge-base snippets using **vector search** (the math that measures how similar two pieces of text are). Postgres has a mature, widely-used tool for this (`pgvector`) built right into the same database — which is exactly what the schema already uses. Firestore can do vector search now too, but it's newer and more constrained. For a search-driven feature, the proven path matters.
- **Direct SQL access is itself a feature.** Querying the data directly with SQL is genuinely useful: ad-hoc reporting ("how many legal tickets last month?"), debugging, exports, and future analytics. Switching to Firestore would take that away entirely — there is no SQL in Firestore.
- **It's already built around this.** The schema, queries, mutations, and the claim-safety logic are all written for SQL. Moving to Firestore means redesigning the data model and rewriting that work — for a database that fits less well. (Listed last on purpose: SQL would be the recommendation even on a blank slate; the existing work just makes switching even less appealing.)

---

## n8n Workflow Architecture

The four core automation workflows running in n8n Cloud:

**Workflow 1 — Email Ingestion & Triage**
Trigger: n8n Gmail Trigger (new email arrives at support@instaclause.com)
Steps: Parse email → Call Gemini API for classification + confidence score → Write ticket record to Data Connect (GraphQL mutation) → Set queue routing via the ticket's `classification` field (product_support or legal)

**Workflow 2 — AI Draft Generation**
Trigger: New ticket written to Data Connect (status = open, classification ≠ spam) — polled by n8n or triggered via HTTP from Workflow 1
Steps: Embed ticket body → Query the Data Connect vector store (pgvector) for top-k KB chunks → Call Gemini API with KB context → Write draft + source citations back to Data Connect via GraphQL mutation

**Workflow 3 — Reply Sending**
Trigger: HTTP webhook called by the frontend when agent clicks Send
Steps: Send Gmail reply in-thread as support@instaclause.com → Update ticket status to `resolved` via Data Connect mutation → Record draft feedback signal (used_as_is / edited / discarded)

**Workflow 4 — Notion KB Sync**
Trigger: Schedule (every 15 min) + Notion page-update webhook
Steps: Fetch new/updated Notion pages from KB database → Chunk content → Embed (OpenAI) → Upsert chunks + vectors into the Data Connect `KbChunk` table with Notion page ID and URL as metadata

---

## Data Model (Firebase Data Connect — PostgreSQL Schema)

Firebase Data Connect uses a GraphQL schema that auto-generates the underlying Postgres DDL. The schema below maps to that approach.

```graphql
# Tickets
type Ticket @table {
  id: UUID! @default(expr: "uuidV4()")
  gmailThreadId: String!
  gmailMessageId: String!
  senderEmail: String!
  senderName: String
  subject: String!
  bodyText: String!
  bodyHtml: String
  receivedAt: Timestamp!
  status: String!          # open | claimed | resolved | archived
  classification: String   # product_support | legal | spam_or_other
  classificationConfidence: Float
  claimedBy: String        # Firebase Auth uid, nullable
  createdAt: Timestamp! @default(expr: "request.time")
}

# AI-generated draft replies
type TicketDraft @table {
  id: UUID! @default(expr: "uuidV4()")
  ticket: Ticket!
  draftBody: String!
  sourceNotionPages: String   # JSON array: [{ page_id, title, url }]
  modelUsed: String!
  generatedAt: Timestamp!
}

# Sent replies + feedback signals
type TicketReply @table {
  id: UUID! @default(expr: "uuidV4()")
  ticket: Ticket!
  body: String!
  sentBy: String!             # Firebase Auth uid
  sentAt: Timestamp!
  gmailMessageId: String!
  draftUsed: Boolean!
  draftEdited: Boolean!       # Phase 2 feedback signal
}

# KB chunks synced from Notion — stored with pgvector embeddings
type KbChunk @table {
  id: UUID! @default(expr: "uuidV4()")
  notionPageId: String!
  notionPageTitle: String!
  notionPageUrl: String!
  content: String!
  embedding: Vector(1536)     # OpenAI text-embedding-3-small dimensions
  syncedAt: Timestamp!
}
```

> Vector search on `KbChunk.embedding` uses Data Connect's native pgvector support — no separate vector service needed. The similarity query must be defined as a predefined GraphQL operation (see Open Question #8).

---

## Success Metrics

### Leading indicators (visible within weeks of launch)
- % of emails correctly triaged without manual re-classification (target: ≥90%)
- % of AI drafts sent as-is or with minor edits (target: ≥50% within 4 weeks)
- Median time from email received to first reply (target: <30 min during business hours)

### Lagging indicators (visible after 4–8 weeks)
- Customer satisfaction / CSAT on support interactions (baseline to be established)
- Average AI draft acceptance rate trend over time (should increase as KB grows)
- Number of knowledge base gaps surfaced per week (Phase 2 metric)

---

## Open Questions

| # | Question | Owner | Needed by |
|---|---|---|---|
| 1 | Who are the designated legal reviewers? Which @instaclause.com accounts should see the legal queue? | Jurgen / Legal team | Before build |
| 2 | Does the Gmail API integration need IT / Google Workspace admin approval, or can Jurgen self-authorize? | Google Workspace admin | Day 1 |
| 3 | What existing knowledge base documents are available (FAQs, help articles, policy docs)? Which should be in the KB at launch? **And: which 50 historic emails form the labeled test set for the ≥90% accuracy acceptance criterion?** | Jurgen / Content | Before go-live |
| 4 | Should the tool send replies from support@instaclause.com directly, or from the individual agent's email address? | Jurgen | Before build |
| 5 | Any data residency requirements? Firebase Data Connect runs on Cloud SQL for PostgreSQL — EU region available (europe-west1/3). Confirm if required. | Jurgen / Legal | Before build |
| 6 | What happens to emails received outside business hours — should agents be notified, or just left for next-day triage? | Jurgen | Phase 1 |
| 7 | Which Notion workspace and database should serve as the Support KB? Does one already exist, or should a new one be created? | Jurgen | Day 1 |
| 8 | Firebase Data Connect vector search requires defining vector similarity queries as predefined GraphQL operations. Confirm the dev team is comfortable with the GraphQL schema-first workflow before starting. | Engineering | Day 1 |

---

## Timeline

### Phase 1 — MVP (target: 2 weeks)

| Day | Milestone |
|---|---|
| 1–2 | Run automatic Data Connect quickstart, scaffold Next.js app, configure Firebase Auth with Google OAuth + @instaclause.com domain restriction, define and deploy GraphQL schema |
| 3–4 | n8n Cloud setup; Workflow 1 (Gmail trigger → parse → Data Connect ticket creation) |
| 5–6 | Workflow 1 continued: Gemini classification + confidence scoring + queue routing in Data Connect |
| 7–8 | Notion KB database created; Workflow 4 (Notion → chunk → embed → Data Connect vector store) |
| 9–10 | Workflow 2: RAG draft generation (embed ticket → vector query → Gemini draft → Data Connect) |
| 11–12 | Frontend UI: queue views, ticket detail, draft editor, claim + send; Workflow 3 (reply webhook → Gmail send) |
| 13 | End-to-end testing, classification accuracy validation on historic emails |
| 14 | Internal launch — all Instaclause employees onboarded via Google SSO |

### Phase 2 — Feedback Loop (target: 4–6 weeks post-launch)

- Record draft usage signals (used_as_is / edited / discarded) via Workflow 3
- Admin view in the app to review good answers and flag them for KB inclusion
- Approved replies pushed back to Notion KB as new pages via n8n; Workflow 4 re-indexes them automatically

### Phase 3 — Self-Learning (target: 3 months post-launch)

- KB gap detection and surfacing
- One-click "add to KB" from ticket view
- Quality trend reporting per topic area

---

## Appendix: Classification Prompt Sketch

> Model: `gemini-2.0-flash` (triage). Returns structured JSON; validate `label` against the allowed enum and clamp `confidence` to [0, 1] before writing to the ticket.

```
You are a support email triage system for Instaclause, a contract lifecycle management platform.

Classify the following inbound email as exactly one of:
- product_support: questions about using the Instaclause software, features, bugs, billing, account access, onboarding
- legal: questions about contracts, legal liability, GDPR/privacy, terms of service, legal disputes, regulatory compliance
- spam_or_other: marketing, out-of-office replies, irrelevant content

Respond with JSON: { "label": "<label>", "confidence": <0.0–1.0>, "reasoning": "<one sentence>" }

Email:
Subject: {{subject}}
Body: {{body}}
```
