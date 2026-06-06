# Instaclause Support Hub — Phase 0 & Phase 1 Implementation Plan

**Companion to:** [PRD.md](PRD.md)
**Full all-phases plan:** [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md) (Phases 2–5 live there)
**Status:** Draft for review
**Author:** Claude (planning pass)
**Date:** 2026-06-06
**Scope:** **Only Phase 0 (Foundation) and Phase 1 (the classic inbox).** This is the
near-term build doc. It is written against the **actual code as it stands today**, not
the PRD's "what's wired up" description — because the repo is well ahead of that
description, and the worst thing a plan can do is tell you to build things you already
have.

---

## 0. How to read this plan

The PRD says *what* to build (Phase 0 = the foundation, Phase 1 = the inbox). This doc
says *how*, and — most importantly — *what's already done so you don't redo it*.

Order:
1. **Reality check** — what actually exists today, with a map. Read this first.
2. **The gap list** — the honest difference between "today" and "Phase 1 shipped".
3. **Phase 0 — finish the foundation** (it's ~80% there).
4. **Phase 1 — the real remaining work** (only the gaps).
5. **Data Connect changes** (the exact schema + operation diffs needed).
6. **Decisions & gotchas** that bite Phase 0/1 specifically.
7. **Testing**, **risks/open questions**, and a **sequenced next-actions** list + calendar.

> Throughout: ✅ = done, ⚠️ = partly done / deviates from the PRD, ❌ = not built yet.

> ⚠️ **Data Connect version note** (carried from the full plan): Data Connect's GraphQL
> syntax shifts between releases. Treat every snippet here as *shape-accurate, not
> copy-paste-final* — confirm against the version pinned in the repo.

---

## 1. Reality check — where we actually are today

The team has been building **local-first**: everything runs against the **free local
Data Connect emulator** (a Postgres stand-in on your Mac), with `.env.local` pointing the
app at it. That's a deliberate, sensible choice — it just means "the cloud is set up and
deployed" is the part that's still unproven.

```
                    WHAT EXISTS TODAY  (local-first, on the emulator)
                    ════════════════════════════════════════════════

  Gmail (development@)            Next.js app (running locally)              Browser
  read-only OAuth ✅              ─────────────────────────────             ───────
        │
        │   manual "Sync inbox → tickets" click   (no 60s schedule ❌)
        ▼
  ┌───────────────┐  fetchInboxTickets   ┌─────────────────────────┐
  │  lib/gmail.ts │ ───────read─────────►│ POST /api/tickets/sync  │
  │ (read-only)   │                      │   (temporary stand-in)  │
  └───────────────┘                      └────────────┬────────────┘
                                                       │ createTicketFromEmail()
                                                       │ idempotent on MESSAGE id ⚠️
                                                       ▼
   ┌──────────────────────────────┐  adminGraphql   ┌──────────────────────────────┐
   │  Data Connect EMULATOR  ✅    │◄───────────────►│  inbox UI  ✅                │
   │  (PGlite, on your machine)    │  GET /api/      │  app/page.tsx                │
   │  Ticket / TicketReply /       │     tickets     │   • reads tickets from DB ✅ │
   │  TicketDraft / KbChunk  ✅    │  listTickets()  │   • sort newest/oldest ✅    │
   │  ── but no `isRead` column ❌ │                 │   • read/unread filter ⚠️    │
   └──────────────────────────────┘                 │   • claim ticket ✅ (a P2    │
        ▲                                            │     feature, built early)    │
        │ Cloud SQL instance is configured           │   • thread shows 1 msg ⚠️    │
        │ (instasupport-fdc, europe-west1 ✅)        │   • reply box (can't send ❌)│
        │ BUT deploy-to-cloud + deploy-on-push       └──────────────────────────────┘
        └─ are UNVERIFIED ❌
```

### 1a. Foundation (Phase 0) — what's already in place

| Piece | State | Evidence |
|---|---|---|
| Firebase project | ✅ `instasupport-app-development` | `.firebaserc`, `firebase.json` |
| App Hosting backend configured | ✅ (deploy-on-push unverified) | `firebase.json` `apphosting.backendId`, `apphosting.yaml` |
| Data Connect service + Cloud SQL | ✅ `serviceId: instasupport`, instance `instasupport-fdc` | `dataconnect/dataconnect.yaml` |
| **EU region chosen** | ✅ `europe-west1` (answers most of Open Q#4) | `dataconnect/dataconnect.yaml` |
| Local emulator | ✅ wired + used by default | `firebase.json` emulators, `.env.local` `DATA_CONNECT_EMULATOR_HOST` |
| DB schema | ✅ defined (4 tables) | `dataconnect/schema/schema.gql` |
| Generated SDK | ✅ present | `src/dataconnect-generated/` |
| Server DB access | ✅ admin SDK + `adminGraphql()` helper | `lib/dataconnect-admin.ts`, `lib/tickets.ts` |
| Node pinned / secrets layout | ✅ `.nvmrc`, `.secrets/{oauth-client,token}.json` | repo root |
| Internal-route secret gate | ✅ `INTERNAL_API_SECRET` pattern | `app/api/internal/tickets/route.ts` |

**So Phase 0 is mostly done — locally.** What's genuinely left is (a) one schema gap
(`isRead`, see §1c) and (b) proving it all in the **cloud**: deploy the schema to the real
Cloud SQL, get deploy-on-push working, and run one end-to-end "walking skeleton" test
against the deployed app.

### 1b. Inbox (Phase 1) — what's already in place

- ✅ **Queue reads from the database.** `app/page.tsx` → `GET /api/tickets` →
  `listTickets()` → `ticketToConversation()`. The PRD lists "switch the inbox from live
  Gmail to the DB" as work; **it's already done.**
- ✅ **Ingestion (as a manual stand-in).** The "Sync inbox → tickets" button calls
  `POST /api/tickets/sync`, which reads Gmail and upserts tickets. Idempotent, so clicking
  it repeatedly is safe.
- ✅ **A secret-gated internal doorway** (`/api/internal/tickets`) for `create` + `claim`.
- ✅ **Claim** (atomic compare-and-set on `status="open"`) — note this is a **Phase 2**
  feature in the PRD, already built early.
- ✅ **Sort** (newest/oldest) and the **rail views** + read/unread filter *controls* exist
  in the UI.
- ✅ **Honest field mapping** — unknown fields (phone, company, location) render blank, not
  invented.

### 1c. The deviations worth knowing (⚠️)

These are places where the running code differs from the PRD's Phase 1 description. None
are bugs exactly — they're "decided differently or not finished yet" — but they shape the
work below.

1. **One ticket per *message*, not per *thread*.** `gmailMessageId` is the unique key
   (`schema.gql:8`) and `createTicketFromEmail` checks by message id. The PRD wants **one
   ticket per email thread**, with a customer's follow-up *appended* to the existing
   ticket. Today a follow-up would create a **second ticket**. → fixed in **P1-M4**.
2. **Read/unread isn't real.** There's no `isRead` column, and `ticketToConversation`
   never sets the `unread` field, so the "Unread only" filter does nothing for DB tickets.
   → schema fix in **P0-M1**, behaviour in **P1-M1**.
3. **No reply sending.** There's no `/api/reply`, `lib/gmail.ts` is read-only, and the
   Gmail OAuth scope is `gmail.readonly` (`scripts/authorize.mjs:14`). Sending needs a
   **scope re-consent**. → **P1-M3**.
4. **Detail view shows one message.** `ticketToConversation` builds `msgs` from the single
   `bodyText`; the full conversation (later inbound messages + our sent replies) isn't
   shown. → **P1-M2**.
5. **Resolve / re-open isn't wired.** A combined "reply-and-resolve" mutation exists, but
   there's no plain open⇄resolved toggle. → **P1-M1**.
6. **Server GraphQL is written inline, not via the generated SDK.** `lib/tickets.ts` sends
   raw GraphQL strings through `adminGraphql()` rather than calling the generated connector
   operations. **New Phase 1 server operations should follow that same inline pattern** —
   it's the established style and keeps changes small. (See §5.)

---

## 2. The gap list (today → Phase 1 shipped)

```
  PHASE 0 (foundation)                         PHASE 1 (inbox features)
  ────────────────────                         ────────────────────────
  ❌ add `isRead` to schema + redeploy + regen ❌ read/unread behaviour (mark on open,
  ❌ deploy schema to real Cloud SQL              toggle, wire filter)
  ❌ deploy-on-push (App Hosting) proven       ❌ mark resolved / re-open
  ❌ walking-skeleton test in the cloud        ❌ full thread view (whole conversation)
  ⚠️ legal sign-off on EU region (Q#4)         ❌ reply in-thread (widen scope + send)
                                               ❌ one-ticket-per-thread + append follow-ups
                                               ❌ ~60s scheduled ingestion (replace button)
                                               ❌ end-to-end test + internal soft launch
```

Everything else the PRD lists for Phase 0/1 is already built (§1).

---

## 3. Phase 0 — finish the foundation

Goal: the foundation is **provably standing** — schema complete, deployed to the cloud,
deploy-on-push working, and one test ticket round-trips through the *deployed* app. No
user features here.

### P0-M1 — Complete & redeploy the schema *(prereq: none)*
- Add **`isRead: Boolean! @default(expr: "false")`** to `Ticket` in `schema.gql` (the one
  column Phase 1 needs and the schema is missing).
- Settle the **status vocabulary** explicitly: Phase 1 uses `open` and `resolved`;
  `claimed` and `archived` already exist from early/late work — fine to keep, just document
  that the *default open queue* = "not resolved, not archived".
- Re-deploy the schema to the **emulator** and **regenerate the SDK**.
  > 🪤 **Stale-SDK gotcha** (known issue in this repo): after any schema/operation change you
  > must regenerate the Data Connect SDK, or server calls fail against the old shape. Deploy
  > the schema *before* writing code that reads the new column.
- **Done when:** `isRead` exists in the emulator DB; `firebase deploy --only dataconnect`
  (emulator) succeeds; the app still boots and the queue still loads.

### P0-M2 — Cloud deploy + walking skeleton *(prereq: P0-M1; Open Q#4 legal sign-off)*
- **Decision to make first:** *when* do we leave local-first? Options:
  - **(A) Now (recommended for Phase 0's intent):** provision/confirm the real Cloud SQL,
    deploy the schema to it, and prove the deployed app. This is exactly what the PRD's
    Phase 0 asks for.
  - **(B) Defer cloud to just before the soft launch (P1-M5).** Keep building locally;
    treat P0-M2 as a checklist run later. Lower overhead now, but the cloud stays unproven
    longer (and unproven deploys are where surprises hide).
- Confirm the **EU region** with legal (it's already set to `europe-west1`; just needs the
  Q#4 sign-off), then `firebase deploy --only dataconnect` against the **cloud** instance.
- Make **App Hosting deploy on push** (it's configured; verify a push produces a live
  build), and set `INTERNAL_API_SECRET` in App Hosting secrets (so the ingestion doorway
  isn't open on the public internet — it's only safe-by-locality on localhost).
- **Walking skeleton:** point a deployed instance at the **cloud** DB (remove/override the
  emulator env var), seed **one** test ticket, and confirm it renders in the deployed UI.
- **Done when:** a push deploys a live app; the cloud DB has the Phase 1 schema; one seeded
  ticket is visible in the **deployed** inbox (browser → `/api/tickets` → Cloud SQL).

```
  P0-M2 walking skeleton (the "rails work" proof):

   git push ──► App Hosting build ──► deployed Next.js ──► GET /api/tickets
                                                              │
                                                              ▼
                                        Cloud SQL (europe-west1) ── 1 seeded ticket
                                                              │
   deployed browser  ◄───────────────── renders that ticket ─┘
```

---

## 4. Phase 1 — the real remaining work

Each milestone lists its prerequisite and a "done when" tied to a **PRD acceptance
criterion**. Skipped vs the generic plan because **already done:** queue-from-DB, sort,
the filter controls, ingestion-as-a-button, and claim.

### P1-M1 — Ticket state: read/unread + resolve/re-open *(prereq: P0-M1)*
The smallest, highest-leverage gap — two stored flags the UI already has controls for.
- **Read/unread:** new emails are `isRead=false`; opening a ticket calls a new
  `setTicketRead(id, true)`; add a manual "mark unread" toggle. Map `isRead → unread` in
  `ticketToConversation` so the existing "Unread only" filter finally works.
- **Resolve / re-open:** add `setTicketStatus(id, "resolved" | "open")`; wire a
  Resolve / Re-open button. The default queue hides `resolved`; the "resolved/all" filter
  shows it.
- **Done when:** opening an unread ticket flips it to read and the dot updates; toggling
  restores unread; resolving removes it from the open view and it reappears under the
  resolved filter. *(PRD: Read/Unread + Mark Resolved acceptance.)*

### P1-M2 — Full thread view *(prereq: P1-M1)*
Detail must show the **whole conversation**, oldest → newest, not just the first message.
- **Recommended (Phase-1-cheap):** read the live Gmail thread by `gmailThreadId` (extend
  `lib/gmail.ts` with a `fetchThread(threadId)`), so all inbound messages **and our sent
  replies** appear automatically (they're already in the Gmail thread). No new "messages"
  table needed yet.
- **Alternative (deferred):** store every message in a `TicketMessage` table. Only worth it
  later for offline history / search.
- **Done when:** opening a ticket shows every message in the thread in order. *(PRD: Shared
  Ticket Queue UI — "opening one shows its full thread".)*

### P1-M3 — Reply in-thread *(prereq: P1-M2; Gmail send scope)*
The headline missing feature.
- **Widen the Gmail scope:** re-run `npm run authorize` with a send-capable scope
  (`gmail.send` or `gmail.modify`) instead of `gmail.readonly`. This triggers a **fresh
  Google consent screen** and replaces the token in `.secrets/` — expected, not a bug.
- Add `sendReplyInThread()` to `lib/gmail.ts` (set `threadId` + `In-Reply-To` / `References`
  so the customer sees a normal threaded reply from the support mailbox).
- Build `POST /api/reply` → send via Gmail → record a `TicketReply` (add a plain
  `addReply(...)`; don't reuse the resolve-coupled mutation, since replying ≠ resolving).
- Wire the existing reply box; on success the thread (P1-M2) shows the new reply.
- **Done when:** a sent reply reaches the customer's inbox **and** the mailbox Sent folder
  within ~30s and appears in the ticket thread. *(PRD: Reply to Sender acceptance.)*

### P1-M4 — One ticket per thread + scheduled ingestion *(prereq: P0-M1)*
Fix the threading model and make ingestion automatic.
- **Threading:** change ingestion to find the existing ticket by **`gmailThreadId`** and
  *append* a customer follow-up (bump activity, set `isRead=false`, re-open if it was
  resolved) instead of creating a duplicate.
  > ⚠️ This implies moving the **unique constraint from `gmailMessageId` to `gmailThreadId`**
  > (or checking thread-first before insert). Changing a unique constraint on an existing
  > table is a **migration** — do it deliberately, test on the emulator first.
- **Scheduling:** replace the manual button as the primary path with a ~60s trigger — Cloud
  Scheduler → a secret-protected ingest route in the cloud; an `npm run ingest` script or a
  dev interval locally. Keep the manual button as a handy fallback.
- **Done when:** a test email becomes a ticket within 60s **automatically**; a follow-up on
  the same thread appends (no duplicate) and re-surfaces the ticket as unread. *(PRD:
  Email Ingestion acceptance + idempotency.)*

### P1-M5 — End-to-end + internal soft launch *(prereq: P1-M1…M4)*
- Full happy path on **development@**: email in → ticket (≤60s) → open (marks read) → reply
  (≤30s, threaded) → resolve.
- A `/qa` pass over inbox / detail / reply.
- If you chose deploy option (B) in P0-M2, do the cloud cutover **here**.
- **Done when:** the E2E path passes end to end and the team starts using it internally
  (no login yet — that's Phase 2).

---

## 5. Data Connect changes needed (the exact diff)

**Schema** (`dataconnect/schema/schema.gql`):
- **Add** to `Ticket`: `isRead: Boolean! @default(expr: "false")`  *(P0-M1)*
- **Decide & migrate** the unique key: `gmailMessageId @unique` → uniqueness on
  `gmailThreadId` for the one-ticket-per-thread model  *(P1-M4 — this is a migration)*
- **Leave alone** for Phase 1: `TicketReply.sentBy` stays required and is filled with the
  `CURRENT_AGENT` placeholder (`lib/currentAgent.ts`) until login (Phase 2). Don't churn it.

**Server operations to add** — follow the existing **inline-`adminGraphql`** style in
`lib/tickets.ts` (not the generated connector), to match the codebase:
| New op (inline) | Used by | Milestone |
|---|---|---|
| `setTicketRead(id, isRead)` | mark-on-open + manual toggle | P1-M1 |
| `setTicketStatus(id, status)` | resolve / re-open | P1-M1 |
| `findTicketByThreadId(threadId)` | thread-first idempotency | P1-M4 |
| `appendToThread(...)` (bump/unread/re-open) | follow-up handling | P1-M4 |
| `addReply(ticketId, body, gmailMessageId, sentAt, sentBy)` | record a sent reply | P1-M3 |

> Whenever you touch `dataconnect/connector/*.gql` or the schema, **redeploy + regenerate
> the SDK** (the stale-SDK gotcha). Inline `adminGraphql` queries don't need SDK regen, but
> they *do* need the **schema column to be deployed first**, or they error.

---

## 6. Decisions & gotchas that bite Phase 0/1

(Full rationale for the cross-cutting decisions lives in the all-phases plan's
"Architecture decisions" section; here are only the ones that touch Phase 0/1, plus what's
new since that plan was written.)

- **Server-mediated data access (no client DB SDK).** Already true: the browser only talks
  to `app/api/*`, which use the admin SDK. Phase 2 will just add an auth check in front —
  the data path won't change. *Keep it this way.*
- **Gmail send scope is the one hard external blocker.** Read-only today; reply needs a
  re-consent (P1-M3) and possibly Workspace-admin approval (Open Q#1). Sort this on Day 1.
- **Freshness via polling.** No realtime push from Postgres; the queue refreshes on
  load/action today. A short poll (~12s) + refetch-on-focus can be added with the existing
  TanStack Query dependency if "two agents, live" matters before Phase 2.
- **`INTERNAL_API_SECRET` must be set before any cloud deploy.** Locally it's unset (safe,
  localhost-only). In the cloud, an unset secret means anyone could hit the ingestion
  doorway. This is a P0-M2 checklist item.
- **Local-first vs cloud** is a real fork (P0-M2 options A/B). Decide it explicitly rather
  than drifting — "we'll deploy later" tends to mean "the first real deploy is a surprise".

---

## 7. Testing (Phase 0 & 1)

- **P0-M1:** schema deploys to the emulator; `isRead` present; app boots; queue loads.
- **P0-M2:** push → live deploy; cloud DB has the schema; seeded ticket visible in the
  deployed UI.
- **P1-M1 (unit + manual):** `setTicketRead` / `setTicketStatus` flip the row; filters
  reflect it.
- **P1-M4 (unit — the critical correctness):** same message twice → one ticket; a *new
  message on an existing thread* → **append** (unread + re-open), not a new ticket.
- **P1-M3 (path):** reply sends, lands in Sent + customer inbox, recorded as a
  `TicketReply`, shows in the thread.
- **P1-M5 (E2E):** real email → ticket → read → reply → resolved, timed against the 60s /
  30s SLAs; a `/qa` pass over the three screens.

---

## 8. Risks & open-question gating (Phase 0/1 only)

| Risk / unknown | Impact | Mitigation |
|---|---|---|
| **Gmail scope is read-only** | Can't reply | Re-consent with send scope in P1-M3; expect a fresh Google sign-in |
| **Gmail / Workspace admin approval (Open Q#1)** | Can't ingest or send | Confirm Day 1 |
| **EU region sign-off (Open Q#4)** | Region is set (`europe-west1`); just needs legal OK | Confirm before the cloud schema deploy (P0-M2) |
| **Unique-key migration (msgId → threadId)** | Risky on a populated table | Do on the emulator first; it's a deliberate migration, not an edit |
| **Cloud deploy unproven (local-first)** | First real deploy hides surprises | P0-M2 option A: prove it early |
| **Stale SDK after schema change** | Server calls fail on old shape | Redeploy schema + regenerate SDK on every change |
| **Send identity: shared vs per-agent (Open Q#2)** | Reworks send path | Phase 1 = shared mailbox; per-agent rides on Phase 2 login |
| **After-hours handling (Open Q#3)** | Product policy, not a blocker | Decide; default = left in the queue for next-day triage |

---

## 9. Sequenced next actions

1. **Day 1, in parallel:** (a) confirm Gmail admin approval + that we can widen to a send
   scope (Open Q#1); (b) get legal sign-off on `europe-west1` (Open Q#4).
2. **P0-M1:** add `isRead`, redeploy the schema to the emulator, regenerate the SDK.
3. **P0-M2:** decide local-first vs cloud (A/B); if A, deploy to Cloud SQL, prove
   deploy-on-push, set `INTERNAL_API_SECRET`, run the walking-skeleton test.
4. **P1-M1 → M5 in order.** P1-M3 (reply) and P1-M4 (threading/scheduling) are the two
   chunkiest; everything else is small.

### Honest calendar (much shorter than a from-scratch build — most of the foundation exists)

| Days | Work |
|---|---|
| 1 | Day-1 unblock (Q#1 scope, Q#4 region) · P0-M1 schema + redeploy + SDK regen |
| 1–2 | P0-M2 cloud deploy + walking skeleton *(or defer to day ~8 if option B)* |
| 2–3 | P1-M1 read/unread + resolve/re-open |
| 3–4 | P1-M2 full thread view |
| 4–6 | P1-M3 reply in-thread (scope re-consent + send + record) |
| 6–8 | P1-M4 one-ticket-per-thread + ~60s scheduled ingestion |
| 8–9 | P1-M5 E2E on development@ + internal soft launch |

> The schedule risk for Phase 0/1 is small and **front-loaded**: the only things that can
> truly block you are the Gmail send-scope re-consent (Open Q#1) and the EU-region sign-off
> (Open Q#4). Both are Day-1 items. After that it's steady feature work on rails that
> already exist.
