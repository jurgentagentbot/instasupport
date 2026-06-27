# Bug → Linear (Blocked-on-Dev) — Product Requirements Document

**Status:** Draft (v3 — LLM-summarised bug report via n8n on create; "Done" still detected on board load)
**Author:** Jurgen
**Date:** 2026-06-27
**Feature owner:** Support team
**Depends on:** [PIPELINE_BOARD.md](PIPELINE_BOARD.md) — reuses its **Blocked** column and `blocked` status. Phase 1/2 (tickets in the DB + login).
**Relates to:** the existing **n8n + LLM** pattern (classifier / draft-writer): the app hands a ticket to an n8n webhook, an LLM does the language work, and n8n posts the result back through the internal doorway.

---

## TL;DR

Some support emails are **bug reports** — they can't be answered from the knowledge
base; they must be handed to engineering and waited on. Today they get lost.

This feature gives a bug one button. Because we want engineering to receive a
**clean, summarised bug report** (not a raw forwarded email), the create path runs an
**LLM in n8n**:

```
   Ongoing ──[ "Report as bug" ]──► app parks the ticket in BLOCKED
                                     (card shows "⏳ Filing bug…") and hands it
                                     to an n8n workflow
                                       │
                                       ▼  n8n: LLM summarises the report into a
                                          structured bug (title, summary, repro,
                                          impact) + a back-link, then creates a
                                          Linear issue in Development / Triage
                                       │
                                       ▼  n8n posts the issue id/key/url back
                                     card flips to "🔗 DEV-123" ("blocked on dev")
                                       │
                                       ▼  (dev marks it "Done" in Linear)
                                     next board load → card shows "⚑ Fix shipped — reply"
                                       │
                                       ▼
                                     a human writes the reply, → Done
```

- **Create = n8n + LLM** (consistent with classify/draft): the LLM writes the bug
  report; n8n creates the Linear issue and posts the link back.
- **No new board column, no new status:** bugs reuse the existing **Blocked** column;
  the Linear badge distinguishes "blocked on dev" from "blocked on customer."
- **"Done" detection = on board load** (app reads Linear, cached): no polling job,
  because v1 has no push notifications.

> **Why v3:** v1 over-used n8n (even for a no-LLM API call) *and* added a 5-minute
> poll. v2 stripped n8n out entirely and sent a mechanical excerpt. v3 puts n8n back
> **only where there's now genuinely an LLM** — summarising the bug — and keeps v2's
> lean "Done" check. See *What changed across versions* at the end.

---

## Problem Statement

The hub assumes a ticket gets **answered** (a KB reply) or **resolved**. Bugs break
that: they must be *handed to engineering* and then *waited on*. Today:

- **There's no "this is a bug" action.** The AI sorts into product_support / legal /
  spam / other — none means "needs a developer."
- **Bugs are tracked twice, by hand,** and the raw email that gets pasted into Linear
  is noisy — engineers have to dig the actual problem out of pleasantries and quoted
  threads.
- **The customer goes silent.** Once a bug is in Linear, nobody on support knows when
  it's fixed, so the customer often never hears back.
- **"Blocked on dev" is invisible** — it looks identical to "waiting on the customer."

A bug report is a **round-trip that leaves the support tool and comes back**, and the
thing that leaves should be a *clean engineering ticket*, not a forwarded email.

---

## Goals

1. **One-click hand-off with a clean write-up.** From a claimed ticket, an agent
   clicks **"Report as bug"**; an **LLM summarises** the report into a structured
   Linear issue (title, summary, steps to reproduce, impact) in the **Development
   Instaclause** team (status **Triage**), with a link back to the support ticket.
2. **A distinguishable waiting state — reusing Blocked.** The ticket moves to the
   existing **Blocked** column; its card shows a **Linear badge** so the team can tell
   "blocked on dev" from "blocked on customer," plus a transient **"Filing bug…"**
   state while the LLM/issue is being created.
3. **Close the loop automatically (no background job).** When the Linear issue reaches
   **Done**, the next board load flags the ticket **"fix shipped — reply."** Detection
   is automatic; the reply is human.
4. **No double-entry.** The Linear link lives on the ticket; the ticket link lives in
   the Linear issue.

### Non-Goals

- **No background poll, no webhook (v1-style) for "Done."** It's checked on board load.
- **No new board column and no new status.** Bugs reuse `blocked` + the Blocked column.
- **The AI does not decide what's a bug.** Flagging is a deliberate human action; the
  LLM only *writes up* a bug a human already identified.
- **No automatic reply to the customer.** When the fix ships we *flag* the ticket; a
  human writes and sends the reply.
- **No two-way sync.** One create, one "is it done?" read.
- **Only "Done" closes the loop** (see gotcha). "Won't Do" / "Duplicate" / "Ready for
  testing" do not auto-flag in v1.

---

## Decisions locked in

| Decision | Choice | Why |
|----------|--------|-----|
| How a bug is flagged | **Manual "Report as bug" button** | Telling a real bug from a confused user needs human judgment. |
| The waiting state | **Reuse the existing Blocked column** (badge distinguishes "blocked on dev") | No new column or status. |
| Linear destination | **"Development Instaclause" team**, created in **Triage** | The eng team's normal intake. |
| What goes into the issue | **An LLM-written summary** (title, summary, repro, impact) + a back-link | Engineering gets a clean ticket, not a raw email. |
| Where the LLM runs | **A new n8n workflow** (like classify / draft) | The LLM language work belongs in n8n; n8n also creates the Linear issue and posts back. |
| Create timing | **Async** (hand off, card shows "Filing bug…", link arrives shortly after) | An LLM call takes seconds; matches the classify/draft hand-off model. |
| Loop-back trigger | **Only the Linear status named "Done"** | The one unambiguous "actually fixed" signal (see gotcha). |
| When we detect "Done" | **On board load** (app reads Linear, cached) | v1 has no notifications, so on-view is enough — no scheduler. |

---

## The Linear-status gotcha (read before the loop-back)

"Is it fixed?" cannot mean "did the issue reach a *completed* status" — the Development
team's statuses are configured unusually. Three are tagged `completed`, but only one
means *fixed*:

```
   Linear status            Linear "type"     Means the bug is fixed?
   ──────────────────────────────────────────────────────────────────
   Triage                   backlog           no  (we create it here)
   Backlog / On Hold        backlog           no
   Todo                     unstarted         no
   In Progress / In Review  started           no
   Ready for testing        started           no  (built, not confirmed)
   Ready for Development     completed  (!)    NO — but Linear tags it completed
   Unfinished               completed  (!)    NO — but Linear tags it completed
   Done                     completed         YES  ◄── the one we watch
   Won't Do                 canceled          closed, not fixed
   Duplicate                duplicate         closed, not fixed
```

**Consequence:** match the **exact status name "Done"**, not Linear's "completed" type.
The matched name is a **config value** (`LINEAR_DONE_STATUS`, default `Done`), and a
no-match is logged — so a future rename is a one-line fix, not a silent breakage.

---

## How it maps to what we already store

No new status. Bugs reuse the existing `blocked` status; five nullable fields track the
hand-off, the Linear link, and the "fixed" flag (only bugs ever set them):

```graphql
type Ticket @table {
  ...
  status: String!            # unchanged — bugs reuse the existing "blocked" value
  linearRequestedAt: Timestamp  # NEW — when we handed the bug to n8n (drives "Filing bug…")
  linearIssueId: String         # NEW — Linear's internal id, used to read status
  linearIssueKey: String        # NEW — human label on the card, e.g. "DEV-123"
  linearIssueUrl: String        # NEW — the clickable link on the card
  linearDoneAt: Timestamp       # NEW — set once, when we first see the issue at "Done"
  ...
}
```

A **blocked** ticket's bug-state is read entirely from these fields:

```
  blocked, no linearRequestedAt, no id   →  generic blocked (e.g. on customer)
  blocked, linearRequestedAt, no id      →  "⏳ Filing bug…"  (LLM/issue in flight)
  blocked, id set                        →  "🔗 DEV-123" badge ("blocked on dev")
  blocked, linearDoneAt set              →  "⚑ Fix shipped — reply"
```

(`linearRequestedAt` mirrors the existing `draftRequestedAt` pattern — a "work handed
to n8n, awaiting the result" marker.) `status` is unchanged → **no migration**; the
five columns are additive + nullable → existing tickets untouched.

---

## What it looks like (wireframe)

The Blocked column now holds visibly-different cards:

```
 ┌──────────────────────────────────────────────────────────────────────────────┐
 │  NEW (5)      ONGOING (3)          BLOCKED (4)              DONE (8)            │
 │ ┌──────────┐ ┌──────────┐   ┌────────────────────┐       ┌──────────┐         │
 │ │ Acme     │ │ Globex   │   │ Login issue        │       │ Refund   │         │
 │ │ "Can't…" │ │ "Invoice"│   │ "waiting on cust." │ ◄ no   │ ✓ done   │         │
 │ │ ● product│ │ 🧑 you 2h │   │ 🧑 you · 4h          │  badge │ 🧑 sam 1d │         │
 │ └──────────┘ └──────────┘   ├────────────────────┤       └──────────┘         │
 │                             │ Export crash       │                            │
 │                             │ ⏳ Filing bug…      │ ◄ LLM writing it up        │
 │                             │ 🧑 you · just now    │                            │
 │                             ├────────────────────┤                            │
 │                             │ Export crash       │                            │
 │                             │ 🔗 DEV-141          │ ◄ blocked on dev           │
 │                             │ 🧑 sam · 1d          │                            │
 │                             ├────────────────────┤                            │
 │                             │ PDF blank page     │                            │
 │                             │ ⚑ Fix shipped —    │ ◄ Linear hit "Done"        │
 │                             │   reply  🔗 DEV-138 │                            │
 │                             └────────────────────┘                            │
 └──────────────────────────────────────────────────────────────────────────────┘
```

In the **thread panel**: a claimed ticket shows **"Report as bug"**; a bug ticket shows
the Linear link + status, and once the fix ships, a **"Reply & resolve"** prompt.

---

## The two flows end-to-end

**Flow A — Report a bug (app → n8n + LLM → Linear → back):**

```
  Agent on a CLAIMED ticket
   │ click "Report as bug"
   ▼
  POST /api/tickets/report-bug   (checks session; rejects if not logged in)
   │  set status="blocked" + linearRequestedAt = now   (instant: card → "Filing bug…")
   │  fire-and-forget POST to the n8n "bug-writer" webhook
   │     { ticketId, subject, bodyText, senderName, ticketUrl }
   ▼
  ─────────────── n8n "bug-writer" workflow ───────────────
   │  1) LLM: summarise into { title, summary, stepsToReproduce, impact }
   │  2) Linear: create issue in LINEAR_TEAM_ID / "Triage"
   │             description = the LLM write-up + an "Original report" back-link
   │  3) POST back → /api/internal/tickets (action "linear_linked", + INTERNAL_API_SECRET)
   │             { ticketId, linearIssueId, linearIssueKey, linearIssueUrl }
  ──────────────────────────────────────────────────────────
   ▼
  app stores the 3 Linear fields → card flips from "Filing bug…" to "🔗 DEV-123"
```

If n8n never posts back (down / LLM error), the ticket stays **blocked with
`linearRequestedAt` set but no id** — the card keeps showing "⏳ Filing bug…", and
after a threshold (e.g. 10 min) shows **"⚠ couldn't file — retry"** so the failure is
**visible**, never silent (this is the explicit fix for the async-create risk).

**Flow B — Close the loop (on board load, no background job):**

```
  Board view mounts
   ▼
  GET /api/tickets/linear-refresh   (server-side; results cached ~60s)
   │  find tickets: status="blocked" AND linearIssueId set AND linearDoneAt null
   │  ask Linear the current status of each (one batched query, read-only key)
   │  any whose status name == LINEAR_DONE_STATUS ("Done") → set linearDoneAt
   ▼
  board re-renders → those cards show "⚑ Fix shipped — reply"
  → agent writes the reply, drags the card Blocked → Done
```

Once `linearDoneAt` is set, the ticket drops out of the refresh query — checked at most
until flagged, flagged exactly once.

---

## Architecture & configuration

```
  Browser                     Next.js server                 n8n                 Linear
  ───────                     ──────────────                 ───                 ──────
  "Report as bug" ─────────►  /api/tickets/report-bug
                              │ getSessionUser() gate
                              │ set blocked + linearRequestedAt
                              │ POST webhook ───────────────► bug-writer
   ◄── { ok, filing } ◄───────┘                              │ LLM summarise
                                                             │ create issue ───► POST issue
                                                             │                ◄── id/key/url
                              /api/internal/tickets ◄─────────┤ POST back
                              │ (linear_linked, secret)       (linear_linked)
                              │ save 3 Linear fields

  board mounts ───────────►   /api/tickets/linear-refresh
                              │ read-only Linear key
                              │ getStatuses(ids) ───────────────────────────► POST /graphql
                              ◄── [{id, statusName}]                          ◄── statuses
                              │ set linearDoneAt where name=="Done"
   ◄── { updated: n } ◄────────┘
```

The **create** path mirrors the classifier/draft hand-off (app → n8n webhook → LLM →
post back via the secret-gated internal doorway). The **"Done"** path mirrors the
HubSpot lookup (a thin app route over a `lib/linear.ts` read helper).

**Config** (server-only, gitignored; App Hosting secrets in prod):

| Var | Lives in | Meaning |
|-----|----------|---------|
| `N8N_BUG_WEBHOOK_URL` | app | where `report-bug` hands the ticket to n8n |
| `INTERNAL_API_SECRET` | app + n8n | existing — gates n8n's post-back |
| `LINEAR_API_KEY` (create-scoped) | **n8n** | n8n creates the issue (write) |
| `LINEAR_TEAM_ID` | **n8n** | the "Development Instaclause" team |
| `LINEAR_READ_KEY` (read-only) | **app** | the on-load "Done" check (read) |
| `LINEAR_DONE_STATUS` | app | status name that means "fixed" — default `Done` |

> **Tradeoff (named honestly):** Linear is now touched from **two** places — n8n (create,
> write key) and the app (read, read-only key) — so there are two Linear credentials to
> manage. The alternative is to also move "Done" detection into n8n (one credential),
> but that reintroduces either a polling job (rejected earlier) or a public webhook
> (hard in local dev). We keep the app-side on-load read because it's instant-on-view
> and scheduler-free; the second key is **read-only**, so the blast radius is small. See
> Open Question #6 if you'd rather consolidate.

---

## Requirements

### R1 — "Report as bug" action
- A **"Report as bug"** button in the thread panel, available on a **claimed** ticket.
- It calls `POST /api/tickets/report-bug`, which **must verify the session**
  (`getSessionUser()`), sets `status="blocked"` + `linearRequestedAt=now` in one DB
  write, then **fire-and-forget** POSTs the ticket to `N8N_BUG_WEBHOOK_URL` (a slow/down
  n8n must not block the click — same as the classifier push).
- If the ticket already has `linearIssueId` (or a live `linearRequestedAt`), the button
  is replaced by the link / the "Filing bug…" state (no double-create).
- **Acceptance:** clicking it on a claimed ticket immediately moves the card to Blocked
  showing "Filing bug…", and shortly after a `DEV-###` badge appears.

### R2 — The n8n "bug-writer" workflow (LLM + Linear create)
- Receives `{ ticketId, subject, bodyText, senderName, ticketUrl }`.
- **LLM step** (model **`gemini-3.5-flash`**, same as the classifier) summarises into a
  structured bug report: a clear **title**, a **summary** of the problem, **steps to
  reproduce** (if inferable from the email), and **customer impact**. The prompt lives
  in n8n (like classify/draft).
- **Linear step** creates the issue in `LINEAR_TEAM_ID`, status **Triage**; description =
  the LLM write-up **plus an "Original report" section** with the reporter and a
  back-link to the support ticket (so a dev can always see the raw thread).
- **Post-back step** → `/api/internal/tickets` (action `linear_linked`, with
  `INTERNAL_API_SECRET`) carrying `linearIssueId`, `linearIssueKey`, `linearIssueUrl`.
- A reference export lives at `docs/n8n/bug-writer.workflow.json` (like the other three).
- **Acceptance:** a real issue appears in Development/Triage with an LLM-written
  summary + a back-link, and the ticket row gets the three Linear fields.

### R3 — The badge, the "filing" state & the nudge (reusing Blocked)
- Blocked card states render per the table in *How it maps*: generic / "⏳ Filing bug…"
  / "🔗 DEV-###" / "⚑ Fix shipped — reply", plus a "⚠ couldn't file — retry" state when
  `linearRequestedAt` is older than the threshold and no id arrived.
- The `DEV-###` badge links to `linearIssueUrl` in a new tab.
- **Acceptance:** each state renders correctly; the badge opens the right issue; the
  Blocked count includes all blocked tickets.

### R4 — Loop-back detection (on board load)
- `GET /api/tickets/linear-refresh` (session-gated): finds blocked tickets with
  `linearIssueId` set and `linearDoneAt` null, reads their Linear status with the
  read-only key in one batched query, sets `linearDoneAt` where the status name ==
  `LINEAR_DONE_STATUS`. Called on board mount; cached ~60s.
- **Acceptance:** move a tracked issue to "Done" → reload the board → the card shows
  "Fix shipped — reply" within the cache window. No other status triggers it.

### R5 — Moves & the internal doorway
- Bugs reuse the board's **existing** Blocked transitions; the button is the bug path
  *into* Blocked. Moving out of Blocked never touches the Linear issue.
- `/api/internal/tickets` gains **one** action, `linear_linked` (store the three
  fields), gated by `INTERNAL_API_SECRET` — same doorway pattern as classify/draft.
- **Acceptance:** the action requires the secret; a wrong/missing secret is rejected;
  no new board transitions are needed.

---

## Data model change

```graphql
type Ticket @table {
  ...
  # status: String!            # UNCHANGED — bugs reuse the existing "blocked" value
  linearRequestedAt: Timestamp  # NEW (drives "Filing bug…" / stuck-handoff detection)
  linearIssueId: String         # NEW
  linearIssueKey: String        # NEW  ("DEV-123")
  linearIssueUrl: String        # NEW
  linearDoneAt: Timestamp       # NEW  (set once = "fix shipped" flag)
  ...
}
```

Five additive, nullable columns. No status migration.

---

## Security

| # | Item | Severity | Handling |
|---|------|----------|----------|
| S1 | `/api/tickets/report-bug` and `/api/tickets/linear-refresh` must be **behind login**. | Med | Both call `getSessionUser()` and reject unauthenticated requests (R1/R4). |
| S2 | The n8n post-back (`linear_linked`) must be authenticated. | Med | Reuses the existing **`INTERNAL_API_SECRET`** doorway — same gate as classify/draft post-backs. |
| S3 | Two Linear secrets now exist. | Med | n8n holds a **create-scoped** key; the app holds a **read-only** key — least privilege on each side. Server-only env / App Hosting secrets; neither reaches the browser. |
| S4 | LLM prompt-injection: the customer email is fed to the summariser. | Low | The LLM output only becomes a Linear **issue description** (no tool use, no send capability); worst case is a misleading write-up a dev reads — not a privileged action. Same risk profile as the existing draft-writer. |
| S5 | No structured-field injection into Linear. | — | Linear's API is JSON; title/description are passed as values, not templates. |

## Privacy — customer content flowing into Linear

The issue carries an **LLM summary** plus an **"Original report" back-link** — **not**
the full raw email pasted in.

- The summariser still *reads* the full body (inside n8n) to write the report, but what
  **persists in Linear** is the model's summary + the reporter + a link, which is less
  raw PII at rest than a forwarded email.
- A dev who needs the verbatim thread clicks the back-link into the support ticket
  (behind login) rather than reading it in Linear.
- **Decided (was Open Question #2):** LLM summary + back-link, *not* the full body.

## Maintenance / fragility

| # | Risk | Mitigation |
|---|------|------------|
| M1 | "Done" matched by literal name — a rename silently breaks the loop-back. | `LINEAR_DONE_STATUS` env var + a logged no-match. |
| M2 | Team hard-coding would break on a Linear restructure. | `LINEAR_TEAM_ID` env var in n8n. |
| M3 | Async create can fail (n8n/LLM down) → ticket stuck "Filing bug…". | The "⚠ couldn't file — retry" state (R3) makes it **visible**; retry re-sends to n8n. |
| M4 | A new n8n workflow + an LLM prompt to maintain. | Accepted — it's the cost of a clean summarised ticket; lives beside the existing three workflows with a reference export. |
| M5 | On-load refresh adds Linear read calls. | Only blocked + linked + not-done tickets, **batched**, **cached ~60s** — well within rate limits. |
| M6 | Two Linear keys to rotate. | Documented in Config; both least-privilege. |

---

## What we reuse vs. what's new

```
  REUSED (already built)                   NEW (this PRD)
  ──────────────────────                   ──────────────
  • Ticket data + /api/tickets             • 5 nullable Linear fields on Ticket
  • Blocked column + status + drag rules    • "Report as bug" button + /api/tickets/report-bug
  • n8n webhook + LLM + post-back pattern   • n8n "bug-writer" workflow (LLM + Linear create)
    (classify / draft)                      • one internal action: linear_linked
  • /api/internal doorway + secret gate     • lib/linear.ts (read-only getStatuses) + /linear-refresh
  • lib/hubspot.ts "direct read" pattern    • Linear badge / "Filing…" / "Fix shipped" card states
  • draftRequestedAt "in-flight" pattern    • 6 config vars (2 keys, team, webhook, done-status, secret)
  • claimedBy attribution
```

---

## Success Metrics

- **No more lost bugs:** % of bug-flagged tickets that get a customer reply after the
  fix ships.
- **Faster follow-up:** median time from Linear "Done" → customer reply.
- **Cleaner eng intake:** qualitative — do developers find the summarised issues
  actionable without re-reading the email?
- **No double-entry:** bugs created via the button vs. typed into Linear by hand.

---

## Open Questions

| # | Question | Owner | Needed by |
|---|----------|-------|-----------|
| 1 | Also flag on **"Won't Do" / "Duplicate"** so the agent sends a "this is expected / already known" reply? (v1 watches only "Done".) | Jurgen / Support | Post-v1 |
| 2 | ~~Full body vs. summary?~~ **RESOLVED:** LLM summary + back-link (this is now the core of the feature). | — | ✅ Decided |
| 3 | ~~Auto-acknowledge the customer on bug creation?~~ **RESOLVED:** stay **silent** until the fix ships — keeps the "no email goes out without a human" rule; an agent can still reply manually. Auto-ack is parked under *Later*. | — | ✅ Decided |
| 4 | Should the issue carry a **"support" label** / the reporter's name so eng can spot support-originated bugs? Cheap to add in the n8n Linear step. | Support / Eng | Before build |
| 5 | If the issue is **deleted / moved out** of the Development team, surface a "Linear issue missing" state? | Eng | Post-v1 |
| 6 | Consolidate "Done" detection into **n8n** (one Linear key) via a webhook, instead of the app's read-only on-load check? Trades the second key for a public-URL dependency. | Eng | Post-v1 |
| 7 | ~~Which model for the summariser?~~ **RESOLVED:** **`gemini-3.5-flash`** — the same model the classifier already uses, so cost/behaviour stay consistent. | — | ✅ Decided |

---

## Rollout

1. **Schema (small):** add the five nullable Linear fields. No status change, no
   migration. Regenerate the DC client.
2. **report-bug route:** the session-gated `/api/tickets/report-bug` that sets
   blocked + `linearRequestedAt` and posts to the n8n webhook. Verify the ticket flips
   to "Filing bug…".
3. **n8n "bug-writer" workflow:** LLM summary → Linear create → post back
   `linear_linked`; add the internal action. End-to-end: button → real summarised
   Triage issue → `DEV-###` badge.
4. **Card UI:** the badge + "Filing…" + "⚠ couldn't file" states + the "Report as bug"
   button in the thread panel.
5. **Loop-back:** `lib/linear.ts getStatuses` + `/api/tickets/linear-refresh` on board
   mount + the "⚑ Fix shipped — reply" nudge. Verify: move an issue to "Done" → reload
   → nudge appears.
6. **Polish:** "Reply & resolve" prompt, double-create guard, the 60s cache, the
   retry on the "couldn't file" state.

Each step is independently shippable; after step 3 the full create path works even
before the loop closes.

---

## Later (explicitly not v1)

- **AI "this looks like a bug" hint** to pre-suggest the button (human still confirms).
- **Linear webhook** for instant "Done" detection (consolidates to one Linear key).
- **More trigger statuses** ("Won't Do" / "Duplicate" → a different reply prompt).
- **Auto-acknowledgement** email on bug creation.
- **AI-drafted follow-up** when the fix ships ("good news, this is now fixed…"),
  reusing the existing draft pipeline.

---

## What changed across versions (for reviewers)

```
  v1                        v2                          v3 (this doc)
  ──                        ──                          ─────────────
  n8n for create (no LLM)   direct app call (no LLM)    n8n + LLM for create (summary)
  n8n poll every 5 min      "Done" on board load        "Done" on board load (kept)
  new status + 5th column   reuse Blocked + badge        reuse Blocked + badge (kept)
  mechanical/raw body       mechanical excerpt           LLM-written summary + back-link
  silent async failure      synchronous                  async, but a VISIBLE "couldn't
                                                          file — retry" state
  Linear key in n8n         Linear key in app            create key in n8n + read key in app
```
