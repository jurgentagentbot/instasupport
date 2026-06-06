# Instaclause Support Hub

A shared support inbox for the Instaclause team. It pulls support emails from Gmail, saves them as tickets in a database, and lets team members claim and respond to them. AI triage and draft replies are coming next.

```
  Gmail mailbox          POST /api/tickets/sync
  (development@) ──────► read mail → save as tickets
                                        │
                                        ▼
                              Postgres database
                              (Data Connect)
                                        │
                                        ▼
  Browser inbox  ◄──── GET /api/tickets (ticket queue)
```

## What works today

- **Login** — Google sign-in restricted to `@instaclause.com` accounts
- **Sync** — pull recent mailbox emails in as tickets (safe to run repeatedly; never creates duplicates)
- **Claim** — an agent grabs a ticket; race-safe so two people can't claim the same one

## Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 14 (App Router) + React 18 + TypeScript |
| Database | Firebase Data Connect (Cloud SQL / Postgres) |
| Auth | Firebase Authentication (Google sign-in) |
| Hosting | Firebase App Hosting |
| Email | Gmail API (`googleapis`) |
| Runtime | Node 22 |

## Running locally

**Prerequisites:** Node 22, Firebase CLI, a Google account with access to the `development@instaclause.com` mailbox.

```bash
# 1. Install dependencies
npm install

# 2. One-time mailbox authorisation (saves a token to .secrets/)
npm run authorize

# 3. Start the local database + auth emulators (free, runs on your machine)
firebase emulators:start --only dataconnect,auth

# 4. In a separate terminal, start the app
npm run dev
# → http://localhost:4000
```

Then open http://localhost:4000, click **Sign in with Google**, and add a fake `@instaclause.com` account in the emulator's account picker. Once signed in, click **Sync inbox → tickets** to load emails into the queue.

### Environment variables (`.env.local`)

```
DATA_CONNECT_EMULATOR_HOST=...
FIREBASE_AUTH_EMULATOR_HOST=...
INTERNAL_API_SECRET=...
```

These are gitignored. Ask a teammate for the values.

## Project structure

```
app/
  page.tsx                  Main inbox screen
  login/page.tsx            Sign-in page
  api/
    tickets/                Ticket queue (GET), sync (POST), claim (POST), read, status
    internal/tickets/       Internal automation endpoint (requires INTERNAL_API_SECRET)
    conversations/          Legacy live-Gmail endpoint (still present, not used by inbox)
    reply/                  Send a reply (in progress)
    thread/                 Fetch a full thread
  components/               UI: LeftRail, ConversationList, Thread, DetailsPanel, Avatar, Icon

lib/
  tickets.ts                All ticket database operations + UI mapping
  dataconnect-admin.ts      Privileged database connection
  auth.ts                   Server-side session verification
  auth-shared.ts            Shared allowed-domain constant
  firebase-client.ts        Browser-side Firebase/Auth setup
  gmail.ts                  Gmail API helpers

dataconnect/
  schema/schema.gql         Database schema (Tickets, Drafts, Replies, knowledge base)
  connector/                Queries and mutations used by the app

src/dataconnect-generated/  Auto-generated database client — do not edit by hand
```

## What's coming next

- AI triage — auto-classify incoming tickets by topic and urgency
- AI draft replies — generate a suggested reply for the agent to review
- Send replies — approve and send a reply back through Gmail
- HubSpot enrichment — attach contact data to each ticket automatically

See [`PRDs/PRD.md`](PRDs/PRD.md) and [`PRDs/IMPLEMENTATION_PLAN.md`](PRDs/IMPLEMENTATION_PLAN.md) for the full roadmap.

## Deploying

The app deploys to Firebase App Hosting. To switch from the local emulators to real Firebase services, update `.env.local` to use the real `NEXT_PUBLIC_FIREBASE_API_KEY` and `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` — no code changes needed.
