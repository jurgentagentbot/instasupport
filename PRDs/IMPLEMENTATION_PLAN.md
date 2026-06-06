# Instaclause Support Hub — Implementation Plan

**Companion to:** [PRD.md](PRD.md)
**Status:** Draft for review
**Author:** Claude (planning pass)
**Date:** 2026-06-06
**Scope:** A **Phase 0 foundation** plus all five product phases. **Phase 0 (foundation) and Phase 1 (the classic inbox) are detailed to build-ready depth;** Phases 2–5 are planned at milestone depth and tightened when each one starts. **Phase 5 (HubSpot contact enrichment) also has its own step-level build doc:** [HUBSPOT_CONTACT_ENRICHMENT.md](HUBSPOT_CONTACT_ENRICHMENT.md).

---

## 0. How to read this plan

The PRD describes *what* to build and in what order (a Phase 0 foundation + five product phases). This plan
describes *how*, with the load-bearing decisions resolved and the non-obvious gotchas called out. It is organized as:

1. **Architecture decisions** (AD-1…AD-9) — the choices everything else depends on, tagged by the phase they bite.
2. **System data flow** — how one email moves through the Phase 1 system, with later phases layered on.
3. **The Data Connect operations contract** — the GraphQL queries/mutations that are the integration seam, phased.
4. **Milestones, by phase** — the actual build sequence with per-milestone "done" checks.
5. **Per-phase build detail.**
6. **Security & auth** (mostly Phase 2).
7. **Testing.**
8. **Risk register & open-question gating.**
9. **Acceptance-criteria traceability.**
10. **Immediate next actions.**

> ⚠️ **Versioning note.** Firebase Data Connect is recent and its GraphQL operation syntax shifts between
> releases. Every Data Connect snippet below is *shape-accurate but not copy-paste-final* — confirm against the
> version pinned at project start. The architecture does not depend on exact syntax; only the operation
> definitions in `dataconnect/` do.

> 🔁 **What changed from the previous plan (2026-06-05).** The PRD was re-phased. This plan drops the n8n
> automation layer (Phases 1–3 are plain code in the Next.js app), defers all AI/RAG/knowledge-base work to
> Phase 4, and moves login (and therefore claiming + the claim race-condition handling) to Phase 2. Phase 1 is
> now a deliberately small, AI-free, login-free inbox. A fifth phase — read-only HubSpot contact enrichment — was
> added; it depends only on the Phase 1 inbox and has its own step-level build doc. A **Phase 0 (foundation /
> walking skeleton)** was also pulled out in front of Phase 1, making the architecture stand-up — DB provisioning,
> schema deploy, deploy pipeline, end-to-end skeleton — explicit and verifiable before any feature work begins.

---

## 1. Architecture decisions

### AD-1 — System of record is SQL (Data Connect / Postgres), not Firestore *(all phases)*

**Decision:** Firebase Data Connect (Cloud SQL for PostgreSQL) is the database. Everything below builds on this.

**Why SQL/Data Connect fits this app specifically:**
- **The data is inherently relational.** A ticket has replies (and later a draft, a classification, citations). The
  queue filters by *status + read-state* (and later *category*); the detail screen joins *ticket + replies* (and
  later *latest draft + citations*). That "combine linked records and filter them" work is exactly what SQL is built
  for. In Firestore you'd hand-assemble those joins in code and pre-build an index per filter combination.
- **Direct SQL access is itself a feature.** Ad-hoc reporting ("how many tickets resolved last week?"), debugging,
  exports — trivial in SQL, impossible in Firestore.
- **The Phase 4 AI search (RAG) leans on it.** Vector search over KB snippets uses Postgres's mature `pgvector`,
  built into the same database. For a search-driven feature, the proven path matters.
- **It's already built around this.** The schema and operations are written for SQL. SQL would be the recommendation
  even on a blank slate.

**Trade-off accepted:** Postgres has no Firestore-style realtime listeners; freshness comes from short-interval
polling (AD-4). Fine at 20–100 emails/week.

### AD-2 — All data access is server-mediated through Next.js *(Phase 1; gate added in Phase 2)*

**Why:** Data Connect operations are deployed server-side and invoked via generated SDKs. In Phase 1 there is **no
login**, so there is no per-user identity to scope client reads to — the simplest, safest design is to let nothing in
the browser touch the database directly.

**Decision:** The browser only ever talks to our own **Next.js Route Handlers / Server Components** (`app/api/*`,
App Router on Firebase App Hosting). Those use the **Data Connect Admin SDK** (Firebase service account) to read and
write. No client-side Data Connect SDK in Phase 1; no `@auth` policy juggling.

```
  Phase 1 (no login):

   browser ──HTTP──▶ Next.js (App Hosting) ──Admin SDK──▶ Data Connect (Postgres)
                       app/api/*  (server)
```

**Phase 2 adds exactly one thing on top:** a Firebase Auth session check in front of these same routes (AD-6). The
data path does not change — we just refuse unauthenticated callers. Keeping access server-mediated throughout (rather
than introducing a user-scoped browser SDK) makes Phase 2 a small lift.

### AD-3 — Ingestion is a scheduled poll inside the app, not n8n, not a webhook *(Phase 1)*

**Why:** The Gmail API has no true inbound webhook, and the PRD dropped n8n. We already have `lib/gmail.ts` reading
threads directly.

**Decision:** A protected route **`/api/ingest`** does one pass: read new Gmail messages → upsert tickets. It is
driven by **Google Cloud Scheduler** (every 1 minute) hitting that route in production. Locally it's triggered
manually (an `npm run ingest` script or a dev button) and/or a dev-only interval — matching the local-first build on
the Data Connect emulator.

- The route is protected by a shared-secret header so only the scheduler (not the public internet) can trigger it.
- 1-minute polling can occasionally exceed the 60-s goal; if tighter latency is ever needed, escalate to Gmail
  `users.watch()` → Pub/Sub push → the same route. Not needed for Phase 1 volume.

### AD-4 — The shared queue is "fresh via polling," correctness via the DB *(Phase 1; claim CAS in Phase 2)*

**Why:** No realtime push (AD-1). Two agents must not stomp on each other.

**Decision (split by phase):**
- **Phase 1 — freshness:** the queue/detail views poll on a short interval (~12 s) + refetch on window focus
  (TanStack Query). Two agents converge within one interval. Cheap, good enough at this volume. With no login yet,
  "who's handling what" is informal in Phase 1.
- **Phase 2 — correctness:** once login exists, **claiming is gated by an atomic conditional update in Postgres**
  (compare-and-set), not by what the UI shows — see AD-7. This is what actually prevents two people sending at once.

### AD-5 — Replies send from the shared support mailbox; existing OAuth scope must be widened *(Phase 1)*

**Decision:** Replies are sent in-thread as the shared mailbox (development@ in build, support@ in production), via
the Gmail API. Threading is preserved by setting `threadId` + `In-Reply-To`/`References` headers so the customer sees
a normal reply.

> ⚠️ **Non-obvious gotcha — the mailbox is currently connected read-only.** The one-time `npm run authorize` today
> requests a **read-only** Gmail scope (enough to *show* mail). Sending requires a **send** scope
> (`gmail.send`, or `gmail.modify`). So Phase 1 must **re-run authorization with the widened scope**, which triggers
> a fresh Google consent screen and replaces the token in `.secrets/`. Plan for this; it's a "why is it asking me to
> sign in again?" moment, not a bug.

Per-agent "send as me" identity is **not** a Phase 1 concern (no login). If Open Q#2 later wants per-agent sending,
that rides on Phase 2 auth.

### AD-6 — Login is a thin gate added in Phase 2, not a rebuild *(Phase 2)*

**Decision:** Firebase Auth + Google OAuth. Restrict to `@instaclause.com` via the OAuth hosted-domain (`hd`) hint
**and** an authoritative server-side email-domain check on every route/SSR load (the client hint is spoofable). The
session check wraps the AD-2 routes; the data path is unchanged. Attribution (`sentBy` on replies, `claimedBy` on
tickets) becomes possible only here.

### AD-7 — Claim correctness is a compare-and-set, never read-then-write *(Phase 2)*

**Decision:** `claimTicket` is a *filtered* update — it changes only rows where the ticket is still unclaimed/open,
and returns the number of rows affected. The server reads `count === 0` as "claim lost / already claimed" and returns
a 409 the UI handles ("Claimed by X"). Send refuses unless the caller holds the claim and the ticket isn't already
resolved. The DB is the source of truth; the UI is a cache. Do **not** implement claim as read-then-write — that
reintroduces the race.

### AD-8 — Idempotency wherever Gmail meets the DB *(Phase 1; extended later)*

Gmail polling can re-deliver the same message; the scheduler can fire twice. Therefore:
- **One ticket per email thread.** Tickets are keyed on **`gmailThreadId` (unique)**. Re-seeing a thread is an
  upsert, not a duplicate. `gmailMessageId` stores the first message's id for reference.
- **New message on an existing thread** does not create a new ticket; it updates the ticket (bump "last activity",
  flip back to **unread**, and re-open if it was resolved — a customer reply should resurface).
- **Reply send** (Phase 1) records the sent reply; the send guard against double-send tightens in Phase 2 with the
  claim check.
- **KB upsert** (Phase 4) deletes-then-inserts chunks per Notion page so an edited page never leaves stale chunks.

### AD-9 — HubSpot enrichment is a live, server-only, stateless lookup — no schema, no storage *(Phase 5)*

**Why:** The Contact panel needs the sender's real identity (role, company, phone, location), which Gmail doesn't
give us; HubSpot (the CRM) has it. We want the smallest possible change and no new data to keep in sync.

**Decision:** On opening a conversation, the browser calls our own **`GET /api/contact?email=…`**, which runs a
server-only helper **`lib/hubspot.ts`** (`lookupContactByEmail`) using a HubSpot Private App token: search the
contact by email → fetch the associated company → map into the **existing** `Contact` shape → return it (or
`null`). **Nothing is written back to HubSpot and nothing is stored in our DB**, so Phase 5 adds **no Data Connect
schema or operations.** A short-lived in-memory cache keyed by email avoids refetching within a session. On missing
token or HubSpot error, return `null` and the panel falls back to the Gmail data (graceful degradation). This
mirrors the existing `app/api/conversations` → `lib/gmail.ts` seam. Step-level detail:
[HUBSPOT_CONTACT_ENRICHMENT.md](HUBSPOT_CONTACT_ENRICHMENT.md).

**Dependency:** the Phase 1 inbox (real sender emails) + the existing Contact panel — that's all. Independent of
login, classification, and drafts, so it can ship any time after Phase 1.

### Repo structure

```
instasupport/
├── PRDs/                      # PRD.md, IMPLEMENTATION_PLAN.md
├── app/                       # Next.js App Router (UI + API routes)
│   ├── page.tsx               # the inbox (queue) — reads tickets from the DB
│   ├── tickets/[id]/          # ticket detail + reply box   (Phase 1)
│   ├── (auth)/                # login + auth guard          (Phase 2)
│   └── api/
│       ├── ingest/route.ts    # scheduled Gmail → ticket upsert   (Phase 1, secret-protected)
│       ├── tickets/route.ts   # list / get / mark read / resolve  (Phase 1)
│       ├── reply/route.ts     # send in-thread + store reply      (Phase 1)
│       ├── classify/…         # Gemini classification             (Phase 3)
│       ├── kb/ , drafts/ …    # KB sync + RAG drafts              (Phase 4)
│       └── contact/route.ts   # HubSpot lookup by sender email    (Phase 5, server-only)
├── dataconnect/               # Data Connect schema + operations (the contract)
│   ├── schema/schema.gql
│   └── connector/{queries.gql, mutations.gql}
├── src/dataconnect-generated/ # auto-generated type-safe SDK — do not hand-edit   (Phase 0)
├── lib/
│   ├── gmail.ts               # already exists: read threads (extend with send)   (Phase 1)
│   ├── dataconnect-admin.ts   # admin SDK client (service account)                (Phase 1)
│   ├── auth.ts                # Firebase Auth + @instaclause.com guard            (Phase 2)
│   └── hubspot.ts             # lookupContactByEmail (read-only CRM)              (Phase 5)
├── eval/                      # classification accuracy harness + 50-email set    (Phase 3)
└── .secrets/                  # Gmail OAuth token (gitignored) — widen scope in Phase 1
```

> No `n8n/` directory. Phases 1–3 are plain code in this one app. n8n is reconsidered only in Phase 4 (AD in §5.4)
> if the Notion sync gets complex enough to earn it.

---

## 2. System data flow

### Phase 0 — walking skeleton (no real mail yet)

Phase 0 wires every layer before any feature exists — a seed ticket in the DB renders in the deployed app:

```
  git push ──build+deploy──► Next.js (App Hosting) ──SDK──► Data Connect (Ticket, TicketReply)
                                    ▲                              │
                                    └──────── renders one ─────────┘
                                              seed ticket, end to end

  Local dev mirrors this against the PGlite emulator.
```

### Phase 1 — one inbound email, end to end (no AI, no login)

```
INBOUND  (automatic, every ~60s)
  1. Customer emails the support mailbox
  2. Cloud Scheduler → POST /api/ingest (secret header)
  3. lib/gmail.ts reads new messages → parse sender/subject/body/threadId/messageId/time
  4. upsert Ticket (idempotent on gmailThreadId):
        • new thread  → create ticket, status=open, isRead=false
        • known thread→ bump activity, set isRead=false, re-open if resolved
  ── ticket now visible in the DB within ~60s ──

VIEW  (agent, no login)
  5. Browser opens the inbox → Next.js server → listTickets(filter,sort) → queue list
  6. Agent opens a ticket → getTicket(id) for status + lib/gmail.ts reads the live
     thread by gmailThreadId for the full message history → detail view
  7. Opening marks it read (setTicketRead)

OUTBOUND  (agent clicks Send)
  8. Browser → POST /api/reply {ticketId, body}
  9. lib/gmail.ts sends in-thread as the support mailbox (threadId + References)
 10. store TicketReply; agent may then Mark Resolved (setTicketStatus = resolved)
 11. Customer gets the reply in the same thread (≤30s)
```

> **Why the detail view reads the live Gmail thread (AD-2 corollory):** the DB stores what's needed for the *queue*
> (status, read, resolved, sort) and the first message; the *full conversation* is read live from Gmail by thread id,
> reusing the existing `lib/gmail.ts`. Our sent replies show up automatically because they're already in the Gmail
> thread. This avoids a new "every message" table in Phase 1. **Alternative (deferred):** add a `TicketMessage` table
> and store every message, so the app never has to hit Gmail to render a thread — worth it later if we want full
> offline history or search; not needed for Phase 1.

### Later phases layer on

```
Phase 2:  every route above gains a Firebase Auth session check; replies/claims record the user
Phase 3:  step 4 also calls Gemini → store {classification, confidence}; queue gains category filters
Phase 4:  after classify → embed ticket → vector-search KB → Gemini draft + citations, shown on open
          KB stays current via a Notion sync job (schedule + page-update webhook)
Phase 5:  open a conversation → GET /api/contact?email=… → lib/hubspot.ts → HubSpot (search
          contact, fetch company) → fill the Contact panel; live, read-only, nothing stored
```

---

## 3. The Data Connect operations contract

Define these in `dataconnect/connector/` and **regenerate the Admin SDK whenever they change** (deployed operations
+ SDK must stay in lockstep). In Phase 1 every operation is **server-only** (called by Next.js via the Admin SDK);
Phase 2 adds the auth gate in front of the routes, not on the operations themselves.

### Phase 1 operations

| Operation | Type | Purpose |
|---|---|---|
| `upsertTicketFromEmail(threadId, messageId, sender…, subject, body…, receivedAt)` | mutation | Idempotent insert/update keyed on `gmailThreadId` (AD-8). New thread → create; known thread → bump activity, set unread, re-open if resolved |
| `listTickets(status?, isRead?, orderBy, limit, offset)` | query | The inbox: filter by status (open/resolved/all) + read-state; sort by `receivedAt` |
| `getTicket(id)` | query | Detail: ticket row + its `TicketReply` rows (thread body read live from Gmail) |
| `setTicketRead(id, isRead)` | mutation | Mark read on open; toggle back to unread |
| `setTicketStatus(id, status)` | mutation | `open` ⇄ `resolved` (resolve / re-open) |
| `addReply(ticketId, body, gmailMessageId, sentAt)` | mutation | Record a sent reply on the ticket |

### Phase 2 additions

| Operation | Type | Purpose |
|---|---|---|
| `claimTicket(id, uid)` | mutation | **CAS** (AD-7): filtered update on still-unclaimed rows; returns affected count |
| `addReply(… , sentBy)` | mutation | Reply now records the signed-in user |

### Phase 3 additions

| Operation | Type | Purpose |
|---|---|---|
| `setClassification(id, label, confidence)` | mutation | Written by the classifier on ingest; also the manual re-classify path |
| `listTickets(… , classification?)` | query | Category filter / Legal view |

### Phase 4 additions

| Operation | Type | Purpose |
|---|---|---|
| `searchKbChunks(embedding, k)` | query | RAG retrieval via `embedding_similarity(method: COSINE, limit: k)` (server-only) |
| `createDraft(ticketId, body, sourceNotionPages, model)` | mutation | Store the AI draft + citations |
| `deleteChunksByPage(notionPageId)` + `insertKbChunks(rows)` | mutations | KB upsert-by-page (AD-8) |

**Phase 5 adds no Data Connect operations.** HubSpot enrichment is an external API call behind `GET /api/contact`
— it reads from the CRM and renders straight into the panel, touching neither the schema nor the database (AD-9).

**Claim CAS detail** (the Phase 2 correctness lynchpin): `claimTicket` must be a filtered update (only rows still
unclaimed) returning rows-changed. The route reads `count === 0` as "already claimed" → 409. Never read-then-write.

---

## 4. Milestones, by phase

Dependencies are real. Each milestone lists its prerequisite and a concrete "done when" check tied to a PRD
acceptance criterion.

### Phase 0 — Foundation / walking skeleton (must-have, before Phase 1 feature work)

No user-facing feature — this stands up the rails Phases 1–5 fill in. Milestones mirror the PRD's Phase 0
requirement blocks.

**P0-M1 — Firebase project & environment** *(prereq: Open Q#4 region)*
- Create/confirm the Firebase project; choose the Cloud SQL region (EU — europe-west1/3 — pending Q#4). Pin Node 22
  (`.nvmrc`); define the env vars + `.secrets/` layout (OAuth client config + mailbox token; never committed).
- **Done when:** a teammate can clone the repo and, per the README, run the app locally against the emulator.

**P0-M2 — Database provisioning & schema deploy** *(prereq: P0-M1)*
- Stand up Data Connect (Cloud SQL Postgres) + the local PGlite emulator. Author `dataconnect/schema/schema.gql`
  with the **Phase 1 fields only** (Ticket, TicketReply) + the **unique constraint on `Ticket.gmailThreadId`**
  (AD-8); `firebase deploy --only dataconnect`.
- **Done when:** the Phase 1 tables exist in both the emulator and the deployed database.

**P0-M3 — Data access layer (operations + SDK)** *(prereq: P0-M2)*
- Define the Phase 1 operations from §3 (`listTickets`, `getTicket`, `upsertTicketFromEmail`, `setTicketRead`,
  `setTicketStatus`, `addReply`); regenerate the type-safe SDK in `src/dataconnect-generated/`. Point the inbox at
  Data Connect instead of a live Gmail read (the AD-2 server-mediated path) + add TanStack Query.
- **Done when:** the inbox renders from the database, not from a live Gmail read.

**P0-M4 — Deploy pipeline (CI/CD)** *(prereq: P0-M1)*
- Configure Firebase App Hosting (Cloud Run) to build + deploy on push, including Data Connect schema changes.
- **Done when:** a push to the main branch produces a live, updated deployment.

**P0-M5 — Walking skeleton** *(prereq: P0-M3, P0-M4)*
- Seed one test ticket (by hand or a seed script); confirm it renders in the deployed UI — no ingestion, no sending
  yet. Proves browser → API → Data Connect end to end.
- **Done when:** a test ticket in the database is visible in the deployed app.

### Phase 1 — Classic inbox (first usable product, built on Phase 0)

**P1-M1 — Ingestion** *(prereq: Phase 0 complete; widen Gmail OAuth scope, AD-5)*
- Re-run `npm run authorize` with the **send-capable scope** so the same token can later reply.
- Build `/api/ingest` (secret-protected): `lib/gmail.ts` reads new messages → `upsertTicketFromEmail` (idempotent).
- Wire Cloud Scheduler (prod) / an `npm run ingest` trigger (local) at ~60 s.
- **Done when:** a test email becomes a ticket in the DB within 60 s; sending the same email twice does not create a
  second ticket (PRD Ingestion acceptance + idempotency).

**P1-M2 — Queue UI from the DB** *(prereq: P1-M1)*
- Build out the full queue on the (already DB-backed, from Phase 0) inbox via `listTickets`.
- Row = sender, subject, received time, status, read/unread indicator.
- Sorting (newest/oldest) + filtering (status: open/resolved/all; read: unread-only/all); poll ~12 s (AD-4).
- **Done when:** all ingested tickets appear; changing sort/filter reorders/narrows the list correctly (PRD Queue +
  Sorting acceptance).

**P1-M3 — Ticket detail + read/unread + resolve** *(prereq: P1-M2)*
- `/tickets/[id]`: `getTicket` for status + `lib/gmail.ts` live thread for the full conversation (AD-2 corollary).
- Opening marks read (`setTicketRead`); manual toggle back to unread.
- Mark resolved / re-open (`setTicketStatus`).
- **Done when:** opening an unread ticket flips it to read; resolving removes it from the default open view and it
  reappears under the resolved filter (PRD Read/Unread + Mark Resolved acceptance).

**P1-M4 — Reply in-thread** *(prereq: P1-M1 send scope, P1-M3)*
- Extend `lib/gmail.ts` with a send-in-thread function; build `/api/reply` → send + `addReply`.
- Reply box on the detail view; on success the live thread shows the new reply.
- **Done when:** a sent reply lands in the customer inbox + the mailbox Sent folder within 30 s and shows in the
  ticket thread (PRD Reply acceptance).

**P1-M5 — E2E + internal soft launch** *(prereq: P1-M1…M4)*
- Full happy path against development@: email in → ticket → open (read) → reply → resolve.
- gstack `/qa` pass over inbox/detail/reply.
- **Done when:** the E2E path passes end to end; team starts using it internally (no login yet).

### Phase 2 — Team login *(prereq: Phase 1 shipped; Open Q#5 legal reviewers only matters in P3)*

**P2-M1 — Auth gate.** Firebase Auth + Google OAuth, `@instaclause.com` restriction (`hd` + server-side check,
AD-6). Wrap all AD-2 routes/SSR loads. **Done when:** a non-@instaclause.com account is rejected; an @instaclause.com
account gets in (PRD Auth acceptance).

**P2-M2 — Attribution + claim.** `sentBy` on replies; `claimTicket` CAS (AD-7) + claimed state in the UI with the
409 "already claimed" handling. **Done when:** two signed-in agents converge within a poll interval and cannot
double-send (PRD claim acceptance) — verified with a concurrent-claim unit test + two-browser QA.

### Phase 3 — AI classification *(prereq: Phase 2; Open Q#5 legal reviewers, Q#6 50-email test set)*

**P3-M1 — Classify on ingest.** In `/api/ingest`, after upsert, call Gemini (`gemini-2.0-flash`) with the Appendix
prompt + a structured-output check enforcing `{label, confidence, reasoning}`; validate `label ∈ {product_support,
legal, spam, other}`, clamp confidence; `setClassification`. **Done when:** new tickets carry a label + confidence.

**P3-M2 — Category views + re-classify.** Add the `classification` filter (incl. a Legal view; legal-reviewer
visibility per Q#5); manual re-classify (manual label wins). **Done when:** the Legal view shows only legal tickets;
a manual change sticks.

**P3-M3 — Accuracy validation.** `eval/` harness over the 50 labeled emails (Q#6) → accuracy + 3×... confusion
matrix + every miss with the model's reasoning; tune prompt/threshold if short; re-runnable in CI. **Done when:**
≥90% on the frozen test set (PRD Classification acceptance).

### Phase 4 — AI drafts + knowledge base *(prereq: Phase 3; Open Q#7 Notion KB)*

**P4-M1 — KB sync.** Notion → fetch changed pages → chunk (~500–800 tokens, ~10% overlap, carry page id/title/url) →
embed (OpenAI `text-embedding-3-small`) → `deleteChunksByPage` + `insertKbChunks` (AD-8). Schedule ~15 min + Notion
page-update webhook. Decide build-vs-n8n here (§5.4). **Done when:** editing a Notion page changes `KbChunk` rows
within 15 min; `searchKbChunks` returns sensible top-k.

**P4-M2 — RAG drafts.** After classify (non-spam): embed ticket → `searchKbChunks(k≈6)` → Gemini
(`gemini-2.5-pro`) draft with citations → `createDraft`. Editable draft + citations panel on the detail view; human
still sends. **Done when:** every non-spam ticket has a non-empty draft on open (PRD Draft acceptance).

**P4-M3 — Feedback loop.** Capture used-as-is / edited / discarded (diff sent body vs. stored draft); admin review of
good answers; KB-gap surfacing. **Done when:** feedback signal recorded per send; admin can flag good answers.

### Phase 5 — HubSpot contact enrichment *(prereq: Phase 1 inbox only; Open Q#8 HubSpot token)*

Full step-level plan in [HUBSPOT_CONTACT_ENRICHMENT.md](HUBSPOT_CONTACT_ENRICHMENT.md). Two milestones:

**P5-M1 — Server lookup.** Mint a HubSpot Private App token (read scopes `crm.objects.contacts.read`,
`crm.objects.companies.read`) into `.env.local` as `HUBSPOT_TOKEN` (Open Q#8). Build `lib/hubspot.ts`
(`lookupContactByEmail`: search contact by email → fetch associated company → map to the `Contact` shape; return
`null` on no-match / missing-token / error) and the `GET /api/contact?email=…` route (AD-9). **Done when:**
`curl /api/contact?email=<known>` returns the mapped contact; an unknown email returns `{ contact: null }`.

**P5-M2 — Wire the panel.** In `DetailsPanel.tsx`, fetch on open, overlay non-empty HubSpot fields onto the Gmail
contact, with three states (Looking up / Found / Not in HubSpot) and a per-email in-memory cache. **Done when:**
opening a conversation whose sender is in HubSpot fills role/company/phone/location; one who isn't shows "Not in
HubSpot" (PRD Phase 5 acceptance).

### Honest calendar (Phase 0 + Phase 1)

**Phase 0 — Foundation (~2–3 days, before feature work)**

| Day | Work |
|---|---|
| 1 | P0-M1 Firebase project + region + Node pin + secrets/env layout |
| 1–2 | P0-M2 provision Data Connect + emulator + deploy Ticket/TicketReply schema |
| 2 | P0-M3 core operations + SDK regen; point the inbox at Data Connect |
| 3 | P0-M4 deploy pipeline live; P0-M5 walking skeleton verified (test ticket DB → UI) |

**Phase 1 — Classic inbox (~2 weeks of feature work, after Phase 0)**

| Days | Work |
|---|---|
| 1–2 | Confirm mailbox access + verify the Phase 0 foundation is in place; widen Gmail scope |
| 3–5 | P1-M1 ingestion (60-s + idempotency check) |
| 6–8 | P1-M2 full queue: list, sort, filter, read-dot |
| 9–10 | P1-M3 detail + read/unread + resolve |
| 11–12 | P1-M4 reply in-thread |
| 13 | P1-M5 E2E on development@ |
| 14 | Internal soft launch |

> **Real schedule risk for Phase 1 is small** — no test set, no KB, no AI to gate it. The two things that *can*
> block you are (a) Gmail admin approval / scope re-consent (Open Q#1, AD-5) and (b) getting the EU region right
> before provisioning in Phase 0 (Open Q#4). Both are Day-1 items.

---

## 5. Per-phase build detail

### 5.1 Phase 1 — ingestion (`/api/ingest`)
- **Trigger:** Cloud Scheduler → `POST /api/ingest` with a secret header; reject on mismatch. Local: `npm run
  ingest` or a dev interval.
- **Read:** reuse `lib/gmail.ts` to list messages newer than the last watermark (store the last-seen timestamp/historyId).
- **Parse:** sender name/email, subject, `text` + `html` body, `threadId`, `messageId`, received time. Attachment
  metadata only for now (defer blob storage).
- **Persist:** `upsertTicketFromEmail` keyed on `gmailThreadId` (AD-8): new → create (open, unread); known → bump
  activity, set unread, re-open if resolved.

### 5.2 Phase 1 — queue + detail + reply
- **Stack:** Next.js App Router, Tailwind, TanStack Query. Data via server routes (AD-2); no client DB SDK.
- **Queue (`app/page.tsx`):** `listTickets`; columns sender/subject/received/status/read-dot; sort + filter
  controls; `refetchInterval: 12_000` + focus refetch.
- **Detail (`/tickets/[id]`):** `getTicket` for status/replies + `lib/gmail.ts` live thread for the full
  conversation; opening marks read; action bar = Reply / Mark resolved (Re-open) / Mark unread.
- **Reply:** `/api/reply` → `lib/gmail.ts` send-in-thread (AD-5) → `addReply`; optimistic "Sending…"; live thread
  refreshes to show it.

### 5.3 Phase 2 — auth
- OAuth `hd=instaclause.com` **and** a server-side `email.endsWith('@instaclause.com')` assertion on every route/SSR
  load (client hint is spoofable). Session via Firebase Auth SDK. Then layer attribution + claim (AD-7) on top.

### 5.4 Phase 3 — classification
- Gemini `gemini-2.0-flash` call inside ingest with the Appendix prompt + structured-output enforcement; treat model
  output as untrusted (validate against the enum, clamp confidence). Manual re-classify overrides the AI label.

### 5.5 Phase 4 — KB sync + RAG (build-vs-n8n decision)
- **KB sync:** chunk + embed Notion pages → `KbChunk` (pgvector); upsert-by-page (AD-8). Embedding model **must
  match** between the KB sync and the ticket-embed step or distances are meaningless — pin one config.
  - **Decision point:** implement the sync as a scheduled job in the app (default — one codebase, one deploy), **or**
    reintroduce **n8n** here if the Notion plumbing (incremental sync, webhooks, retries) gets gnarly enough to earn a
    visual tool. Decide when Phase 4 starts; nothing earlier depends on it.
- **RAG draft:** embed ticket → `searchKbChunks` → Gemini `gemini-2.5-pro` with retrieved chunks; instruct it to
  cite chunks and hedge when context is thin (avoid hallucinated policy). Store draft + `sourceNotionPages`.

### 5.6 Phase 5 — HubSpot contact enrichment
- **Pattern:** mirrors the existing `app/api/conversations` → `lib/gmail.ts` seam — a thin server route over a
  focused server-only helper. Plain `fetch` to HubSpot with `Authorization: Bearer ${HUBSPOT_TOKEN}`; no new npm
  dependency, no schema (AD-9).
- **Lookup:** `POST /crm/v3/objects/contacts/search` (filter `email EQ`), then the associated company
  (`?associations=companies` → `GET …/companies/{id}`). Map per the PRD field table.
- **Resilience:** on-demand only (not whole-inbox), per-email cache, and `null`-on-failure so the panel quietly
  falls back to the Gmail data. See HUBSPOT_CONTACT_ENRICHMENT.md for the step-by-step.

---

## 6. Security & auth
- **Phase 1 (no user login — deliberate):** the app is internal (run locally / behind the company network). The only
  secrets that matter are the **Gmail OAuth token** in `.secrets/` (now send-capable, AD-5) and the **`/api/ingest`
  shared secret** so randoms can't trigger ingestion. The Data Connect **service account** lives in App Hosting
  secrets only — never in the client bundle.
- **Phase 2 (login):** domain restriction as defense-in-depth — OAuth `hd` hint *and* an authoritative server-side
  email-domain check on every route/SSR load (AD-6). This is the PRD Auth acceptance gate.
- **Phase 3–4 (AI):** treat LLM output as untrusted — validate classification JSON against the enum; **never** let
  draft text trigger a send (human-in-the-loop is the control, PRD Goal #4). Note Gemini/OpenAI calls leave the EU
  unless EU endpoints are configured — flag for legal before Phase 3/4 go-live (Open Q#4 residency).
- **Phase 5 (HubSpot):** the `HUBSPOT_TOKEN` lives only on the server (`.env.local`, gitignored — same pattern as
  the ingest secret); the browser only ever receives the handful of mapped display fields, never the token. Read
  scopes only. Note HubSpot is a US CRM — contact lookups leave the EU; flag for legal alongside the AI residency
  note (Open Q#4).
- **Secrets inventory (grows by phase):** Gmail OAuth + ingest secret (P1) → Firebase Auth config + service account
  (P1/P2) → Gemini key (P3) → OpenAI key + Notion token (P4) → HubSpot Private App token (P5).

---

## 7. Testing

### Phase 1 (the critical correctness)
- **Unit:** `upsertTicketFromEmail` idempotency (same message twice → one ticket; new message on a thread → unread +
  re-open); `/api/ingest` secret check; reply send path.
- **Integration:** ingestion against the local Data Connect emulator with fixture Gmail payloads.
- **E2E (P1-M5):** real email → ticket → read → reply → resolved, timed against the 60-s and 30-s SLAs.
- **Manual QA:** gstack `/qa` over inbox/detail/reply.

### Phase 2
- Concurrent-claim unit test (two claims → exactly one 200, one 409); auth rejection test (non-@instaclause.com).

### Phase 3 — classification eval harness (`eval/`) — gates the ≥90% bar
- Input: 50 labeled historic emails (Open Q#6), CSV `{subject, body, gold_label}`.
- Runs each through the **exact production prompt** against `gemini-2.0-flash`; outputs accuracy + a confusion matrix
  + every miss with the model's reasoning, so misses that cluster (e.g. legal↔product) get a prompt fix, not a guess.
  Re-runnable in CI so prompt edits don't regress.

### Phase 4
- KB sync timing (Notion edit → `KbChunk` ≤15 min); retrieval sanity on hand-written queries; draft-non-empty check.

### Phase 5
- `lib/hubspot.ts`: known email → mapped object; unknown email → `null`; missing token / HubSpot error → `null`
  (graceful degradation, no crash). Panel renders Found / Not-in-HubSpot / Looking-up correctly; the per-email cache
  prevents a refetch when flipping between conversations.

---

## 8. Risk register & open-question gating

| Risk / unknown | Phase | Impact | Mitigation |
|---|---|---|---|
| **Gmail scope is read-only today** (AD-5) | 1 | Can't reply until re-consented | Re-run `npm run authorize` with send scope in P1-M1; expect a fresh consent screen |
| **Gmail admin approval** (Open Q#1) | 1 | Can't ingest or send at all | Confirm Day 1; OAuth consent + scopes for the mailbox |
| **Data residency / region** (Open Q#4) | 0 | Wrong region = painful migration later | Default `europe-west3`; confirm **before** provisioning in Phase 0 (P0-M2) |
| **Polling latency >60 s** (AD-3) | 1 | Misses Ingestion SLA | Measure; escalate to `watch()`+Pub/Sub only if needed |
| **No realtime push** (AD-4) | 1–2 | Agents briefly see a stale queue | Poll + (P2) authoritative claim CAS; fine at this volume |
| **Send identity (shared vs per-agent)** (Open Q#2) | 2 | Reworks send path | Default shared mailbox (AD-5); per-agent rides on P2 auth if wanted |
| **No labeled test set** (Open Q#6) | 3 | Can't verify 90% accuracy | Build it before Phase 3; freeze before P3-M3 |
| **LLM output untrusted** | 3–4 | Bad label / hallucinated reply | Validate enum; human-in-the-loop on every send |
| **No KB docs / Notion DB** (Open Q#7) | 4 | RAG retrieves nothing | Seed a minimum KB before P4-M2 |
| **Embedding model drift** (§5.5) | 4 | Garbage retrieval | One shared embedding config across sync + ticket-embed |
| **No HubSpot token** (Open Q#8) | 5 | Can't build enrichment | The one external dependency; mint the Private App token on Day 1 of Phase 5 |
| **HubSpot rate limits** | 5 | Throttled lookups | On-demand (not whole-inbox) + per-email cache keep us far under ~100 calls/10 s |
| **Contact data leaves the EU** | 5 | Residency | HubSpot is a US CRM; flag for legal with the AI residency note (Open Q#4) |
| **Data Connect syntax drift** | all | Snippets not literal | Pin version; treat §3 as shape, verify at build |

---

## 9. Acceptance-criteria traceability

| PRD acceptance criterion | Phase | Delivered by | Verified how |
|---|---|---|---|
| Phase 1 tables exist (emulator + deployed) | 0 | P0-M2 | `firebase deploy --only dataconnect` + inspect |
| Inbox renders from the DB, not a live Gmail read | 0 | P0-M3 | Load the inbox; confirm it reads tickets, not Gmail |
| Push to main → live deployment | 0 | P0-M4 | CI/CD run |
| Test ticket in DB → visible in deployed UI (skeleton) | 0 | P0-M5 | Seed a ticket + open the deployed app |
| Test email → ticket ≤60 s | 1 | P1-M1 | E2E timing in P1-M5 |
| Same email twice → one ticket | 1 | P1-M1 | Idempotency unit test |
| Queue list shows status/read; sort + filter work | 1 | P1-M2 | Manual + unit on `listTickets` |
| Open unread ticket → read; resolve hides from open view | 1 | P1-M3 | Manual QA |
| Sent reply in customer inbox + Sent folder ≤30 s | 1 | P1-M4 | E2E timing in P1-M5 |
| Non-@instaclause.com account cannot access | 2 | P2-M1 | Auth rejection test |
| Two agents see same state; claim prevents double-send | 2 | P2-M2 (CAS) | Concurrent-claim test + two-browser QA |
| ≥90% classification accuracy on 50 emails | 3 | P3-M1/M3 | Eval harness (§7) |
| Every non-spam ticket has a non-empty draft on open | 4 | P4-M2 | E2E + spot check |
| Notion edit reflected in drafts ≤15 min | 4 | P4-M1 | KB sync timing test |
| Sender in HubSpot → panel filled (company/phone/role/location) | 5 | P5-M2 | Open a known contact's conversation |
| Sender not in HubSpot → "Not in HubSpot" (email still shown) | 5 | P5-M2 | Manual + `null` unit test |

---

## 10. Immediate next actions (to start Phase 0 → Phase 1)

1. **Decide the EU region** (Open Q#4) **before** provisioning Data Connect — it's the first Phase 0 step and the
   hardest to change later.
2. **Phase 0 (P0-M1…M5):** stand up the Firebase project + region, provision Data Connect and deploy the
   Ticket/TicketReply schema, define the core operations + regenerate the SDK, get the deploy pipeline live, and
   verify the walking skeleton (a seed ticket round-trips DB → deployed UI).
3. **Confirm Gmail admin approval** (Open Q#1) and that we can **widen the OAuth scope to send** (AD-5) — the one
   thing that can block both ingestion and replies once Phase 1 starts.
4. Then walk P1-M1 → P1-M5 in order; ingestion (P1-M1) is the Phase 1 critical path — everything else reads what it
   writes.

> Phases 2–5 stay at this planning depth until Phase 1 ships; tighten each one's milestones when you start it.
> (Phase 5 already has step-level detail in [HUBSPOT_CONTACT_ENRICHMENT.md](HUBSPOT_CONTACT_ENRICHMENT.md) and can
> slot in any time after Phase 1.)
