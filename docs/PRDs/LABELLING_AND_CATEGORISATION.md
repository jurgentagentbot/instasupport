# Two-Level Labelling & Categorisation — Product Requirements Document

**Status:** Draft (v1)
**Author:** Jurgen
**Date:** 2026-07-01
**Source:** CS feedback session, 2026-07-01 (Sofie Lamiroy). [Transcript](https://notes.granola.ai/t/64d3fa9c-b72a-4160-b7df-75c7982b175c-00demib2)
**Feature owner:** Support team
**Builds on:** the existing AI classification (Phase 3) — `Ticket.classification` + `classificationSource` in [dataconnect/schema/schema.gql](../../dataconnect/schema/schema.gql). Reuses the **n8n + LLM** classifier pattern.
**Relates to:** [DASHBOARD_FILTERS.md](DASHBOARD_FILTERS.md) (filters read the Level-1 label) and [BUG_TO_LINEAR.md](BUG_TO_LINEAR.md) (the "bug" subcategory + the Linear hand-off reused by suggestions).

---

## TL;DR

Today every ticket gets **one** label — `product_support`, `legal`, `spam`, or
`other`. Support wants **two levels**: the broad *type* (Legal or Product) and a
*subcategory* underneath it, so the queue can be sliced much more finely.

```
  TODAY (one level)                  PROPOSED (two levels)
  ─────────────────                  ─────────────────────
  Ticket                             Ticket
    └─ classification: "legal"         ├─ Level 1  →  Legal
                                       └─ Level 2  →  "ontbinding en vereffening"
```

On top of that, one Product subcategory — **suggestion** — gets special
treatment: a **priority** (*nice-to-have* vs *genuinely worth pursuing*) and a
single **overview of all suggestions**, each linkable to Linear. This stops CS
from over-promising features that would never realistically be prioritised.

---

## Problem Statement

- **One label is too coarse.** "Legal" covers everything from a GAV question to a
  dissolution-and-liquidation (*ontbinding en vereffening*) case; "Product" covers
  login problems, bugs, integrations, and feature ideas. The team can't tell these
  apart at a glance or route them to the right person.
- **Suggestions get over-promised.** Sofie flagged that CS sometimes jumps too
  fast on feature suggestions that wouldn't realistically be prioritised. There's
  no shared view of "all the things customers have asked for" and no honest signal
  of *which ones actually matter*.

---

## Goals

1. **Two-level labels on every ticket.** A broad **Level 1** type and a
   **Level 2** subcategory, both visible on the ticket and both filterable.
2. **AI proposes, human corrects.** The n8n classifier suggests both levels;
   an agent can override either one, and the manual choice always wins (same rule
   as today's `classificationSource: "manual"`).
3. **A suggestions overview with honest priority.** Every ticket labelled
   Product → *suggestion* appears in one list with a priority
   (*nice-to-have* / *worth pursuing*) and can be linked to a Linear issue.

### Non-Goals

- **No free-text tagging.** Level 2 is a **fixed, editable list** per Level-1 type,
  not an open text box — otherwise the categories drift and filters stop working.
- **No auto-creation of Linear issues from suggestions in v1.** Linking a
  suggestion to Linear is a deliberate human click (unlike the automatic
  bug → Linear flow). We can automate later.
- **The AI does not set suggestion priority.** Priority is human judgment.

---

## The two-level structure

**Level 1** stays the current four values (so nothing already built breaks).
**Level 2** is a subcategory that only applies to the two *real* support types —
Legal and Product. Spam and Other have no subcategory.

```
  LEVEL 1              LEVEL 2 (subcategory — starter list, editable)
  ───────              ──────────────────────────────────────────────
  Legal        ──►     GAV · rental agreement · loan ·
                       ontbinding en vereffening (dissolution & liquidation) · …

  Product      ──►     suggestion · login · bug · integrations · …
                        │
                        └─ "suggestion" unlocks priority + Linear (see below)

  Spam         ──►     (none)
  Other        ──►     (none)
```

> The starter subcategory lists above come straight from the meeting. They are a
> **starting point** — see Open Questions #1. The list should be editable by an
> admin without a code change (stored in config or a small table, TBD in the
> implementation plan).

---

## How it works (the flow)

The n8n classifier already runs on every new ticket and returns a Level-1 label.
We extend its prompt to **also** return a Level-2 subcategory from the allowed
list for that type. Everything else — human override, "manual wins" — is the
existing pattern, just applied to a second field.

```
  new ticket ──► n8n classifier (LLM) ──► { level1, level2, confidence }
                                             │  stored on the ticket
                                             ▼
  ticket shows two chips:  [ Legal ]  [ ontbinding en vereffening ]
                                             │
             agent can change either chip ───┘  → classificationSource = "manual"
                                                   (manual is never overwritten)
```

---

## Data model change

Add **one nullable column** to `Ticket`. No existing field changes meaning, so
nothing already deployed breaks.

```graphql
type Ticket @table {
  # ... existing fields ...
  classification: String       # LEVEL 1 — unchanged: product_support | legal | spam | other
  subcategory: String          # LEVEL 2 — NEW, nullable: e.g. "bug", "login", "ontbinding_en_vereffening"
  classificationSource: String # unchanged: "ai" | "manual" (now governs BOTH levels)
}
```

For the **suggestion** overview we also need a priority and an optional Linear
link. Because a suggestion is just a ticket whose `subcategory = "suggestion"`,
we can reuse the ticket's existing Linear columns (`linearIssueKey`,
`linearIssueUrl`, added by [BUG_TO_LINEAR.md](BUG_TO_LINEAR.md)) and add one field:

```graphql
  suggestionPriority: String   # NEW, nullable: "nice_to_have" | "worth_pursuing"
```

> **Why reuse the Linear columns rather than add new ones:** a ticket is only ever
> *one* thing — a bug or a suggestion, not both — so the same `linearIssue*`
> columns can carry whichever link applies. Fewer columns, same UI badge.

---

## UI

### On the ticket

```
  ┌────────────────────────────────────────────────┐
  │ Re: kan niet inloggen                            │
  │ [ Product ▾ ]  [ login ▾ ]         ← two chips   │
  │  Level 1        Level 2 (editable dropdowns)     │
  └────────────────────────────────────────────────┘
```

Both chips are dropdowns. Changing either flips the ticket to
`classificationSource = "manual"`.

### The suggestions overview

A dedicated view listing every ticket where `subcategory = "suggestion"`:

```
  SUGGESTIONS                                          filter: [ All ▾ ]
  ─────────────────────────────────────────────────────────────────────
  Priority          Suggestion (from ticket)              Linear
  ──────────        ───────────────────────────────       ─────────────
  ● worth pursuing  Bulk-export signed contracts           🔗 DEV-142
  ○ nice-to-have    Dark mode for the editor               (link…)
  ○ nice-to-have    Custom email footer per user           (link…)
  ● worth pursuing  SSO with Microsoft                     🔗 DEV-155
```

- Priority is set by the agent (two states, default blank until triaged).
- **"Link…"** opens a small action to attach a Linear issue URL to the ticket
  (manual paste in v1). Once linked, the row shows the Linear key as a badge,
  exactly like the bug flow.

---

## Success Metrics

- ≥90% of Legal/Product tickets receive a Level-2 subcategory that an agent does
  **not** need to correct (measured on a sample, same bar as today's Level-1 goal).
- The suggestions overview exists and every suggestion in it has a priority within
  a week of the feature landing (no un-triaged suggestions piling up).
- Reduction in "we promised a feature that was never going to happen" — tracked
  qualitatively with CS in the first month.

---

## Open Questions

| # | Question | Owner | Needed by |
|---|---|---|---|
| 1 | Confirm the **full** Level-2 subcategory lists for Legal and Product (the meeting gave a starter set with "etc."). | Sofie / Legal | before build |
| 2 | Should the subcategory list be editable in the app (admin UI) or is a config file edited by a developer acceptable for v1? | Jurgen | before build |
| 3 | Do we want two priority levels only, or a third (e.g. "not now")? | Sofie / Jurgen | before build |
| 4 | Should linking a suggestion to Linear stay manual (paste URL) or reuse the automatic n8n hand-off from the bug flow? | Jurgen | v1 vs v2 |
