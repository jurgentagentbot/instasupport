# Automatic ingestion (`/api/ingest` + Cloud Scheduler)

This is how new support email turns into tickets **automatically**, without anyone
clicking the **Sync** button. (The manual Sync button still works — this just adds
a robot that does the same thing every minute.)

## The picture

```
  ┌──────────────────┐   every 60s    ┌─────────────────────────────────┐
  │  Cloud Scheduler │ ─────────────► │ POST /api/ingest                │
  │  (Google's cron) │  sends header  │  • checks x-ingest-secret       │
  └──────────────────┘  x-ingest-     │  • reads Gmail → upsert tickets │
                        secret: ••••   └──────────────────┬──────────────┘
                                                          │ idempotent
                                                          ▼  (keyed on thread id)
                                            ┌───────────────────────────┐
                                            │  Data Connect / Postgres   │
                                            └───────────────────────────┘

  Same engine as the manual button:
     "Sync" button ─► POST /api/tickets/sync ─┐
                                              ├─► syncInboxToTickets() ─► DB
     Cloud Scheduler ─► POST /api/ingest ─────┘
```

Both routes call the same `syncInboxToTickets()` helper in `lib/tickets.ts`, so
they behave identically. The only difference is **who is allowed to call them**:

| Route | Who calls it | How it's protected |
|---|---|---|
| `/api/tickets/sync` | a logged-in human (the Sync button) | Google login session |
| `/api/ingest` | Cloud Scheduler (a robot) | shared secret header |

A scheduler has no Google login, so `/api/ingest` is gated by a **shared secret**
instead: the caller must send an `x-ingest-secret` header whose value matches the
`INGEST_SECRET` environment variable. No match → `401 unauthorized`.

## Testing it locally

Locally `INGEST_SECRET` is usually unset, so the gate is open (the route only
listens on your own Mac). With the app running (`npm run dev`):

```bash
curl -X POST http://localhost:4000/api/ingest
# → {"created":3,"total":20}   (3 new tickets, 20 emails seen)
```

To test the secret gate locally, add `INGEST_SECRET=test123` to `.env.local`,
restart `npm run dev`, then:

```bash
curl -X POST http://localhost:4000/api/ingest                      # → 401
curl -X POST http://localhost:4000/api/ingest -H "x-ingest-secret: test123"  # → ok
```

## Going live (production setup)

Two one-time steps. Both need access to the Google Cloud / Firebase project
(`instasupport-app-development`).

### 1. Create the shared secret

Pick a long random value (the robot's password) and store it in Google Cloud
Secret Manager. The deployed app already expects it — `apphosting.yaml` references
a secret named `INGEST_SECRET`.

```bash
firebase apphosting:secrets:set INGEST_SECRET
# paste a long random string when prompted; grant the backend access when asked
```

Keep that value handy — Cloud Scheduler needs the exact same string.

### 2. Create the Cloud Scheduler job

This is the cron that fires every 60 seconds. Replace `<DEPLOYED_URL>` with your
App Hosting URL and `<THE_SAME_SECRET>` with the value from step 1.

```bash
gcloud scheduler jobs create http instasupport-ingest \
  --project=instasupport-app-development \
  --location=europe-west1 \
  --schedule="* * * * *" \
  --uri="https://<DEPLOYED_URL>/api/ingest" \
  --http-method=POST \
  --headers="x-ingest-secret=<THE_SAME_SECRET>" \
  --attempt-deadline=120s
```

- `--schedule="* * * * *"` is standard cron for "every minute" (the tightest cron
  allows). That meets the ≤60s ingestion goal.
- `--attempt-deadline=120s` gives one pass time to finish before it's retried.

To verify, run it once by hand and watch for new tickets:

```bash
gcloud scheduler jobs run instasupport-ingest --location=europe-west1
```

To pause / resume / delete later:

```bash
gcloud scheduler jobs pause  instasupport-ingest --location=europe-west1
gcloud scheduler jobs resume instasupport-ingest --location=europe-west1
gcloud scheduler jobs delete instasupport-ingest --location=europe-west1
```

## ⚠️ Important prerequisite — the deployed app needs Gmail access

Ingestion reads Gmail using the OAuth token in `.secrets/token.json` on the local
filesystem (`lib/gmail.ts`). That folder is **gitignored and does not exist in the
deployed container**, so today **neither `/api/ingest` nor the manual Sync can read
Gmail in production** — they only work locally where `.secrets/` is present.

This is a **pre-existing gap**, not something this change introduced — but the
scheduler can't create tickets in production until it's fixed. Before relying on
auto-ingest live, the Gmail OAuth client + token must be made available to the
deployed app (e.g. stored in Secret Manager and loaded by `lib/gmail.ts` instead
of read from disk). Track that as a separate task.
