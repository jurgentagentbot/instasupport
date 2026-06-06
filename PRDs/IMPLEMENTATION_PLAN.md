# Instaclause Support Hub — Implementation Plan

**Companion to:** [PRD.md](PRD.md)
**Status:** Draft for review
**Author:** Claude (planning pass)
**Date:** 2026-06-05
**Scope:** Phase 1 (MVP) — the P0 requirements. Phase 2/3 hooks are noted but not built.

---

## 0. How to read this plan

The PRD describes *what* to build. This plan describes *how*, in build order, with the architectural
decisions resolved and the non-obvious integration gotchas called out. It is organized as:

1. **Architecture decisions** (AD-1…AD-7) — the load-bearing choices everything else depends on.
2. **System data flow** — one diagram of how a single email moves through the system.
3. **The Data Connect operations contract** — the GraphQL queries/mutations that are the integration seam.
4. **Milestones M0…M8** — the actual build sequence, with dependencies and per-milestone "done" checks.
5. **Per-workflow build detail** — node-level notes for each of the four n8n workflows.
6. **Frontend build detail.**
7. **Security & auth.**
8. **Testing**, including the classification eval harness.
9. **Risk register & open-question gating.**
10. **Acceptance-criteria traceability matrix.**

> ⚠️ **Versioning note.** Firebase Data Connect (and its Postgres "SQL Connect" surface) is recent and its
> GraphQL operation syntax shifts between releases. Every Data Connect snippet below is *shape-accurate but
> not copy-paste-final* — confirm against the version pinned at project start. The architecture does not depend
> on exact syntax; only the operation definitions in `dataconnect/` do.

---

## 1. Architecture decisions

### AD-0 — System of record is SQL (Data Connect / Postgres), not Firestore

**Decision:** Firebase Data Connect (Cloud SQL for PostgreSQL) is the database — not Firestore. Everything below
builds on this.

**Why SQL/Data Connect fits this app specifically:**
- **The data is inherently relational.** A ticket has a draft, has replies, has a classification and status. The two
  queue views filter by *category + status*, and the detail screen joins *ticket + latest draft + replies + citations*.
  That "combine these linked records and filter them" work is exactly what SQL databases are built for. In Firestore
  you'd hand-assemble those joins in code and pre-build an index for every filter combination — more plumbing, more ways
  to get it subtly wrong.
- **The AI search (RAG) leans on it.** The heart of the draft feature is "find the most relevant knowledge-base
  snippets" using vector search (the math that measures how similar two pieces of text are). Postgres has a mature,
  widely-used tool for this (`pgvector`) built right into the same database — which is exactly what the schema already
  uses. Firestore can do vector search now too, but it's newer and more constrained. For a search-driven feature, the
  proven path matters.
- **Direct SQL access is itself a feature.** Querying the data directly with SQL is genuinely useful: ad-hoc reporting
  ("how many legal tickets last month?"), debugging, exports, future analytics. Switching to Firestore would take that
  away entirely — there is no SQL in Firestore.
- **It's already built around this.** The schema, queries, mutations, and the claim-safety logic are all written for
  SQL. Moving to Firestore means redesigning the data model and rewriting that work — for a database that fits less
  well. (Listed last on purpose: SQL would be the recommendation even on a blank slate; the existing work just makes
  switching even less appealing.)

**Trade-off accepted:** Postgres has no Firestore-style realtime listeners; freshness comes from short-interval polling
instead (see AD-3). Acceptable at 20–100 emails/week.

### AD-1 — A thin trusted API layer sits between the outside world and Data Connect

**Why:** Data Connect queries/mutations are not issued ad hoc by clients — they are *deployed server-side* and
invoked via generated SDKs ([admin SDK docs](https://firebase.google.com/docs/data-connect/generate-admin-sdk)).
n8n is an external SaaS; it must not hold a GCP service account, and it cannot "just query Postgres."

**Decision:** All privileged data access goes through **Next.js Route Handlers** (`app/api/*`, App Router) running on
**Firebase App Hosting**, using the **Data Connect generated Admin SDK** with a Firebase service account. This single backend is the
only thing that talks to Data Connect with elevated rights.

- **Browser → data:** the Next.js client uses the **generated Data Connect Web SDK** for *user-scoped reads*
  (queue lists, ticket detail) under an `@auth(level: USER)` policy. Privileged writes go through API routes.
- **n8n → data:** n8n calls our API routes over HTTPS with an HMAC/shared-secret header. The route verifies the
  secret, runs the admin operation, returns JSON. n8n never sees GCP credentials.

```
                ┌────────────────────────────────────────────┐
   browser ────▶│ Next.js (Firebase App Hosting)              │
  (Firebase     │  • client: Data Connect Web SDK  (USER auth)│──┐
   Auth user)   │  • server: app/api/* Route Handlers          │  │  Admin SDK
                │            └─ Data Connect Admin SDK          │  │ (service acct)
                └────────────────────────────────────────────┘  ▼
   n8n  ──HMAC──────────────▶  app/api/internal/*  ────────▶  Firebase Data Connect
  (4 workflows)                                                (Cloud SQL Postgres + pgvector)
```

**Alternative considered:** Firebase Cloud Functions as the backend instead of Next.js routes. Rejected for Phase 1
to keep one deployable (Firebase App Hosting) and one language/runtime. Revisit if we adopt Data Connect **event triggers**
(see AD-2), which are Cloud-Functions-native.

### AD-2 — Ticket-created → draft-generation is chained, not polled

**Why:** The PRD offers "polled by n8n or triggered via HTTP." Polling Data Connect from n8n means a generic
HTTP-poll loop against our API — extra latency and load, and it fights the "draft ready when the agent opens it" goal.

**Decision:** **Workflow 1 chains directly into Workflow 2.** After Workflow 1's create-ticket API call returns the
new ticket id, if `classification != spam_or_other`, Workflow 1 makes an HTTP call to Workflow 2's webhook with that
id. No polling, no race on "is the ticket there yet."

**Future option:** Data Connect **event triggers** (GA'd Nov 2025) can fire a Cloud Function on `Ticket` insert,
which calls Workflow 2 — this decouples drafting from the ingestion workflow. Adopt in Phase 2 if we move ticket
creation off n8n.

### AD-3 — The shared queue is "fresh via polling + correct via DB-level CAS," not live sockets

**Why:** This is the single biggest behavioral difference from the original Firestore framing. Data Connect is
Postgres — there are **no Firestore-style realtime listeners.** The acceptance criterion *"two agents see the same
state; claiming prevents double-send"* must be satisfied without push.

**Decision (two independent mechanisms):**
- **Freshness (best-effort):** the queue and ticket views use **TanStack Query (React Query)** with a short
  `refetchInterval` (~10–15 s) + `refetchOnWindowFocus`. Two agents converge within one interval. Cheap, good enough
  for a 20–100-emails/week volume.
- **Correctness (authoritative):** **claim and send are gated by an atomic conditional update in Postgres**, not by
  what the UI shows. `claimTicket` updates only rows where `status = 'open'`; if 0 rows change, the claim lost the
  race and the UI tells the agent "already claimed by X." Send refuses unless the ticket is `claimed` by the caller
  and not yet `resolved`. The DB is the source of truth; the UI is a cache.

### AD-4 — Replies send from support@ as a shared identity (recommend; gated by Open Q#4)

**Decision (default):** the n8n Gmail node authenticates as **support@instaclause.com** (shared mailbox OAuth, or a
service account with domain-wide delegation). Replies set `threadId` + `In-Reply-To`/`References` headers so they
thread correctly and appear to the customer as coming from support@. If Open Q#4 instead says "send as the
individual agent," each agent needs delegated send-as on support@ and we pass the agent identity through — a larger
auth lift, so we need the answer **before** building Workflow 3.

### AD-5 — Embeddings: keep OpenAI `text-embedding-3-small` (1536-dim) per PRD; flag the native alternative

**Why it matters:** Workflow 2 (embed the ticket) and Workflow 4 (embed KB chunks) **must use the identical model
and dimensionality** or cosine/L2 distances are meaningless. The `Vector(1536)` schema is locked to a 1536-dim model.

**Decision:** Use OpenAI `text-embedding-3-small` in both workflows, exactly as the PRD specifies.
**Flagged alternative:** Data Connect's native **`_embed` server value** generates embeddings via Vertex AI inside
the database, removing the OpenAI dependency and the cross-workflow dimension-drift risk — but it changes dimensions
(Vertex `text-embedding-004` is 768-dim, so the schema becomes `Vector(768)`) and ties us to Vertex. Worth a 30-min
spike before M3; not on the critical path.

### AD-6 — Idempotency everywhere external systems meet the DB

Gmail polling can re-deliver; n8n can retry; webhooks can fire twice. Therefore:
- **Ticket creation** is keyed on `gmailMessageId` (unique). Re-ingesting the same message is a no-op upsert, not a
  duplicate ticket.
- **Reply send** is guarded by the `status != 'resolved'` precondition + the claim check, so a double-fired send
  webhook cannot send twice.
- **KB upsert** deletes-then-inserts chunks per `notionPageId` so a shrunk/edited page never leaves stale chunks.

### AD-7 — Monorepo, one repo, three deployables' worth of config

```
instasupport/
├── PRDs/                      # PRD.md, IMPLEMENTATION_PLAN.md
├── app/                       # Next.js App Router (UI + API routes)
│   ├── (auth)/                # login, auth guard
│   ├── queues/                # product-support & legal queue views
│   ├── tickets/[id]/          # ticket detail + draft editor
│   └── api/
│       └── internal/          # HMAC-protected endpoints called by n8n
│           ├── tickets/route.ts        # create / update / claim
│           ├── drafts/route.ts         # write draft + citations
│           ├── kb/route.ts             # upsert / delete chunks
│           └── send/route.ts           # frontend → orchestrates Workflow 3
├── dataconnect/               # Data Connect schema + operations (the contract)
│   ├── schema/schema.gql
│   └── connector/
│       ├── queries.gql
│       └── mutations.gql
├── lib/
│   ├── dataconnect-admin.ts   # admin SDK client (service account)
│   ├── dataconnect-client.ts  # generated web SDK wrapper
│   └── auth.ts                # Firebase Auth + @instaclause.com guard
├── eval/                      # classification accuracy harness + 50-email test set
└── n8n/                       # exported workflow JSON (version-controlled)
```

n8n workflows live in n8n Cloud but their **exported JSON is committed** under `n8n/` so they're reviewable and
restorable.

---

## 2. System data flow (one inbound email, end to end)

```
1. Customer emails support@instaclause.com
2. [W1] n8n Gmail Trigger picks it up (≤60s)  ──▶  parse sender/subject/body/threadId/attachments
3. [W1] Gemini (gemini-2.0-flash) + Structured Output Parser → {label, confidence, reasoning}
4. [W1] POST /api/internal/tickets  (HMAC)  ──▶  createTicket mutation (idempotent on gmailMessageId)
5. [W1] if label != spam_or_other → POST Workflow-2 webhook { ticketId }
6. [W2] OpenAI embed(ticket body) → searchKbChunks(vector, k=6) → top KB chunks
7. [W2] Gemini (gemini-2.5-pro) with KB context → draft + cited Notion pages
8. [W2] POST /api/internal/drafts  ──▶  createDraft mutation (draft + sourceNotionPages)
9. Agent opens the queue (React Query poll) → sees ticket + confidence; opens detail → sees draft + citations
10. Agent claims (claimTicket CAS) → edits draft → clicks Send
11. [frontend] POST /api/internal/send → verifies Firebase session + claim → calls [W3] webhook
12. [W3] Gmail reply in-thread as support@ → markResolved mutation → record feedback signal
13. Customer receives reply in the same thread (≤30s); ticket shows resolved
```

KB stays current independently:

```
[W4] every 15 min + on Notion page-update webhook → fetch changed pages → chunk → OpenAI embed
     → POST /api/internal/kb → deleteChunksByPage + insertMany (upsert) into KbChunk
```

---

## 3. The Data Connect operations contract

Everything else is glued to these. Define them in `dataconnect/connector/` and **regenerate both the Web SDK and the
Admin SDK whenever they change** (deployed operations + SDKs must stay in lockstep —
[admin SDK regeneration note](https://firebase.google.com/docs/data-connect/generate-admin-sdk)). Auth levels are the
Data Connect `@auth` policy applied to each operation.

| Operation | Type | Caller | Auth | Purpose |
|---|---|---|---|---|
| `listTicketsByQueue(classification, statuses, limit, offset)` | query | browser | USER | Queue views; filter by `legal`/`product_support` + status |
| `getTicket(id)` | query | browser | USER | Detail view: ticket + latest draft + replies (joined) |
| `searchKbChunks(embedding, k)` | query | API (admin) | NO_ACCESS (server-only) | RAG retrieval via `embedding_similarity(compare:, method: COSINE, limit: k)` |
| `createTicket(...)` | mutation | API (admin) | server | Idempotent insert keyed on `gmailMessageId` |
| `updateClassification(id, label, confidence)` | mutation | API + browser | USER/server | Re-classify from UI; also W1 writes initial label |
| `claimTicket(id, uid)` | mutation | API (admin) | server | **CAS:** `updateMany(where:{id, status:"open"}, data:{status:"claimed", claimedBy:uid})`; returns affected count |
| `createDraft(ticketId, body, sourceNotionPages, model)` | mutation | API (admin) | server | W2 writes the draft + citations |
| `createReplyAndResolve(ticketId, body, sentBy, gmailMessageId, draftUsed, draftEdited)` | mutation | API (admin) | server | W3: insert reply + flip status to `resolved` (guarded on not-already-resolved) |
| `archiveTicket(id)` | mutation | API (admin) | server | Spam auto-archive (P1) |
| `deleteChunksByPage(notionPageId)` + `insertKbChunks(rows)` | mutations | API (admin) | server | W4 upsert-by-page |

**Claim CAS detail** (the correctness lynchpin): `claimTicket` must use a *filtered* update (`updateMany` with a
`status = "open"` predicate) and return the number of rows changed. The API route interprets `count === 0` as "claim
lost / already claimed" and surfaces a 409 to the UI. Do **not** implement claim as read-then-write — that reintroduces
the race.

---

## 4. Milestones (build sequence)

Dependencies are real; the PRD's day-by-day is optimistic about ordering (e.g., RAG drafting can't be tested before the
KB sync + vector op exist, and classification accuracy can't be validated before the 50-email test set is sourced).
Below, work is grouped into milestones with explicit prerequisites, then mapped back onto the 2-week calendar with
honest parallel tracks.

### Track map (what can run in parallel)

- **Track A — Platform** (M0→M1→M2): Firebase, Data Connect schema/ops, Auth, Next.js + API layer. *Critical path.*
- **Track B — Automation** (M3→M4→M5): the four n8n workflows. Depends on the API layer (M2) existing.
- **Track C — Content/Ops** (runs Day 1): non-engineering — answer Open Qs, source KB docs (#3, #7), build the
  50-email labeled test set (#3), confirm Gmail admin approval (#2), send identity (#4), data residency (#5).
  **This is a hard dependency for M6 acceptance and must start immediately.**
- **Track D — Frontend** (M6): UI. Depends on the Web SDK from M1 and operations from M2.

### M0 — Foundations (prereq: Open Qs #2, #5, #8 answered)
- Create Firebase project in the **EU region** (`europe-west3`) pending Open Q#5; provision Data Connect (Cloud SQL
  Postgres). Run the automatic quickstart; confirm the PGlite local emulator works.
- Scaffold Next.js 14 (App Router) + TypeScript + Tailwind + TanStack Query.
- Stand up the repo structure (AD-7), commit, wire CI (typecheck/lint) + Firebase App Hosting preview deploys.
- **Done when:** `firebase deploy --only dataconnect` succeeds against an empty schema; Next.js app deploys to a Firebase App Hosting
  preview URL.

### M1 — Schema, Auth, generated SDKs (prereq: M0)
- Translate the PRD data model into `dataconnect/schema/schema.gql`; add the **unique constraint on
  `Ticket.gmailMessageId`** (AD-6) and the pgvector index on `KbChunk.embedding`.
- Configure **Firebase Auth + Google OAuth**, restrict to `@instaclause.com` (hosted-domain `hd` param + a server-side
  email-domain check in `lib/auth.ts`; do not rely on the client hint alone).
- Generate the **Web SDK** and **Admin SDK**.
- **Done when:** a non-@instaclause.com Google account is rejected (P0 Auth acceptance); a signed-in user can call a
  trivial USER-level query through the Web SDK.

### M2 — The Data Connect operations + API layer (prereq: M1) — *the integration seam*
- Author every operation in §3; deploy them; regenerate SDKs.
- Build the HMAC-protected `app/api/internal/*` routes that wrap the admin operations (`tickets`, `drafts`, `kb`,
  `send`). Each verifies the shared secret, validates input (zod), calls the admin SDK, returns JSON.
- Implement the **claim CAS** and **send guard** semantics here, with unit tests for the race (two concurrent claims →
  exactly one 200, one 409).
- **Done when:** Postman/curl can create a ticket, write a draft, claim (and lose a claim), and the KB upsert round-trips.

### M3 — Workflow 4: Notion → KB vector store (prereq: M2 + Open Q#7 Notion DB exists)
- Built **before** Workflow 2 because RAG drafting needs a populated vector store to retrieve from.
- See §5.4. Seed the KB with whatever launch docs Track C has sourced.
- **Done when:** editing a Notion page changes `KbChunk` rows within 15 min; `searchKbChunks` returns sensible
  top-k for a hand-written query (P0 KB acceptance).

### M4 — Workflow 1: ingestion + triage (prereq: M2 + Open Q#2 Gmail access + Open Q#4 identity)
- See §5.1. Gmail Trigger → parse → Gemini classify (Structured Output Parser) → `createTicket` → chain to W2.
- **Done when:** a test email becomes a ticket in the DB within 60 s with a label + confidence (P0 Ingestion +
  Classification acceptance, accuracy validated separately in M7).

### M5 — Workflow 2 + Workflow 3: drafting + sending (prereq: M3, M4)
- **W2** (§5.2): embed → `searchKbChunks` → Gemini `gemini-2.5-pro` draft → `createDraft` with citations.
- **W3** (§5.3): frontend `send` route → Gmail in-thread reply → `createReplyAndResolve` → feedback signal.
- **Done when:** every non-spam ticket has a non-empty draft on open (P0 Draft acceptance); a sent reply lands in the
  customer inbox + Gmail Sent within 30 s and the ticket flips to resolved (P0 Reply acceptance).

### M6 — Frontend (prereq: M2 Web SDK; can start in parallel with M3–M5 using seeded data)
- See §6. Two queue views, ticket detail with draft editor, claim/send/resolve/re-classify, citations panel,
  confidence display.
- **Done when:** two logged-in agents on the same ticket converge within a poll interval and cannot double-send
  (P0 Queue acceptance) — verified with the M2 CAS.

### M7 — End-to-end + classification accuracy validation (prereq: M3–M6 + Track C test set)
- Run the **eval harness** (§8) over the 50 labeled emails; confirm ≥90% accuracy; tune the prompt/threshold if short.
- Full happy-path E2E: real email in → draft → claim → edit → send → resolved, in the EU project.
- **Done when:** accuracy target met and the E2E acceptance criteria all pass.

### M8 — Internal launch (prereq: M7)
- Onboard all employees via Google SSO; designate legal reviewers (Open Q#1); brief agents; turn on Workflow 4
  schedule; monitor the first day's queue.
- Wire P1 quick wins if time: spam auto-archive (`confidence > 0.95 → archiveTicket`), SLA badge.

### Calendar mapping (honest version of the PRD's 2 weeks)

| Days | Critical path (Track A/B/D) | In parallel (Track C) |
|---|---|---|
| 1–2 | M0 + start M1 | **Start Day 1:** Open Qs, source KB docs, build 50-email test set, Gmail admin approval |
| 3–4 | M1 done, M2 (ops + API layer) | KB docs finalized in Notion |
| 5–6 | M2 done; M3 (Workflow 4) | Test set labeled & frozen |
| 7–8 | M4 (Workflow 1) + start M6 (UI on seeded data) | Legal reviewers confirmed |
| 9–10 | M5 (Workflows 2 & 3) | — |
| 11–12 | M6 UI complete; integrate W3 send | — |
| 13 | M7 E2E + accuracy validation | — |
| 14 | M8 launch | — |

> **Honest risk on the 2 weeks:** the timeline holds **only if Track C lands by Day 5.** No KB docs → no RAG to test;
> no labeled test set → the ≥90% acceptance criterion is unverifiable. These are the real schedule risks, not the code.

---

## 5. Per-workflow build detail

### 5.1 Workflow 1 — Email Ingestion & Triage
- **Trigger:** Gmail Trigger node, event `Message Received`, poll **Every Minute**. (1-min polling can occasionally
  exceed the 60-s goal; if tighter latency is required, switch to Gmail `users.watch()` → Pub/Sub → n8n webhook. Decide
  here based on observed latency.)
- **Parse:** extract sender name/email, subject, `text` + `html` bodies, `threadId`, `messageId`, attachments
  (store attachment metadata; deferring blob storage to Phase 2 unless Track C says otherwise).
- **Classify:** Google Gemini node (`gemini-2.0-flash`) with the Appendix prompt + a **Structured Output Parser** node
  enforcing `{label, confidence, reasoning}`. Validate `label ∈ enum`, clamp `confidence ∈ [0,1]`.
- **Persist:** `POST /api/internal/tickets` (HMAC) → idempotent `createTicket`.
- **Chain:** if `label != spam_or_other`, `POST` the Workflow-2 webhook with `{ticketId}`. (Spam optionally
  auto-archived if `confidence > 0.95` — P1.)

### 5.2 Workflow 2 — AI Draft Generation
- **Trigger:** Webhook (called by W1) with `{ticketId}`.
- **Fetch ticket:** `GET /api/internal/tickets?id=` (or pass the body inline from W1 to save a round-trip).
- **Embed:** OpenAI `text-embedding-3-small` on the ticket subject+body.
- **Retrieve:** `POST /api/internal/kb/search` → `searchKbChunks(embedding, k=6)`.
- **Draft:** Google Gemini node (`gemini-2.5-pro`) with retrieved chunks as context; instruct it to cite which chunks
  it used and to abstain/hedge when context is thin (avoid hallucinated policy).
- **Persist:** `POST /api/internal/drafts` → `createDraft` with `sourceNotionPages` JSON (page_id, title, url) for the
  citations panel.

### 5.3 Workflow 3 — Reply Sending
- **Trigger:** Webhook called by `/api/internal/send` (which has *already* verified the Firebase session and the claim).
- **Send:** Gmail node, reply-in-thread as support@ (AD-4): set `threadId`, `In-Reply-To`/`References`.
- **Persist:** `POST /api/internal/tickets` → `createReplyAndResolve` (insert reply, set `resolved`, write the
  feedback signal `used_as_is | edited | discarded` computed by diffing sent body vs. the stored draft — Phase 2 fuel,
  cheap to capture now).
- **Guards:** refuse if ticket already `resolved` or not claimed by the caller (AD-3/AD-6).

### 5.4 Workflow 4 — Notion KB Sync
- **Trigger:** Schedule (15 min) **+** Notion page-update webhook (incremental).
- **Fetch:** Notion node — list pages in the Support KB database changed since last sync (track a watermark);
  fetch block content; convert to markdown.
- **Chunk:** ~500–800 tokens with ~10% overlap; carry `notionPageId`, `notionPageTitle`, `notionPageUrl` on each chunk.
- **Embed:** OpenAI `text-embedding-3-small` (must match W2 — AD-5).
- **Upsert:** `POST /api/internal/kb` → `deleteChunksByPage(notionPageId)` then `insertKbChunks(rows)` (AD-6, prevents
  stale chunks). Archived Notion pages → delete their chunks.

---

## 6. Frontend build detail
- **Stack:** Next.js App Router, Tailwind, TanStack Query, generated Data Connect Web SDK, Firebase Auth SDK.
- **Auth gate:** server-side check that `email.endsWith('@instaclause.com')`; legal queue visibility gated on the
  legal-reviewer set (Open Q#1) via a custom claim or an allowlist table.
- **Queue views** (`/queues/product-support`, `/queues/legal`): `listTicketsByQueue`, columns = sender, subject,
  received, **confidence chip** (color-scaled), status. `refetchInterval: 12_000` + focus refetch (AD-3).
- **Ticket detail** (`/tickets/[id]`): `getTicket` → full thread, classification + confidence, **editable draft
  textarea** pre-filled from the latest `TicketDraft`, **citations panel** (clickable Notion links from
  `sourceNotionPages`), action bar: Claim / Send / Mark resolved / Re-classify.
- **Claim UX:** optimistic claim; on 409 from the CAS, revert and toast "Claimed by {name}."
- **Send UX:** disabled unless claimed-by-me; on click → `/api/internal/send`; optimistic "Sending…"; on success the
  ticket moves to resolved and the feedback signal (used_as_is/edited/discarded) is derived from the textarea diff.

---

## 7. Security & auth
- **Domain restriction (defense in depth):** OAuth `hd=instaclause.com` *and* a server-side email-domain assertion on
  every API route and SSR load. The client hint is spoofable; the server check is authoritative (P0 Auth acceptance).
- **n8n ↔ API:** HMAC signature (shared secret in n8n credentials + Firebase App Hosting secrets) on every `/api/internal/*` call;
  reject on mismatch or stale timestamp (replay guard).
- **Service account:** least-privilege Data Connect admin credentials in Firebase App Hosting secrets only; never in n8n or the client
  bundle.
- **Secrets inventory:** Gemini API key, OpenAI API key, Notion integration token, Gmail OAuth (support@), Firebase
  service account, n8n↔API HMAC secret, Firebase Auth web config. Map: *n8n holds* the AI/Notion/Gmail/HMAC creds;
  *Firebase App Hosting holds* the service account + HMAC + Auth config.
- **LLM trust boundary:** treat Gemini output as untrusted — validate the classification JSON against the enum, and
  never let draft text trigger a send (human-in-the-loop is the control, per Goal #4).
- **PII/residency:** EU region for Data Connect (Open Q#5); note that Gemini/OpenAI calls leave the EU unless
  EU-resident endpoints are configured — flag for legal sign-off before go-live.

---

## 8. Testing

### Classification eval harness (`eval/`) — gates the ≥90% acceptance criterion
- Input: the 50 labeled historic emails (Open Q#3), CSV `{subject, body, gold_label}`.
- Script: runs each through the exact production classification prompt against `gemini-2.0-flash`, computes overall
  accuracy + a 3×3 confusion matrix + lists every miss with the model's `reasoning`.
- Output: pass/fail at the 90% bar; the confusion matrix tells us whether misses cluster (e.g., legal↔product
  boundary) so we tune the prompt rather than guess. Re-runnable in CI so prompt edits don't regress accuracy.

### Other testing
- **Unit:** API routes (claim CAS race, send guard, HMAC verify, idempotent create) — the correctness-critical code.
- **Integration:** each workflow against the local Data Connect emulator with fixture payloads.
- **E2E (M7):** real email → resolved, timed against the 60-s and 30-s SLAs.
- **Manual QA:** the gstack `/qa` browser flow over the queue/detail/send UI before launch.

---

## 9. Risk register & open-question gating

| Risk / unknown | Impact | Gates | Mitigation |
|---|---|---|---|
| **No labeled test set** (Open Q#3) | Can't verify 90% accuracy → can't sign off triage | M7 | Track C builds it Day 1–5; freeze before M4 |
| **No KB docs at launch** (Open Q#3/#7) | RAG retrieves nothing → empty/weak drafts | M3, M5 | Seed minimum viable KB (top FAQs + key policies) before M3 |
| **Gmail admin approval** (Open Q#2) | Can't ingest or send | M4 | Confirm Day 1; OAuth consent + scopes for support@ |
| **Send identity undecided** (Open Q#4) | Reworks Workflow 3 auth | M5 | Need answer before M5; default = shared support@ (AD-4) |
| **Data residency** (Open Q#5) | Wrong region = migration later | M0 | Default `europe-west3`; confirm before provisioning |
| **Data Connect syntax drift** | Operation snippets may not be literal | M2 | Pin version; treat §3 as shape, verify at build |
| **Polling latency >60 s** | Misses Ingestion SLA | M4 | Measure; escalate to `watch()`+Pub/Sub if needed |
| **No realtime push** (AD-3) | Agents see stale queue briefly | M6 | Poll + authoritative claim CAS; acceptable at this volume |
| **Embedding model drift** between W2/W4 (AD-5) | Garbage retrieval | M3/M5 | Single shared config; or native `_embed` |
| **GraphQL schema-first comfort** (Open Q#8) | Team velocity | M1 | Confirm Day 1; pair on first operations |

---

## 10. Acceptance-criteria traceability

| PRD P0 acceptance criterion | Delivered by | Verified how |
|---|---|---|
| Test email → ticket in UI ≤60 s | M4 + M6 | E2E timing in M7 |
| ≥90% classification accuracy on 50 emails | M4 + M7 | Eval harness (§8) |
| Every non-spam ticket has a non-empty draft on open | M5 | E2E + spot check in M7 |
| Two agents see same state; claim prevents double-send | M2 (CAS) + M6 | Concurrent-claim unit test + manual two-browser QA |
| Sent reply in customer inbox + Sent folder ≤30 s | M5 | E2E timing in M7 |
| Non-@instaclause.com account cannot access | M1 | Auth rejection test |
| Notion edit reflected in drafts ≤15 min | M3 | KB sync timing test |

---

## 11. Immediate next actions

1. **Track C, today:** get answers to Open Qs #1, #2, #4, #5, #7; start assembling the 50-email labeled test set and the
   launch KB docs. *(These, not the code, are the schedule's long pole.)*
2. **M0:** provision the Firebase project in the chosen EU region and run the Data Connect quickstart.
3. **Decide AD-5** (OpenAI vs. native `_embed`) with a 30-min spike before M3.
4. Confirm Open Q#8 (GraphQL schema-first comfort) with whoever owns `dataconnect/`.

> When you're ready to build, M0→M2 (platform + the operations contract) is the critical path — everything else hangs
> off the operations in §3. I'd start there.
