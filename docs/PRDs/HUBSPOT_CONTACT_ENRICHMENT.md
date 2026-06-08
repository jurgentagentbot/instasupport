# Plan — Fill the Contact panel from HubSpot, by sender email

## Context

In the inbox today, the right-hand **Contact** panel shows almost nothing for
real email. Gmail only hands us the sender's **email** and **name** — so the
**phone, company, job title, and location** rows sit blank (it's hard-coded as
empty in [lib/gmail.ts:251](../lib/gmail.ts#L251):
`contact: { role: '', email, phone: '', company: '', location: '' }`).

The fix: when you open a conversation, take the **sender's email address**, look
it up in **HubSpot** (your CRM — the system that holds customer & company
records), and fill those blank rows with the real identity.

- **Direction:** read *from* HubSpot into our panel (we don't write anything back).
- **Storage:** live lookup each time — nothing saved in our database. Always
  fresh; no new tables; smallest possible change.

```
   TODAY                                  AFTER THIS CHANGE
   ─────                                  ─────────────────
   Contact                                Contact
   ───────                                ───────
   ✉  team@mail.instaclause.be            ✉  lieve@maespartners.be
   ☎  (blank)                             ☎  +32 9 234 11 80      ◄ from HubSpot
   🏢 (blank)               ──►           🏢 Maes & Partners       ◄ from HubSpot
   📍 (blank)                             📍 Gent, Belgium         ◄ from HubSpot
      role: (blank)                          Accountant · Maes…   ◄ from HubSpot
```

## How it will work (the flow)

The lookup runs **on the server** (so the secret HubSpot key never reaches the
browser), only **when you open a conversation** (not for the whole inbox — that
would be dozens of needless calls and could hit HubSpot's rate limits).

```
 Browser (Contact panel)            Next.js server                 HubSpot CRM
 ───────────────────────            ───────────────                ───────────
 open a conversation
   │  sender's email
   ▼
 GET /api/contact?email=…  ───────►  app/api/contact/route.ts
                                      │  calls lib/hubspot.ts
                                      ▼
                                     1) search contact by email  ──►  /crm/v3/objects/
                                        ◄── name, title, phone        contacts/search
                                     2) get its company          ──►  /crm/v3/objects/
                                        ◄── company name, city        companies/{id}
                                      │  map → our Contact shape
   ◄──────  { contact } or null  ◄───┘
   │
   ▼
 fill the rows (or show
 "Not in HubSpot")
```

This mirrors the **existing pattern** in the repo: a thin server route over a
focused server-only `lib/*.ts` helper, exactly like
[app/api/conversations/route.ts](../app/api/conversations/route.ts) sits over
[lib/gmail.ts](../lib/gmail.ts).

## Field mapping (HubSpot → our Contact panel)

The panel already has the right fields — see the `Contact` type in
[lib/mockData.ts:19-25](../lib/mockData.ts#L19-L25). No type changes needed.

| Panel row | Filled from HubSpot |
|-----------|---------------------|
| role      | contact `jobtitle` + " · " + company `name` (matches prototype style "Accountant · Maes & Partners") |
| email     | kept from Gmail (always present) |
| phone     | contact `phone` (fall back to company `phone`) |
| company   | company `name` (fall back to contact `company` property) |
| location  | `city` + ", " + `country` |

Any field HubSpot doesn't have just stays blank — no breakage.

## The work (4 steps, each verifiable)

### Step 1 — Get a HubSpot access key *(needs a HubSpot admin — likely you)*
A **Private App token** is a single secret string that lets our server read
HubSpot. In HubSpot: **Settings → Integrations → Private Apps → Create**, grant
read scopes `crm.objects.contacts.read` and `crm.objects.companies.read`, copy
the token. Store it as `HUBSPOT_TOKEN=...` in **`.env.local`** (server-only,
gitignored — same place/pattern as `INTERNAL_API_SECRET`).
*Verify:* a quick `curl` to the HubSpot search endpoint returns a known contact.

### Step 2 — New file `lib/hubspot.ts`
One exported function, `lookupContactByEmail(email)`, server-only:
1. `POST /crm/v3/objects/contacts/search` filtering `email EQ <email>`, asking for
   `firstname,lastname,jobtitle,phone,city,country,company`.
2. If no match → return `null`.
3. Fetch the associated company (`GET /crm/v3/objects/contacts/{id}?associations=companies`,
   then `GET /crm/v3/objects/companies/{id}?properties=name,domain,city,country,phone`).
4. Map into the existing `Contact` shape per the table above.
Plain `fetch` with `Authorization: Bearer ${process.env.HUBSPOT_TOKEN}` — no new
dependency. If the token is missing or HubSpot errors, return `null` (the panel
then just shows the Gmail data — the feature degrades quietly, never crashes).
*Verify:* known email → mapped object; unknown email → `null`.

### Step 3 — New route `app/api/contact/route.ts`
A tiny `GET` that reads `?email=`, calls `lookupContactByEmail`, returns
`{ contact }` (or `{ contact: null }`). `runtime = 'nodejs'`, `dynamic =
'force-dynamic'` — identical conventions to the conversations route.
*Verify:* open `http://localhost:4000/api/contact?email=known@example.com` →
JSON with the contact; an unknown email → `{ contact: null }`.

### Step 4 — Wire the Contact panel
In [app/components/DetailsPanel.tsx](../app/components/DetailsPanel.tsx), add a
small `useEffect` that fires when the open conversation's `conv.contact.email`
changes: fetch `/api/contact?email=…`, hold the result in local state, and
**overlay** any non-empty HubSpot fields on top of the Gmail contact before
rendering the `cinfo` rows. Three visible states:
- **Looking up** — subtle "Looking up in HubSpot…" while it loads.
- **Found** — rows fill in.
- **Not in HubSpot** — small muted note; email still shown.
A tiny in-memory `Map` keyed by email avoids re-fetching when you flip tabs or
re-open the same conversation (this is just session hygiene, *not* DB storage).
*Verify in browser:* open a conversation whose sender exists in HubSpot → panel
fills; open one that doesn't → "Not in HubSpot".

## Files

| File | Change |
|------|--------|
| `lib/hubspot.ts` | **new** — `lookupContactByEmail(email)` |
| `app/api/contact/route.ts` | **new** — `GET ?email=` doorway |
| `app/components/DetailsPanel.tsx` | **edit** — fetch on open + 3 states + overlay |
| `.env.local` | **edit** — add `HUBSPOT_TOKEN` |

No database, schema, or `Contact`-type changes. No new npm packages.

## Risks / notes (plain terms)

- **Needs a HubSpot admin** to mint the token (Step 1). Without it, nothing can
  be built — this is the one external dependency, flagged up front.
- **Rate limits:** Private Apps allow ~100+ calls per 10 seconds. On-demand
  lookups + the per-email cache keep us far under that.
- **Shared/role senders** (e.g. `support@…`) often aren't a person in HubSpot →
  you'll see "Not in HubSpot". That's expected, not a bug.
- **Privacy:** the token lives only on the server; the browser only ever receives
  the handful of mapped display fields.

## Verification (end to end)

1. Add `HUBSPOT_TOKEN` to `.env.local`, restart `npm run dev`.
2. `curl "http://localhost:4000/api/contact?email=<a real HubSpot contact>"`
   → returns the mapped identity.
3. In the app at http://localhost:4000, open that contact's conversation → the
   Contact panel shows their company / phone / role / location.
4. Open a conversation from someone not in HubSpot → "Not in HubSpot".
