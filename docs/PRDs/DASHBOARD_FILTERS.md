# Dashboard Filters (Legal / Product / All) — Product Requirements Document

**Status:** Draft (v1)
**Author:** Jurgen
**Date:** 2026-07-01
**Source:** CS feedback session, 2026-07-01 (Sofie Lamiroy). [Transcript](https://notes.granola.ai/t/64d3fa9c-b72a-4160-b7df-75c7982b175c-00demib2)
**Feature owner:** Support team
**Builds on:** the `Ticket.classification` label (Phase 3) and the existing left-rail / queue filtering in [app/page.tsx](../../app/page.tsx).
**Relates to:** [LABELLING_AND_CATEGORISATION.md](LABELLING_AND_CATEGORISATION.md) — this filter reads the **Level-1** label that PRD defines.

---

## TL;DR

The queue mixes legal and product tickets together, which is chaotic when
different people own different types. Add a simple top-level switch so each person
sees only what's relevant to them:

```
  ┌─────────────────────────────────────────────┐
  │  [ All ]   [ Legal ]   [ Product-Support ]    │  ← one-click view switch
  └─────────────────────────────────────────────┘
        the ticket list below shows only that type
```

That's the whole feature: three views over the tickets we already have,
driven by the classification label that already exists.

---

## Problem Statement

- **Mixed views create chaos.** Legal and Product-Support tickets sit in one list.
  Legal doesn't want product noise; support doesn't want legal cases they can't
  action.
- Each team needs to **see only what's relevant** — but without losing the ability
  to see everything when needed.

---

## Goals

1. **Three filter options:** **Legal only**, **Product-Support only**, **All**.
2. **Instant, no reload.** Switching the filter immediately narrows the visible
   list (same behaviour as the existing status/read filters).
3. **Reuses existing data.** No new label, no new column — it filters on the
   `classification` value already stored on each ticket.

### Non-Goals

- **Not per-user permissions.** This is a *view* switch anyone can flip, not
  access control — Legal can still choose "All", and CS can still see legal
  tickets. (Restricting who can see legal tickets is a separate, later decision —
  see Open Questions #2.)
- **No new subcategory filtering here.** Filtering by Level-2 subcategory
  (e.g. only "bugs") belongs to
  [LABELLING_AND_CATEGORISATION.md](LABELLING_AND_CATEGORISATION.md); this PRD is
  just the top-level Legal / Product / All switch.
- **Spam / Other** are not top-level buttons in v1 (they stay reachable via the
  existing filters); the three requested buttons are Legal, Product-Support, All.

---

## How it works

Purely a front-end filter over the queue the app already loads. The queue comes
from `GET /api/tickets`; each ticket already carries `classification`. The switch
sets which values pass through.

```
  GET /api/tickets  ──►  full queue in the browser
                              │
             filter = "legal"      → show classification == "legal"
             filter = "product"    → show classification == "product_support"
             filter = "all"        → show everything (current behaviour)
                              │
                              ▼
                     rendered ticket list
```

- Default view: **All** (today's behaviour — nothing regresses).
- The chosen filter can be remembered per browser (so Legal lands on "Legal"
  each time) — nice-to-have, not required for v1.
- Combines with the existing status/read filters (e.g. "Legal + unread").

```
  ┌─ Left rail ──────────────┐   ┌─ Queue ─────────────────────────────┐
  │  ● All            (128)   │   │ ⚖  ontbinding en vereffening — Maes… │
  │  ⚖ Legal          (31)    │   │ ⚖  GAV vraag — De Vos BV             │
  │  🛠 Product-Support (84)   │   │ ⚖  huurcontract — ...                │
  │                           │   │                                      │
  │  (counts optional v1)     │   │  (showing: Legal)                    │
  └───────────────────────────┘   └──────────────────────────────────────┘
```

> The per-view **counts** (the `(31)`) are a nice-to-have; ship the switch first,
> add counts if cheap.

---

## Data model change

**None.** Filters on the existing `Ticket.classification` field.

---

## Success Metrics

- Each team can switch to their view in one click and see only their tickets.
- Reduction in "I had to scroll past tickets that aren't mine" friction
  (qualitative, with CS and Legal).

---

## Open Questions

| # | Question | Owner | Needed by |
|---|---|---|---|
| 1 | Should the selected filter persist per user/browser between sessions? | Jurgen | v1 vs v2 |
| 2 | Later: should Legal-classified tickets be *restricted* to legal reviewers (access control), or is a shared view with a filter enough? | Jurgen / Legal | later |
| 3 | Do we want per-view unread **counts** in v1, or defer? | Jurgen | before build |
