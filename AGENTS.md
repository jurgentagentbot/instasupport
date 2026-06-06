# Instaclause Support Hub — Agent Guide

Shared instructions for coding agents working in this repo. `CLAUDE.md` is a
symlink to `AGENTS.md`, so Claude Code and other agents read the same guidance.

## Project

Instaclause Support Hub — a shared support inbox that ingests support email,
triages it with AI, drafts replies, and lets the team approve and send.

- Product requirements: [PRDs/PRD.md](PRDs/PRD.md)
- Implementation plan: [PRDs/IMPLEMENTATION_PLAN.md](PRDs/IMPLEMENTATION_PLAN.md)

## Stack & how to run

- Next.js 14 (App Router) + React 18 + TypeScript.
- Firebase: App Hosting (deploy target) + Data Connect (Cloud SQL / Postgres database).
- Gmail API (`googleapis`) for reading the support mailbox.
- Node 22 (see `.nvmrc`).

Run locally:

1. `npm install`
2. `npm run authorize` — one-time Google sign-in (as `development@instaclause.com`)
   that connects the mailbox and saves a long-lived token to `.secrets/`.
3. `npm run dev` → http://localhost:4000

## What's wired up today

The inbox now shows **real email** from the connected `development@instaclause.com`
mailbox. Everything else is still to come: AI triage, AI draft replies, sending
replies, saving anything to the database, and login/auth are **not** connected yet.

```
  Gmail (development@)         Next.js                      Browser
  ────────────────────        ─────────────────────        ──────────────
  inbox threads  ──read──►     /api/conversations    ──►    app/page.tsx
                              (lib/gmail.ts,                 + app/components/
                               read-only OAuth)
```

## Where things live

- `app/page.tsx` — the single inbox screen; fetches `/api/conversations` on load.
- `app/components/` — UI pieces: LeftRail, ConversationList, Thread, DetailsPanel,
  Avatar, Icon.
- `app/api/conversations/route.ts` — server endpoint that returns live mail.
- `lib/gmail.ts` — reads and cleans up Gmail threads into the UI's `Conversation` shape
  (server-only; touches `.secrets/`).
- `lib/mockData.ts` — now holds the shared **types** (`Conversation`, `Message`, …)
  and constants (channels, avatars). Its old sample conversations are no longer rendered.
- `lib/icons.ts` — icon definitions.
- `dataconnect/` — database schema + queries/mutations (Tickets, Drafts, Replies,
  and Notion knowledge-base chunks). **Defined but not yet connected to the UI.**
  The vector / RAG knowledge-base pieces are parked (commented out for now).
- `src/dataconnect-generated/` — auto-generated database client. Do not hand-edit.
- `.secrets/` — OAuth client config + mailbox token. Gitignored; never commit.

## Styling

Source of truth is the design tokens in `app/colors_and_type.css` plus the ported
component styles in `app/globals.css`. Match those values.

## Notes

- Use ASCII diagrams and text wireframes as much as possible when explaining
  things — flows, how components connect, data movement, and screen/UI layouts.
  Draw a box-and-arrow diagram or wireframe instead of (or alongside) prose.
- Private, per-user working preferences live in `CLAUDE.local.md` (not checked in).
