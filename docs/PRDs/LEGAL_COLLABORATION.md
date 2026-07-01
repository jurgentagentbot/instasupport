# Legal Collaboration — Product Requirements Document

**Status:** Draft (v1)
**Author:** Jurgen
**Date:** 2026-07-01
**Source:** CS feedback session, 2026-07-01 (Sofie Lamiroy). [Transcript](https://notes.granola.ai/t/64d3fa9c-b72a-4160-b7df-75c7982b175c-00demib2)
**Feature owner:** Support + Legal (Carla coordination)
**Builds on:** Phase 3 classification (the `legal` label) and Phase 4 AI drafts (`Draft` table + Copilot tab).

---

## TL;DR

Legal questions bounce badly between CS and Legal today. Legal has to **fully
re-explain the context** to CS every time, who then logs it by hand — a major
time sink — and refinements to a reply happen over **screenshots pasted into
Google Chat**. This PRD does two things:

1. **Push a mini-summary to Google Chat** the moment a legal ticket arrives, with
   a link straight back to the ticket — so Legal sees the case *in situ* and acts,
   instead of being re-briefed.
2. **Add a comments / annotation thread on the ticket (and on the AI draft)** so
   Legal and CS can refine the reply *in the tool*, replacing the screenshot
   ping-pong.

```
  TODAY                                     AFTER
  ─────                                     ─────
  legal ticket arrives                      legal ticket arrives
    │                                         │
    ▼                                         ▼  auto mini-summary + link
  CS reads it, screenshots it,              Google Chat: "⚖ New legal ticket:
  pastes into Google Chat,                   ontbinding en vereffening — <link>"
  re-explains to Legal by hand                │
    │                                         ▼  Legal clicks, reads the ticket,
  Legal replies in chat with                  comments on the AI draft directly:
  more screenshots                            "cite art. X, not Y" — in the tool
```

---

## Problem Statement

- **Communication is inefficient.** The current flow forces Legal to explain the
  full context to CS, who then logs it — duplicated effort on every legal ticket.
- **Refinement lives in Google Chat as screenshots.** There's no record on the
  ticket of *why* a reply was worded a certain way or what legal basis applies.
- **Carla's goal:** Legal should be able to *just look at the ticket and act*,
  without a full re-explanation each time.

---

## Goals

1. **Zero re-briefing.** When a legal ticket comes in, Legal receives a concise
   summary in Google Chat with a deep link — enough to open the ticket and act.
2. **Refine in-place.** A comment/annotation section on the ticket lets CS or
   Legal leave notes, and lets Legal respond *directly to the AI-generated draft*
   with corrections or the legal basis.
3. **A durable record.** The context and the back-and-forth live on the ticket,
   not in a chat scroll — findable later.

### Non-Goals

- **Not replacing Google Chat as the team's chat tool** — we only *post into* it
  (a notification), we don't rebuild messaging.
- **No real-time co-editing of the draft** (Google-Docs style). Comments are
  threaded notes, not live cursors.
- **The AI does not act on comments automatically in v1.** A human reads the
  legal correction and updates the reply. (Feeding comments back into a
  regenerated draft is a candidate for v2.)

---

## Part 1 — Mini-summary → Google Chat

Reuses the exact **n8n + LLM** pattern already used for classify / draft /
bug-writer: the app hands the ticket to an n8n workflow, the LLM writes a short
summary, and n8n posts it to a Google Chat space via an incoming webhook.

```
  ticket classified "legal"
        │  (trigger: on classification, same hook point as the draft-writer)
        ▼
  app ──► n8n "legal-notify" workflow
              │  LLM writes a 2–3 line summary
              │  (who, what they need, subcategory, urgency)
              ▼
          Google Chat space  "Legal – Support"
          ┌──────────────────────────────────────────────┐
          │ ⚖  New legal ticket                            │
          │ Maes & Partners — ontbinding en vereffening    │
          │ "Client asks whether the liquidation balance   │
          │  must be filed before dissolution."            │
          │ 🔗 Open ticket                                  │
          └──────────────────────────────────────────────┘
```

- **Trigger:** when a ticket is classified `legal` (Level 1), reusing the
  classification hook. If the two-level labelling from
  [LABELLING_AND_CATEGORISATION.md](LABELLING_AND_CATEGORISATION.md) ships, the
  Level-2 subcategory is included in the summary.
- **The link** is a deep link into the ticket in this tool.
- **Replaces** the current screenshot-into-chat workflow.

> **Config needed:** a Google Chat **space** for Legal and an **incoming webhook
> URL** for it (stored server-side, same secret pattern as other n8n credentials).
> See Open Questions #1.

---

## Part 2 — Comments / annotations on the ticket & draft

A comment thread attached to the ticket. Any agent (CS or Legal) can add a
comment; comments can be **general** (on the ticket) or **anchored to the AI
draft** (a correction to the proposed reply).

```
  ┌─ Copilot / Draft tab ─────────────────────────────────────┐
  │ AI draft:                                                   │
  │  "Dear ..., regarding the dissolution, you must first ..."  │
  │                                                             │
  │  ┌─ Comments ──────────────────────────────────────────┐   │
  │  │ Carla (Legal) · 10:14                                │   │
  │  │  "Cite art. 2:80 W.Venn., not the old code. Also     │   │
  │  │   the balance must be filed BEFORE dissolution."     │   │
  │  │                                                       │   │
  │  │ Sofie (CS) · 10:20                                    │   │
  │  │  "Updated the reply, thanks 🙏"                       │   │
  │  │                                                       │   │
  │  │ [ Add a comment…                            ] [Post]  │   │
  │  └──────────────────────────────────────────────────────┘  │
  └─────────────────────────────────────────────────────────────┘
```

### Data model

One small new table (mirrors the shape of `TicketReply` / `Draft`):

```graphql
type TicketComment @table {
  id: UUID! @default(expr: "uuidV4()")
  ticket: Ticket!               # which ticket
  authorEmail: String!          # = getSessionUser().email
  body: String!
  onDraftId: UUID               # nullable: if set, the comment annotates a specific Draft
  createdAt: Timestamp! @default(expr: "request.time")
}
```

- **Internal-only:** comments never leave the tool and are never sent to the
  customer (distinct from `TicketReply`, which does send).
- Attribution comes from login (Phase 2), same as `claimedBy` / `sentBy`.

---

## Success Metrics

- Legal opens a ticket from the Chat link without a separate re-briefing message
  (measured qualitatively with Carla/Legal in the first month).
- % of legal tickets that get at least one Chat notification within ~1 minute of
  classification (target: 100%).
- Screenshot-into-chat volume for legal cases drops noticeably (qualitative).

---

## Open Questions

| # | Question | Owner | Needed by |
|---|---|---|---|
| 1 | Which Google Chat space, and who creates the incoming webhook? | Jurgen / Legal | before build |
| 2 | Should the Chat notification fire for **all** legal tickets, or only certain subcategories / above a confidence bar? | Carla / Sofie | before build |
| 3 | Do comments need edit/delete, or is append-only (like replies) fine for v1? | Jurgen | before build |
| 4 | v2: should a legal comment on a draft trigger an AI *re-draft* that incorporates the correction? | Jurgen | later |
