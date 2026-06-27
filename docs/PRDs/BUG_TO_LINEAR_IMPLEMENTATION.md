# Bug → Linear — Implementation Plan

**Companion to:** [BUG_TO_LINEAR.md](BUG_TO_LINEAR.md) (the PRD — *what* and *why*)
**Status:** Draft — not started
**Author:** Claude (planning pass, 2026-06-27)
**Scope:** Step-level build doc for the v3 feature: a "Report as bug" button →
n8n + LLM writes a summarised Linear issue → ticket waits in **Blocked** with a
Linear badge → "Done" detected on board load → human replies.

> This plan reuses three patterns the app **already** has, so most of the work is
> small and copy-shaped:
> 1. **app → n8n hand-off + post-back** (the classifier / draft-writer) — for create.
> 2. **direct external API read from a `lib/*.ts` helper** (the HubSpot plan) — for the "Done" check.
> 3. **the secret-gated `/api/internal/tickets` doorway** — for n8n's post-back.

---

## 0. The shape, in one diagram

```
  CREATE (reuses the classifier/draft hand-off pattern)
  ────────────────────────────────────────────────────
  button ─► POST /api/tickets/report-bug ─► lib: set blocked + linearRequestedAt
                (session-gated)                      └─► fire POST to n8n bug-writer
                                                              │ LLM summarise (gemini-3.5-flash)
                                                              │ create Linear issue (Dev/Triage)
                                                              ▼
                                       POST /api/internal/tickets  { action: "linear_linked" }
                                                (INTERNAL_API_SECRET)  └─► lib: save id/key/url

  DONE CHECK (reuses the HubSpot direct-read pattern)
  ──────────────────────────────────────────────────
  board mounts ─► GET /api/tickets/linear-refresh ─► lib/linear.ts getStatuses(ids)
                       (session-gated, cached 60s)        └─► set linearDoneAt where name=="Done"
```

---

## 1. Architecture decisions (the load-bearing choices)

### BL-1 — The admin DB path uses inline GraphQL, not the generated connector
`lib/tickets.ts` and `lib/drafts.ts` run **ad-hoc GraphQL strings** through
`adminGraphql` (the admin SDK's `executeGraphql`), *not* the typed operations in
`dataconnect/connector/*.gql`. So adding fields needs only: (a) the columns in
`dataconnect/schema/schema.gql`, and (b) the new fields referenced in the inline
queries. We do **not** have to add connector operations or regenerate the typed SDK
for the admin path — but we **do** redeploy the schema so the columns exist. (Regen
the SDK only if you also surface these via the typed client, which we don't.)

### BL-2 — Create is async, like every other n8n hand-off — failures made visible
An LLM call takes seconds, so create is fire-and-forget to n8n (same as
`pushToClassifier` / `requestDraft`). The known cost — a ticket that lands in Blocked
but never gets its Linear link if n8n dies — is made **visible** by `linearRequestedAt`
(the same "in-flight stamp" trick `draftRequestedAt` already uses): card shows
"⏳ Filing bug…", and after a threshold "⚠ couldn't file — retry".

### BL-3 — Two least-privilege Linear credentials
n8n holds a **create-scoped** key (it writes the issue); the app holds a **read-only**
key (it reads status on board load). Neither reaches the browser. (See PRD Open
Question #6 for the future "consolidate to one key via a webhook" option.)

### BL-4 — Reuse `blocked`; no new status, no new column, no new board transitions
A `blocked` ticket is "blocked on dev" iff `linearIssueId` is set. The Pipeline board's
existing Blocked column + drag rules are untouched (status route already allows
`blocked`). The only board change is rendering the badge/nudge on the card.

---

## 2. Data model change (Milestone B1)

**File:** [dataconnect/schema/schema.gql](../../dataconnect/schema/schema.gql) — add five nullable fields to `type Ticket`:

```graphql
  linearRequestedAt: Timestamp   # handed to n8n; drives "Filing bug…" / "couldn't file"
  linearIssueId: String          # Linear internal id (for status reads)
  linearIssueKey: String         # "DEV-123" (card badge)
  linearIssueUrl: String         # clickable link (card badge)
  linearDoneAt: Timestamp        # set once when status == "Done" (the "reply" flag)
```

- `status` is unchanged (bugs reuse `"blocked"`) → **no migration**.
- Redeploy schema: emulator picks it up on restart; cloud via `firebase deploy --only dataconnect`.
- **Done when:** the five columns exist in the emulator DB and a ticket row can hold them.

> ⚠️ Per the repo's standing DC note, treat GraphQL snippets here as *shape-accurate*,
> confirm against the pinned Data Connect version at build time.

---

## 3. The build sequence (milestones, each independently shippable)

### B1 — Schema fields
Section 2 above. Nothing else depends on the cloud deploy; the emulator is enough to
build the rest locally.

---

### B2 — `report-bug` route + the hand-off helper

**New route:** `app/api/tickets/report-bug/route.ts` — copy [app/api/tickets/draft/route.ts](../../app/api/tickets/draft/route.ts) almost verbatim:
- `getSessionUser()` gate → 401 if absent (Security S1).
- read `{ ticketId }`, call `requestBugReport(ticketId)`, return `{ requested: true }`.

**New helper:** `requestBugReport(ticketId)` — mirror `requestDraft` in [lib/drafts.ts](../../lib/drafts.ts):
1. load the ticket (subject, bodyText, senderName, senderEmail);
2. guard: if `linearIssueId` already set, return `{ skipped: 'already_filed' }` (no double-create);
3. write `status="blocked"` + `linearRequestedAt = now` (one update — the card moves instantly);
4. `fetch(process.env.N8N_BUG_WEBHOOK_URL)` with
   `{ ticketId, subject, bodyText, senderName, ticketUrl }`;
5. on hand-off failure, surface the error to the agent (like the draft route's 502).
   Leave `linearRequestedAt` set so the card shows the retryable "couldn't file" state.

> `ticketUrl` is the back-link n8n puts in the Linear issue. If there's no per-ticket
> deep link yet, send `${APP_BASE_URL}/?ticket=${ticketId}` (a new tiny env var
> `APP_BASE_URL`) — or, simplest for v1, just the inbox URL + the ticketId in the body.
> Decide at build; it's cosmetic to the dev reading Linear.

**Done when:** clicking the button (B4) — or `curl`-ing the route — flips the ticket to
`blocked` with `linearRequestedAt` set, and a request hits the n8n webhook.

---

### B3 — n8n "bug-writer" workflow + the `linear_linked` doorway action

**Doorway (app side):** add one action to [app/api/internal/tickets/route.ts](../../app/api/internal/tickets/route.ts), mirroring `handleClassify` / `handleDraft`:

```
  { action: "linear_linked", ticketId, linearIssueId, linearIssueKey, linearIssueUrl }
```
- validate all four are non-empty strings; cap lengths (key ≤ 32, url ≤ 512, id ≤ 128) —
  same "untrusted network input" discipline as the draft callback;
- call a new `storeLinearLink(ticketId, { id, key, url })` in `lib/tickets.ts` that does a
  `ticket_update` setting the three fields (and implicitly ends the "Filing…" state,
  since `linearIssueKey` is now present);
- 404 if the ticket is gone; reuse the existing `rejectUnauthorized` secret gate (S2).

**Workflow (n8n side):** new `docs/n8n/bug-writer.workflow.json` reference export +
a README section, structured exactly like the classifier:

```
  Webhook ─► Config ─► Summarise (Gemini gemini-3.5-flash) ─► Create Linear Issue ─► Post Link to App
   /bug-report          │ structured out:                     team = LINEAR_TEAM_ID    POST /api/internal/tickets
                        │ { title, summary, repro, impact }   status = "Triage"        { action:"linear_linked", … }
                        ▼                                      description = the        x-internal-secret
                  the LLM prompt                               summary + "Original
                  lives in n8n                                 report" + back-link
```

- Config node: `appBaseUrl`, `internalSecret`, `LINEAR_TEAM_ID`, the create-scoped
  Linear credential (same placeholder approach as the Gemini cred in the classifier).
- **Done when:** posting a ticket to the webhook produces a real summarised issue in
  Development/Triage and the ticket row gets `linearIssueId/Key/Url` via the callback.

---

### B4 — Card UI: button, badge, and the in-flight states

**Type:** add to `Conversation` in [lib/mockData.ts](../../lib/mockData.ts):
`linearIssueKey?`, `linearIssueUrl?`, `linearRequestedAt?` (epoch ms), `linearDoneAt?` (epoch ms).
Map them in `ticketToConversation` ([lib/tickets.ts](../../lib/tickets.ts), alongside the existing `draftRequestedAt` mapping).

**Button:** in `MinimalInbox.tsx` ContactPanel (beside "Use this draft", ~`:988`),
add **"Report as bug"** wired through a new `onReportBug` prop → an `Inbox.tsx`
handler (next to `handleClassify`, ~`:214`) → `fetch('/api/tickets/report-bug', …)`
then `loadTickets()`. (Optionally also add it to the classic `Thread.tsx` header,
~`:213`.) Show it only when the ticket is **claimed** and has no `linearIssueKey`.

**Card states** in `PipelineBoard.tsx` card footer (~`:178`), reading the new fields:

```
  linearIssueKey            → 🔗 DEV-123  (links to linearIssueUrl, new tab)
  linearRequestedAt, no key → ⏳ Filing bug…
    …and older than ~10 min → ⚠ couldn't file — retry  (re-calls report-bug)
  linearDoneAt              → ⚑ Fix shipped — reply
```

(Reuse the exact `draftRequestedAt` "in-flight within N ms" check from `CopilotTab`
(`MinimalInbox.tsx:~897`) for the Filing/timeout logic.)

**Done when:** filing a bug shows "Filing bug…", then "🔗 DEV-###" after the callback;
the badge opens the right issue.

---

### B5 — Loop-back: read "Done" on board load

**New helper:** `lib/linear.ts` (server-only, plain `fetch`, no new dependency — the
HubSpot-style direct read):

```ts
// getStatuses(issueIds: string[]): Promise<{ id: string; statusName: string }[]>
//   POST https://api.linear.app/graphql  with Authorization: process.env.LINEAR_READ_KEY
//   query { issues(filter: { id: { in: $ids } }) { nodes { id state { name } } } }
//   returns [] on missing key / error (degrade quietly, like lib/hubspot null-return)
```

**New route:** `app/api/tickets/linear-refresh/route.ts` (session-gated):
1. `adminGraphql` query: tickets where `status == "blocked"`, `linearIssueId != null`,
   `linearDoneAt == null` (the candidate set — usually tiny);
2. `getStatuses(ids)`; for any whose `statusName === (process.env.LINEAR_DONE_STATUS ?? "Done")`,
   `ticket_update` set `linearDoneAt = now`; **log** if a candidate's status never matches
   any known name (Maintenance M1);
3. module-level **60s cache** so repeated board mounts don't hammer Linear (M5);
4. return `{ updated: n }`.

**Trigger:** in `Inbox.tsx`, when the board view mounts / `loadTickets` runs, call
`/api/tickets/linear-refresh` then re-`loadTickets()` so freshly-flagged cards re-render
(Explore mapped this to `Inbox.tsx:~123` in `loadTickets`, and the board mount at `~:558`).

**Done when:** drag a tracked issue to "Done" in Linear → reload the board → within the
cache window the card shows "⚑ Fix shipped — reply". No other status triggers it.

---

### B6 — Polish
- "Reply & resolve" affordance on a `linearDoneAt` ticket (agent replies, drags → Done).
- Double-create guard already in B2 (skip if `linearIssueId` set); confirm the button
  hides correctly in all states.
- Tune the "couldn't file" threshold + the 60s cache.

---

## 4. Data Connect / DB operations touched

All via inline `adminGraphql` (BL-1) — **no connector file changes required**:

| Operation (inline) | Where | Purpose |
|---|---|---|
| `LIST_TICKETS` — add the 5 new fields to the selection | `lib/tickets.ts` | so the board/list carry them |
| `setBugRequested(id)` — `ticket_update` status+linearRequestedAt | `lib/tickets.ts` (new) | B2 hand-off start |
| `storeLinearLink(id, {id,key,url})` — `ticket_update` 3 fields | `lib/tickets.ts` (new) | B3 callback |
| `listAwaitingDevTickets()` — query blocked+linked+not-done | `lib/tickets.ts` (new) | B5 candidate set |
| `setLinearDone(id)` — `ticket_update` linearDoneAt | `lib/tickets.ts` (new) | B5 flag |
| `getStatuses(ids)` — Linear GraphQL read | `lib/linear.ts` (new) | B5, **not** a DB op |

---

## 5. Security & privacy checklist (from the PRD)

- **S1 — auth gates:** `/api/tickets/report-bug` and `/api/tickets/linear-refresh` both
  call `getSessionUser()` → 401 (same as the draft/status routes).
- **S2 — doorway gate:** the `linear_linked` callback reuses `rejectUnauthorized`
  (`INTERNAL_API_SECRET`); the callback payload is validated + length-capped like the
  draft callback.
- **S3 — two least-privilege keys:** `LINEAR_API_KEY` (create) in n8n; `LINEAR_READ_KEY`
  (read-only) in the app. Server-only env; never in the browser bundle.
- **S4 — LLM output is display-only:** the summary becomes a Linear issue description;
  it has no tool/send capability (same risk profile as the draft-writer).
- **Privacy:** the LLM summary + a back-link persist in Linear, **not** the raw email;
  the dev clicks through to the (login-gated) ticket for the verbatim thread.

---

## 6. Config / secrets inventory (new)

| Var | Lives in | Notes |
|---|---|---|
| `N8N_BUG_WEBHOOK_URL` | app `.env.local` | where `report-bug` hands off (prod webhook URL) |
| `INTERNAL_API_SECRET` | app + n8n | **exists** — gates the callback |
| `LINEAR_API_KEY` (create) | **n8n** | the Create-Issue node |
| `LINEAR_TEAM_ID` | **n8n** | "Development Instaclause" team id |
| `LINEAR_READ_KEY` (read-only) | app `.env.local` | the on-load status read |
| `LINEAR_DONE_STATUS` | app `.env.local` | default `Done` |
| `APP_BASE_URL` | app `.env.local` | for the Linear back-link (if no deep link exists) |

---

## 7. Testing

- **B2:** `curl` the report-bug route (logged-in cookie) → ticket flips to blocked +
  `linearRequestedAt`; unauth → 401.
- **B3:** post a sample ticket to the n8n webhook → a summarised Triage issue appears;
  the callback (with the secret) populates the three fields; wrong/no secret → rejected.
- **B5:** move a test issue to "Done" → reload → `linearDoneAt` set + nudge shows; move
  it to "Ready for Development" instead → **no** flag (proves the name-match, not type-match).
- **UI:** the four card states render; the badge link opens the correct issue; the button
  is hidden once filed.

---

## 8. Files touched (summary)

| File | Change |
|---|---|
| `dataconnect/schema/schema.gql` | **edit** — 5 nullable fields on Ticket (B1) |
| `app/api/tickets/report-bug/route.ts` | **new** — session-gated hand-off (B2) |
| `lib/drafts.ts` *or* `lib/tickets.ts` | **edit** — `requestBugReport` helper (B2) |
| `app/api/internal/tickets/route.ts` | **edit** — `linear_linked` action (B3) |
| `lib/tickets.ts` | **edit** — `storeLinearLink`, `listAwaitingDevTickets`, `setLinearDone`, LIST_TICKETS fields, `ticketToConversation` mapping (B3/B4/B5) |
| `lib/linear.ts` | **new** — `getStatuses` read helper (B5) |
| `app/api/tickets/linear-refresh/route.ts` | **new** — on-load "Done" check (B5) |
| `lib/mockData.ts` | **edit** — 4 new `Conversation` fields (B4) |
| `app/components/MinimalInbox.tsx` | **edit** — "Report as bug" button + states (B4) |
| `app/components/Inbox.tsx` | **edit** — handler + board-mount refresh trigger (B4/B5) |
| `app/components/PipelineBoard.tsx` | **edit** — card badge / nudge (B4) |
| `app/components/Thread.tsx` | **edit (optional)** — button in classic UI (B4) |
| `docs/n8n/bug-writer.workflow.json` + README | **new** — reference export (B3) |
| `.env.local` | **edit** — the new config vars (§6) |

No connector `.gql` changes, no SDK regen for the admin path, no new npm dependency,
no new ticket status, no DB migration.

---

## 9. Build order & risks

```
  B1 schema ──► B2 report-bug route ──► B3 n8n + doorway ──► B4 card UI ──► B5 loop-back ──► B6 polish
   (local)      (local)                 (needs n8n+Linear)   (local)        (needs Linear)
```

| Risk | Mitigation |
|---|---|
| n8n / LLM down on create | `linearRequestedAt` → visible "couldn't file — retry" (BL-2) |
| Linear status renamed | `LINEAR_DONE_STATUS` env + logged no-match (M1) |
| Two Linear keys to manage | both least-privilege; documented (§6) |
| DC schema syntax drift | confirm against the pinned version; emulator-first |
| Board fetch slowed by Linear reads | candidate set is tiny + batched + 60s cache (M5) |

---

## 10. Immediate next actions

1. **B1** — add the five schema fields, restart the emulator, confirm a ticket can hold them.
2. **B2** — scaffold `report-bug` route + `requestBugReport` (copy the draft route/helper);
   verify with a `curl` that a ticket flips to blocked + stamped, even before n8n exists.
3. Then **B3 → B5** in order; B4 can be built against a hand-inserted Linear link before
   the n8n workflow is live, so the UI work isn't blocked on n8n.
4. Per repo workflow: branch → commit → self code-review → security scan → PR (never push to `main`).
