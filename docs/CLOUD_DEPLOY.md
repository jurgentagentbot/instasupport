# Deploying to the cloud (App Hosting + Data Connect)

This is the field guide for shipping changes to the live cloud app at
`instasupport-app-development`. It exists because deploying this project tripped us
up several times — the gotchas below each cost real debugging time, so they're
written down here so the next person doesn't rediscover them the hard way.

## The one thing to remember

There are **two separate deploys**, and doing one does NOT do the other:

```
  ┌────────────────────────────┐        ┌──────────────────────────────────┐
  │  1. APP CODE                │        │  2. DATABASE SCHEMA               │
  │     Firebase App Hosting    │        │     Firebase Data Connect         │
  │     (runs the Next.js app)  │        │     (the Cloud SQL table columns) │
  │                             │        │                                   │
  │  firebase apphosting:       │        │  firebase deploy --only           │
  │     rollouts:create ...     │        │     dataconnect                   │
  └────────────────────────────┘        └──────────────────────────────────┘
            ▲                                          ▲
            │  ships your .tsx / route / lib code      │  ships changes to
            │                                          │  dataconnect/schema/*.gql
            └──────────  these are independent  ───────┘
```

If you change a database field (anything in `dataconnect/schema/schema.gql`) **and**
the app code that uses it, you must run **both** deploys. Deploying only the app
gives you the classic error:

```
  Cannot query field "classificationSource" on type "Ticket"
```

…which just means: the app code is ahead of the database — the column the code asks
for doesn't exist in the cloud database yet because the DB deploy was skipped.

## Key facts about this project

| Thing | Value |
|---|---|
| Firebase / GCP project | `instasupport-app-development` |
| App Hosting backend | `instasupport` (region `europe-west4`) |
| Live URL | `https://instasupport--instasupport-app-development.europe-west4.hosted.app` |
| Data Connect service | `instasupport-service` (region `europe-west1`) |
| Cloud SQL instance / db | `instasupport-instance` / `instasupport-database` |
| Automatic builds on push | **DISABLED** — deploys are always manual (see below) |

---

## 1. Deploying the app code

Automatic builds are turned **off** for this backend, so a `git push` to `main`
does **not** deploy. You must trigger a rollout by hand:

```bash
firebase apphosting:rollouts:create instasupport \
  --git-branch main --force \
  --project instasupport-app-development
```

It builds from the named branch's latest commit and takes a few minutes. If it
fails, the current live version keeps serving (a failed rollout is safe).

### Gotcha: the all-or-nothing env block

The app's environment variables (Gmail credential, Firebase keys, database
pointers) all live in `apphosting.yaml` under `env:`. **They are applied as a
single unit.** If any one of them references a Secret Manager entry that doesn't
exist — or that the App Hosting service accounts can't read — the **entire** env
block silently fails to apply, and the deployed app comes up with **none** of its
environment variables.

This is what once broke cloud Sync: a reference to a missing secret knocked out
the Gmail credential too, and Sync returned `500 — Gmail credential missing`.

```
   apphosting.yaml env block
   ┌─────────────────────────────────────┐
   │ NEXT_PUBLIC_FIREBASE_* (plain)       │
   │ GMAIL_OAUTH_CLIENT  → secret  ✓      │  ALL of this is dropped
   │ INGEST_SECRET       → ✗ MISSING ─────┼──► if even ONE referenced
   │ INTERNAL_API_SECRET → ✗ MISSING ─────┤    secret can't be resolved
   └─────────────────────────────────────┘
```

### Managing secrets correctly

Any name used as `secret: <NAME>` in `apphosting.yaml` must (a) exist in Secret
Manager and (b) be readable by the App Hosting service accounts. The Firebase CLI
does both correctly in one step — **always prefer it over raw `gcloud`**, because
it grants both the runtime service account *and* the build-time service agent
(granting only the runtime account is not enough; the build step fails to resolve
the secret):

```bash
# create a secret (prompts for the value, or pipe it in)
firebase apphosting:secrets:set INGEST_SECRET --project instasupport-app-development

# grant the backend access (runtime + build-time accounts)
firebase apphosting:secrets:grantaccess INGEST_SECRET \
  --backend instasupport --project instasupport-app-development
```

These shared secrets (e.g. `INTERNAL_API_SECRET`) are also pasted into the matching
external system — for `INTERNAL_API_SECRET`, that's the n8n classifier's **Config**
node `internalSecret` field, so its callbacks to `/api/internal/tickets` are
accepted. **Never** commit a secret value to the repo.

---

## 2. Deploying the database schema

When you change `dataconnect/schema/schema.gql` (e.g. add a column to `Ticket`),
push it to the cloud database in three steps:

```bash
# (a) PREVIEW — see the SQL it wants to run, change nothing
firebase deploy --only dataconnect --dry-run --project instasupport-app-development

# (b) APPLY the table migration (the actual ALTER TABLE)
firebase dataconnect:sql:migrate --force --project instasupport-app-development

# (c) REGISTER the new schema + connector with the Data Connect service
firebase deploy --only dataconnect --force --project instasupport-app-development
```

### Is it safe? Read the preview.

The preview prints the exact SQL. **Adding nullable columns is non-destructive** —
existing rows keep their data; the new column is simply empty for old rows. Example
from a real migration here:

```sql
ALTER TABLE "public"."ticket"
  ADD COLUMN "classification_reasoning" text NULL,
  ADD COLUMN "classification_source"    text NULL
```

### Gotcha: the harmless "BREAKING" warning

Data Connect labels some changes `BREAKING` and refuses to proceed without
`--force`. Adding a required variable to a mutation (e.g. `classificationSource`)
gets this label because *if* an old client called that operation without the new
field, it would break. **In this project there are no external callers** — only our
own app calls these operations, and it always supplies the field — so the warning
is harmless and `--force` just acknowledges it. Always read the warning to confirm
it's only this contract change and not actual data loss.

---

## Diagnosing a cloud problem

The fastest way to find the real cause of a `500` (instead of guessing) is the
cloud logs — the app logs the actual error message:

```bash
# recent errors / a specific message
gcloud logging read 'textPayload:"api/tickets/sync"' \
  --project=instasupport-app-development --freshness=1h \
  --format='value(timestamp,textPayload)'

# what env vars / secrets the LIVE app actually has
gcloud run services describe instasupport \
  --project=instasupport-app-development --region=europe-west4 --format=json
```

---

## Quick reference: which deploy do I need?

| I changed… | App rollout | DB deploy |
|---|:---:|:---:|
| a React component / API route / `lib/*.ts` | ✅ | — |
| `apphosting.yaml` (env vars, secrets) | ✅ | — |
| `dataconnect/schema/*.gql` (table columns) | maybe* | ✅ |
| `dataconnect/connector/*.gql` (queries/mutations) | maybe* | ✅ |

\* If the code that *uses* the new field also changed, you need the app rollout too.
Order: deploy the **database first**, then the app — so the column exists before
the new code asks for it.
