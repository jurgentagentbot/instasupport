# Instaclause Support Hub — Agent Guide

Shared instructions for coding agents working in this repo. `CLAUDE.md` is a
symlink to `AGENTS.md`, so Claude Code and other agents read the same guidance.

## Project

Instaclause Support Hub — a shared support inbox that ingests support email,
triages it with AI, drafts replies, and lets the team approve and send.

- Product requirements: [PRDs/PRD.md](PRDs/PRD.md)
- Implementation plan: [PRDs/IMPLEMENTATION_PLAN.md](PRDs/IMPLEMENTATION_PLAN.md)
- HubSpot contact-enrichment plan: [PRDs/HUBSPOT_CONTACT_ENRICHMENT.md](PRDs/HUBSPOT_CONTACT_ENRICHMENT.md)

## Stack & how to run

- Next.js 14 (App Router) + React 18 + TypeScript.
- Firebase: App Hosting (deploy target) + Data Connect (Cloud SQL / Postgres database).
- Gmail API (`googleapis`) for reading the support mailbox.
- Node 22 (see `.nvmrc`).

Run locally:

1. `npm install`
2. `npm run authorize` — one-time Google sign-in (as `development@instaclause.com`)
   that connects the mailbox and saves a long-lived token to `.secrets/`.
3. Start the local emulators — the **Data Connect** (database) and **Auth** (login)
   emulators: `firebase emulators:start --only dataconnect,auth`. These are free,
   run on your own Mac (no cloud, no cost), and need no Firebase console setup. The
   database's data lives under `dataconnect/.dataconnect/pgliteData/`; the app finds
   both via env vars in `.env.local` (gitignored): `DATA_CONNECT_EMULATOR_HOST` and
   `FIREBASE_AUTH_EMULATOR_HOST`.
4. `npm run dev` → http://localhost:4000
5. **Sign in.** You'll land on `/login`. Click **Sign in with Google** — the Auth
   emulator shows a fake account picker; add an account with an **@instaclause.com**
   email to get in. (A non-@instaclause.com email is rejected — that's the gate.)
6. In the app, click **Sync inbox → tickets** to pull recent mailbox email into
   the tickets queue. It's idempotent (keyed on the email's id), so clicking it
   again only picks up new mail — it never creates duplicates.

### Going live with real login (not needed for local dev)

Local dev uses the free Auth emulator, so the steps below are only for a real
deployment. In the Firebase console for `instasupport-app-development`: (a) enable
the **Google** sign-in provider, (b) register a **Web App** and copy its config.
Then, instead of the three `*_AUTH_EMULATOR_*` lines in `.env.local`, set the real
`NEXT_PUBLIC_FIREBASE_API_KEY` and `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`. The server
verifies tokens with the App Hosting service account (already configured for the
database). No code changes — only env vars flip, exactly like the database.

## What's wired up today

The inbox now runs off a **real database** and is behind **real login**. The whole
app is gated by Google sign-in restricted to `@instaclause.com` (Firebase Auth;
the local Auth emulator in dev). Incoming email is saved as **tickets** in Data
Connect (Postgres), and the inbox reads its queue from there — not from Gmail
directly. Two ticket actions work end-to-end: **Sync** (pull recent mailbox email
in as tickets) and **Claim** (an agent grabs a ticket — a real, race-safe database
write, so two people can't claim the same one, and it records *who* claimed it by
their email).

Still to come: AI triage (auto-classify), AI draft replies, and sending replies
back out. Reply attribution (`sentBy`) lands when the send-reply feature is built.

```
  ┌─────────────────────┐   click "Sync"   ┌───────────────────────────┐
  │  Gmail mailbox       │ ──────────────►  │ POST /api/tickets/sync    │
  │  (development@)      │   read recent    │  read mail → save tickets │
  └─────────────────────┘                  └─────────────┬─────────────┘
                                                          │ write
                                                          ▼
                                            ┌───────────────────────────┐
   claim a ticket ─► POST /api/tickets/     │  Data Connect / Postgres   │
                        claim ──── write ─► │  (local emulator in dev)   │ ◄ source of
                                            └─────────────┬─────────────┘    truth for
                                                          │ read              the queue
                                                          ▼
   app/page.tsx        ◄──── tickets ────── ┌───────────────────────────┐
   + app/components/                        │ GET /api/tickets          │
                                            └───────────────────────────┘
```

## Where things live

- `app/page.tsx` — the single inbox screen; loads the queue from `/api/tickets`
  and drives the **Sync** and **Claim** actions.
- `app/components/` — UI pieces: LeftRail, ConversationList, Thread, DetailsPanel,
  Avatar, Icon.

Ticket API — what the browser talks to:

- `app/api/tickets/route.ts` — `GET`: the queue. Returns database tickets already
  mapped into the `Conversation` shape, so the existing components render them unchanged.
- `app/api/tickets/sync/route.ts` — `POST`: reads the connected mailbox and saves
  each email as a ticket. Temporary stand-in for automatic ingestion.
- `app/api/tickets/claim/route.ts` — `POST`: the current agent claims a ticket.
- `app/api/internal/tickets/route.ts` — internal "doorway" for our own automation
  (create / claim), gated by an `INTERNAL_API_SECRET` header; never called by the browser.
- `app/api/conversations/route.ts` — older endpoint that returns **live** Gmail.
  Still present, but the inbox now reads tickets from the database instead.

Server-side helpers (`lib/`, never run in the browser):

- `lib/tickets.ts` — all ticket database operations (list / create / claim) in one
  place, plus the mapping from a database ticket to the UI's `Conversation` shape.
- `lib/dataconnect-admin.ts` — the single privileged connection to the database.
  One env var (`DATA_CONNECT_EMULATOR_HOST`) decides local emulator vs real Cloud SQL.
- `lib/auth.ts` — server-side login: verifies the Firebase session cookie, enforces
  the `@instaclause.com` domain, and exposes `getSessionUser()` (who's the caller?).
- `lib/auth-shared.ts` / `lib/firebase-client.ts` — the allowed-domain constant and
  the browser-side Google sign-in (talks to the Auth emulator locally).
- `lib/gmail.ts` — reads and cleans up Gmail threads (`fetchConversations` for the
  live view, `fetchInboxTickets` for Sync). Server-only; touches `.secrets/`.
- `lib/mockData.ts` — shared **types** (`Conversation`, `Message`, …) and constants
  (channels, avatars). Its old sample conversations are no longer rendered.
- `lib/icons.ts` — icon definitions.

Database & generated client:

- `dataconnect/` — database schema + queries/mutations (Tickets, Drafts, Replies,
  and Notion knowledge-base chunks). **Tickets are live**; Drafts/Replies and the
  vector / RAG knowledge-base pieces are defined but not used yet.
- `src/dataconnect-generated/` — auto-generated database client. Do not hand-edit.
- `.secrets/` — OAuth client config + mailbox token. Gitignored; never commit.

## Styling

Source of truth is the design tokens in `app/colors_and_type.css` plus the ported
component styles in `app/globals.css`. Match those values.

## Git workflow

**Never push directly to `main`.** Always:
1. Create a new branch for the change.
2. Commit the work to that branch.
3. Do a code review of the diff before opening a PR — check for mistakes, unintended changes, and anything that looks wrong.
4. Run a security scan — check for exposed secrets, insecure code, or OWASP Top 10 issues.
5. Open a Pull Request (PR) on GitHub for review.
6. Only merge to `main` after the PR is approved.

## Notes

- Use ASCII diagrams and text wireframes as much as possible when explaining
  things — flows, how components connect, data movement, and screen/UI layouts.
  Draw a box-and-arrow diagram or wireframe instead of (or alongside) prose.
- Private, per-user working preferences live in `CLAUDE.local.md` (not checked in).
