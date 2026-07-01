# Knowledge Base / Notion Single Source of Truth — Product Requirements Document

**Status:** Draft (v1 — mostly already built; this PRD captures the remaining gaps)
**Author:** Jurgen
**Date:** 2026-07-01
**Source:** CS feedback session, 2026-07-01 (Sofie Lamiroy). [Transcript](https://notes.granola.ai/t/64d3fa9c-b72a-4160-b7df-75c7982b175c-00demib2)
**Feature owner:** Support team (Sofie owns the Notion pages)
**Builds on:** Phase 4 — the Notion → `KbChunk` sync already shipped ([lib/kb.ts](../../lib/kb.ts), [docs/n8n](../n8n)).

---

## TL;DR

**This is largely done already.** The tool already syncs Notion pages into the
database as embedded chunks (`KbChunk`) and uses them to ground AI draft replies
with citations. This PRD exists mainly to (a) record that the meeting's ask is
substantially met, and (b) capture the small remaining gaps so nothing is assumed.

```
  Notion (single source of truth)          Already built
  ─────────────────────────────           ─────────────
  FAQs / KB articles  ──n8n kb-sync──►  KbChunk (chunks + embeddings)
                                              │
                                              ▼  used by the draft-writer
                                        AI draft reply + citations (Copilot tab)
```

---

## Problem Statement / Context

From the meeting:

- All FAQs and KB articles are **moving to Notion as the single source of truth**
  (this is in the OKRs).
- The tool **already pulls from Notion** via a mini database synced to the right
  pages.
- **Sofie has already created the links** to the correct Notion pages.

So the core capability is in place. What remains is confirmation and housekeeping,
not a new build.

---

## Goals

1. **Confirm Notion is the single source of truth** — all KB content the drafter
   uses comes from the synced Notion pages, with nothing hard-coded elsewhere.
2. **Confirm the right pages are synced** — the pages Sofie linked are the exact
   set the sync ingests (no missing pages, no stale extras).
3. **Confirm freshness** — editing a Notion page updates the drafter's knowledge
   within the expected window (the sync re-chunks by page, so edits don't leave
   stale chunks — see [dataconnect/schema/schema.gql](../../dataconnect/schema/schema.gql), `KbChunk` note AD-8).

### Non-Goals

- **No in-app KB editor.** The KB is authored **in Notion**; there is deliberately
  no upload/edit UI in the tool (unchanged from Phase 4).
- **No new KB storage or vector engine** — `KbChunk` + pgvector already do this.
- **No change to how citations work** — already grounded and re-checked
  server-side against `KbChunk`.

---

## What's already done vs. remaining

```
  ✅ DONE (Phase 4)                          🔲 REMAINING (this PRD)
  ─────────────────                          ──────────────────────
  Notion → chunk → embed → KbChunk           Verify the synced page set ==
  Vector search over KbChunk                   the pages Sofie linked
  Draft grounded in KB + citations           Confirm sync cadence / freshness
  Edited page re-chunks cleanly (AD-8)         meets the team's expectation
                                             Decide who "owns" adding new pages
                                               to the sync going forward
```

---

## Remaining work (small)

1. **Audit the synced page list.** Compare the Notion pages currently ingested by
   the kb-sync workflow against Sofie's list of "correct pages." Add any missing,
   remove any that shouldn't be there.
   *Verify:* every page on Sofie's list has rows in `KbChunk`; nothing extra does.
2. **Confirm freshness expectation.** Document how quickly a Notion edit shows up
   in drafts, and confirm that window is acceptable to the team.
   *Verify:* edit a test Notion page → the change appears in a new draft's citation
   within the expected window.
3. **Ownership.** Decide who adds a new Notion page to the sync when the KB grows
   (a self-serve step for Sofie, or a small dev task each time).

---

## Data model change

**None.** `KbChunk` already exists and is in use.

---

## Success Metrics

- 100% of the pages Sofie designated are represented in `KbChunk`.
- A Notion edit is reflected in AI drafts within the documented freshness window.
- No KB content is served from anywhere other than the Notion-synced corpus.

---

## Open Questions

| # | Question | Owner | Needed by |
|---|---|---|---|
| 1 | What is the exact list of Notion pages that should be the KB, and does it match what the sync ingests today? | Sofie | now |
| 2 | What sync cadence do we run today, and is it fast enough for the team? | Jurgen | now |
| 3 | Should adding a new Notion page to the sync be self-serve for Sofie, or a dev step? | Jurgen / Sofie | before KB grows |
