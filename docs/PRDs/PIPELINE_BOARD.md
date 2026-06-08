# Pipeline Board — Product Requirements Document

**Status:** Draft
**Author:** Jurgen
**Date:** 2026-06-08
**Feature owner:** Support team
**Depends on:** Phase 1 inbox (tickets in the database) + Phase 2 login (claiming)
**Relates to:** [PRD.md](PRD.md) — this is a new way to *view* the same tickets

---

## TL;DR

Today the support queue is a **list** — one long column of tickets, newest first.
A list is great for "what came in", but it hides *where each ticket is in its
life*. This PRD adds a **Pipeline board**: the same tickets, laid out left-to-right
in four columns —

```
   NEW            ONGOING          BLOCKED          DONE
   (just          (an agent is     (waiting on      (resolved /
    arrived,       working it)      someone else)    closed)
    unclaimed)
```

— so an agent can glance at the screen and instantly see the shape of the work:
how much is piling up unclaimed, what's actively being handled, what's stuck, and
what's finished. It's the "kanban board" view of the inbox. Tickets move across the
board by **dragging a card** (or via the existing buttons), and the board is just a
second lens on the data we already store — no new data, except one small addition
to support the **Blocked** column.

---

## Problem Statement

The inbox works, but it answers only one question well: *"what's the newest
unread email?"* It does **not** make the **state of the whole queue** visible at a
glance. An agent (or a lead glancing over a shoulder) cannot quickly see:

- How many tickets are sitting **unclaimed** and at risk of being missed.
- What each teammate is **actively working** right now.
- Which tickets are **stuck waiting on someone else** (the customer, legal, a
  third party) — today these look identical to "actively being worked", because
  we have no "waiting" state at all. A ticket someone is blocked on silently rots
  in the same bucket as one being handled this minute.
- Whether work is **flowing** (cards moving left → right) or **piling up** in one
  column.

A list is a feed. A board is a **map**. Support work is a pipeline with stages, and
the team has no picture of that pipeline. The result: unclaimed tickets get missed,
blocked tickets are forgotten, and no one has a shared sense of load.

---

## Goals

1. **See the whole pipeline at a glance** — one screen shows every active ticket
   sorted into New / Ongoing / Blocked / Done, with a count on each column.
2. **Make "stuck" visible** — introduce a **Blocked** state so tickets waiting on
   an external party are clearly separated from tickets being actively worked.
3. **Move work with one gesture** — drag a card from one column to the next (with
   button fallbacks), and the change is saved to the database and visible to the
   whole team.
4. **One source of truth** — the board and the existing list show the *same*
   tickets and the *same* statuses; changing a ticket in one updates the other.

### Non-Goals

- **No new ticket data beyond a "blocked" state.** No story points, no sprints, no
  due dates, no swimlanes-per-agent (a possible later nice-to-have, listed at the
  end — not now).
- **Not a replacement for the list.** The list stays; the board is an additional
  view you toggle into. Some agents will prefer the list; that's fine.
- **No per-column WIP limits, no automation rules** ("auto-move after 24h"). Out of
  scope for v1.
- **No drag-to-reorder *within* a column.** Cards within a column keep a fixed sort
  (see Sorting). Dragging is only for moving *between* columns.
- **No AI in this feature.** Classification chips may *show* on cards (they already
  exist), but the board adds no new AI.

---

## How the columns map to what we already store

This is the key design decision, so it's stated up front. Each ticket already has a
`status` field in the database. Three of the four board columns map directly to
statuses that **already exist** today; only **Blocked** is new.

```
  Board column   │  Ticket status (DB)  │  New?    │  Meaning
 ───────────────┼──────────────────────┼──────────┼───────────────────────────────
  NEW            │  open                │  exists  │  In the queue, nobody claimed it
  ONGOING        │  claimed             │  exists  │  An agent claimed it, working it
  BLOCKED        │  blocked             │  NEW     │  Claimed but waiting on someone
  DONE           │  resolved            │  exists  │  Closed / answered
 ───────────────┴──────────────────────┴──────────┴───────────────────────────────
  (archived tickets — spam etc. — do not appear on the board, same as the list's
   default "open" view today.)
```

> **Why this is low-risk:** we are mostly *re-drawing* statuses the app already
> tracks. The Claim action already moves a ticket `open → claimed`; the Resolve
> action already moves it `→ resolved`. The board reuses those exact transitions.
> The only genuinely new piece of data is the **`blocked`** status value (and we
> may store *who* blocked it / *why*, see Open Questions).

---

## What it looks like (wireframe)

A new **Board** view, reachable from the same screen as the list via a toggle:

```
 ┌──────────────────────────────────────────────────────────────────────────────┐
 │  Inbox                                          [ ☰ List ]  [ ▦ Board ]  ←toggle│
 ├──────────────────────────────────────────────────────────────────────────────┤
 │                                                                                │
 │   NEW  (5)          ONGOING  (3)        BLOCKED  (2)        DONE  (8)           │
 │  ┌──────────────┐  ┌──────────────┐    ┌──────────────┐   ┌──────────────┐    │
 │  │ Acme Corp    │  │ Jane @ Globex│    │ Login issue  │   │ Refund query │    │
 │  │ "Can't log…" │  │ "Invoice…"   │    │ "Waiting on  │   │ ✓ resolved   │    │
 │  │ ● product    │  │ 🧑 you · 2h   │    │  customer"   │   │ 🧑 sam · 1d   │    │
 │  │ 12m          │  │              │    │ 🧑 you · 4h   │   │              │    │
 │  ├──────────────┤  ├──────────────┤    └──────────────┘   ├──────────────┤    │
 │  │ Maes & Part. │  │ Bug report   │    ┌──────────────┐   │ Onboarding   │    │
 │  │ "GDPR…"      │  │ 🧑 sam · 30m  │    │ Legal review │   │ ✓ resolved   │    │
 │  │ ● legal      │  │              │    │ 🧑 sam · 1d   │   │              │    │
 │  │ 40m          │  └──────────────┘    └──────────────┘   └──────────────┘    │
 │  ├──────────────┤                                          … (5 more, "Show    │
 │  │ … 3 more     │      ↑ drag a card from one column to the next               │
 │  └──────────────┘                                                              │
 └──────────────────────────────────────────────────────────────────────────────┘
```

**Each card shows** (all from data we already have): sender name, subject snippet,
the classification chip if present (product/legal/spam), who claimed it + how long
ago, and an unread dot. Clicking a card opens the **same ticket detail / thread**
the list opens today — the board doesn't replace the reading/replying experience,
only the overview.

---

## How a ticket moves through the board

```
        claim                 "I'm waiting          resolve
        (grab it)              on someone"           (close it)
   NEW ─────────► ONGOING ──────────────────► BLOCKED ───────► DONE
    ▲                │  ▲                         │              ▲
    │                │  └──── "unblocked,         │              │
    │                │        back to work" ◄─────┘              │
    │                │                                           │
    └── re-open ─────┴──────────── re-open ──────────────────────┘
        (DONE → NEW / ONGOING, if a customer replies or it was closed early)
```

Allowed moves (v1 — kept deliberately simple):

| From → To            | What it means / what happens                                  |
|----------------------|---------------------------------------------------------------|
| New → Ongoing        | The agent **claims** the ticket (reuses today's Claim, race-safe). Records *who*. |
| Ongoing → Blocked    | Agent marks it waiting on an external party.                   |
| Blocked → Ongoing    | The blocker cleared; back to active work.                      |
| Ongoing → Done       | Agent **resolves** it (reuses today's Resolve).               |
| Blocked → Done       | Resolved straight from blocked.                               |
| Done → Ongoing / New | **Re-open** (reuses today's re-open).                         |

> **Edge cases to handle:** dragging to the *same* column is a no-op; a card
> being moved by teammate B while teammate A also drags it should resolve safely
> (the claim mutation is already race-safe — last write wins for the others, and
> the board re-syncs). Dragging New → Blocked directly (skipping Ongoing) — see
> Open Question #2; simplest v1 is to require a claim first (New can only go to
> Ongoing).

---

## Requirements

### R1 — Board view & layout
- A **Board / List toggle** on the inbox screen. Default remains the List
  (non-disruptive); the chosen view is remembered for the session.
- Four columns in fixed order: New, Ongoing, Blocked, Done. Each column header
  shows a **live count**.
- Cards render from the same ticket data the list uses (no new fetch shape).
- **Acceptance:** opening the board shows every non-archived ticket in exactly one
  column matching its status, with correct per-column counts.

### R2 — The "Blocked" state (the one new piece of data)
- Add `blocked` as an allowed `status` value (alongside `open`, `claimed`,
  `resolved`, `archived`).
- The status-change API must accept `blocked` as a valid target (today it only
  allows `open` and `resolved` — see [status route](../../app/api/tickets/status/route.ts)).
- A ticket can only be `blocked` if it was claimed (it carries a `claimedBy`).
- **Acceptance:** an agent can move a claimed ticket to Blocked and back; it
  persists in the database and shows for all teammates.

### R3 — Moving cards (drag + button fallback)
- Drag a card between columns to change its status, using the allowed-moves table
  above. Disallowed drops snap back with no change.
- Every drag has an equivalent **button** path (the Thread/detail panel already has
  Claim / Resolve buttons; add a **Block / Unblock** button there too) so the
  feature is usable without drag (accessibility + touch).
- Moves call the existing race-safe mutations; the UI updates optimistically and
  reconciles with the server response.
- **Acceptance:** dragging a card New → Ongoing claims it and records the agent;
  Ongoing → Done resolves it; each change is reflected in the list view too.

### R4 — Card contents
- Each card shows: sender name, subject snippet, classification chip (if any),
  claimed-by + relative time, unread indicator. Clicking opens the existing ticket
  detail.
- **Acceptance:** card fields match the corresponding list row for the same ticket.

### R5 — Sorting within a column
- Cards within each column sort by **received time, newest first** (matching the
  list default). No manual reordering in v1.
- Long columns are scrollable / capped with a "show more" so the board never
  becomes unusably tall.
- **Acceptance:** the top card in each column is the most recently received ticket
  in that state.

### R6 — Consistency with the list
- Board and list read the same source and the same statuses; an action in one is
  reflected in the other on next load/refresh.
- **Acceptance:** resolve a ticket on the board → it appears under the list's
  "resolved" filter, and vice-versa.

---

## Data model change

Almost nothing changes. The board is a view over existing tickets. The single
schema-level change is **allowing a new value** in the existing `status` field:

```graphql
type Ticket @table {
  ...
  status: String!   # was: open | claimed | resolved | archived
                    # now: open | claimed | resolved | archived | blocked   ← added
  ...
}
```

`status` is already a free-text `String`, so **no migration is required** — we are
only widening the set of values the app writes and recognises. Validation lives in
the app (the status API's allow-list), not the database.

> **Optional (Open Question #1):** if we want to show *why* a ticket is blocked, add
> a nullable `blockedReason: String` (e.g. "waiting on customer", "waiting on
> legal"). Not required for v1; the board works with just the status.

---

## What we reuse vs. what's new

```
  REUSED (already built)                  NEW (this PRD)
  ──────────────────────                  ──────────────
  • Ticket data + /api/tickets            • Board view UI (4 columns + cards)
  • Claim mutation (race-safe)            • List/Board toggle
  • Resolve / re-open (status route)      • Drag-and-drop between columns
  • Ticket detail / Thread / reply        • "blocked" status value
  • Classification chips on cards         • Block/Unblock action + button
  • claimedBy attribution                 • (optional) blockedReason field
```

The bulk of the work is **front-end** (a new view and drag interaction). The
back-end change is small: teach the status API the `blocked` value and a
block/unblock path.

---

## Success Metrics

- **Adoption:** % of active agents who use the board view at least weekly.
- **Fewer stuck-and-forgotten tickets:** number of tickets sitting in **Blocked**
  for > 3 days (should trend down as the column makes them visible).
- **Fewer unclaimed-too-long tickets:** median time a ticket spends in **New**
  before being claimed (the board should shorten it by making the New pile
  obvious).
- **No regression:** zero increase in double-claims or lost tickets (the race-safe
  mutations already guard this).

---

## Open Questions

| # | Question | Owner | Needed by |
|---|----------|-------|-----------|
| 1 | Do we want a **reason** on Blocked (free text or a small preset list like "waiting on customer / legal / third party")? Or is the column alone enough for v1? | Jurgen / Support | Before build |
| 2 | Can a **New** ticket be dragged straight to **Blocked**/**Done** (skipping claim), or must it be claimed first? Recommendation: must claim first (keeps attribution honest). | Jurgen | Before build |
| 3 | Should **Done** auto-hide older resolved cards (e.g. only last 7 days on the board) so the column doesn't grow forever? | Jurgen | Before build |
| 4 | Later: do we want **per-agent swimlanes** (rows = people, columns = stages)? Out of scope for v1 — confirm it's a "later", not "now". | Support team | Post-v1 |
| 5 | Should moving a card emit any **notification** (e.g. tell the claimer when their blocked ticket is unblocked by someone else)? Out of scope for v1 unless cheap. | Jurgen | Post-v1 |

---

## Rollout

1. **Back-end (small):** add `blocked` to the status allow-list; add a
   block/unblock transition. Verify with the existing API tests/manual calls.
2. **Front-end:** build the read-only board first (columns + cards + toggle) on top
   of existing ticket data — no dragging yet. Ship and dogfood.
3. **Add interaction:** drag-and-drop + the Block/Unblock button, wired to the
   reused mutations.
4. **Polish:** counts, sorting, "show more", session-remembered view.

Each step is independently shippable; step 2 alone already delivers the "see the
whole pipeline at a glance" goal even before dragging works.

---

## Later (explicitly not v1)

- Per-agent swimlanes (rows per teammate).
- WIP limits and column-overflow warnings.
- Automation rules (auto-move stale tickets, auto-block on customer reply).
- Drag-to-reorder priority within a column.
- Board filters (by classification, by assignee) mirroring the list's filters.
