# Integrations & Profile Context — Product Requirements Document

**Status:** Draft (v1)
**Author:** Jurgen
**Date:** 2026-07-01
**Source:** CS feedback session, 2026-07-01 (Sofie Lamiroy). [Transcript](https://notes.granola.ai/t/64d3fa9c-b72a-4160-b7df-75c7982b175c-00demib2)
**Feature owner:** Support team (Karen taking on support)
**Relates to:** [HUBSPOT_CONTACT_ENRICHMENT.md](HUBSPOT_CONTACT_ENRICHMENT.md) — that PRD *pulls HubSpot fields into the panel*; this one adds **direct links out** to HubSpot and **Custify**.

---

## TL;DR

When an agent opens a ticket, they need to jump to the customer's profile in the
**other tools** where the real account context lives — without hunting for it.
Two links, one priority order:

```
  Contact panel
  ─────────────
  🏢 Maes & Partners
  ↗ Open in Custify    ◄── PRIORITY: health scores + account data live here
  ↗ Open in HubSpot    ◄── company owner + CRM record (quickest win)
```

The **quickest win** is just a direct link — everything is already in those tools;
the agent just needs a one-click door to it. **Custify is the higher priority**
(that's where health scores and account health live); HubSpot is the easy first
step since we already touch HubSpot for contact enrichment.

---

## Problem Statement

- **Context lives elsewhere.** Company owner and CRM data are in **HubSpot**;
  health scores and account data are in **Custify**. An agent handling a ticket
  has to leave the tool and manually search the customer in each — friction on
  every ticket.
- **Karen is taking on support** and needs that context readily at hand; she
  shouldn't have to know how to find each company in each system.
- Basic account info on the ticket (company name, size, etc.) is *useful*, but the
  team was explicit: **the Custify link is the priority**, not a big data-import
  project.

---

## Goals

1. **One-click to Custify** from a ticket — the priority. The agent lands on the
   right company's Custify profile (health scores, account data).
2. **One-click to HubSpot** from a ticket — the quickest win, reusing the HubSpot
   connection we already have.
3. **(Lower priority) show basic account info** — company name, size — inline on
   the ticket, *if* it's cheap given we're already fetching HubSpot data.

### Non-Goals

- **No importing/storing Custify or HubSpot data in our database.** These are
  live links / lookups — nothing is copied or persisted (same stance as the
  HubSpot enrichment PRD).
- **No writing back** to either system. Read-only, links-out only.
- **No full account dashboard inside the tool.** We link out to where the data
  already lives well-presented; we don't rebuild it.

---

## How it works

### The links (the quickest win)

Both tools support a URL that lands on a company profile. Two ways to build that
link, cheapest first:

```
  A) Direct search URL (no API needed — ship this first)
     ───────────────────────────────────────────────────
     Custify:  https://app.custify.com/... ?search=<company or domain>
     HubSpot:  https://app.hubspot.com/contacts/<portalId>/company/<id>
                 (or a search URL by domain if we don't have the id)

  B) Exact-record link (needs the id, which we can get for free)
     ───────────────────────────────────────────────────────────
     We already fetch the HubSpot company when enriching the Contact panel
     (see HUBSPOT_CONTACT_ENRICHMENT.md). That call returns the company id —
     so the HubSpot "Open" link can go straight to the exact record, no extra work.
```

- **HubSpot link:** effectively free — the enrichment lookup already returns the
  company id, so we can render an exact-record link. If enrichment isn't present
  for a sender, fall back to a search-by-domain URL.
- **Custify link:** Custify has no data flowing into our tool yet, so v1 is a
  **search URL** built from the sender's email **domain** or company name (see
  Open Questions #1 — confirm Custify's link/search format). This is enough to
  "navigate from the tool directly to Custify," which is the stated ask.

### Where it appears

In the existing right-hand **Contact / Details panel**
([app/components/DetailsPanel.tsx](../../app/components/DetailsPanel.tsx)), below
the contact rows:

```
  ┌─ Contact ───────────────────────────┐
  │ ✉  lieve@maespartners.be              │
  │ 🏢 Maes & Partners                    │
  │ 📍 Gent, Belgium                      │
  │ ───────────────────────────────────  │
  │ ↗ Open in Custify                     │  ← priority
  │ ↗ Open in HubSpot                     │
  └───────────────────────────────────────┘
```

Links open in a new tab. If we can't build a confident link (no domain, no
match), the link is hidden or shown disabled rather than sending the agent to a
dead search.

### Basic account info (lower priority)

Company **name** and **size** shown inline. Company name already comes from the
HubSpot enrichment; **size** would be an extra HubSpot property (`numberofemployees`)
added to the same existing lookup — no new integration. Ship only if it's this
cheap; otherwise defer.

---

## Data model change

**None.** Links are computed at render time from data we already have (sender
email/domain, and the HubSpot company id already fetched by enrichment). Nothing
new is stored — consistent with the HubSpot enrichment PRD.

---

## Success Metrics

- An agent can reach the correct Custify and HubSpot company profile in **one
  click** from a ticket (verified on real tickets with Karen).
- Time-to-context (open ticket → seeing account health in Custify) drops from
  "search manually in another tab" to one click.

---

## Open Questions

| # | Question | Owner | Needed by |
|---|---|---|---|
| 1 | What is Custify's URL scheme for linking/searching a company (by domain? by id? do we have API access to get exact ids)? | Jurgen / CS ops | before build |
| 2 | HubSpot portal id for building record URLs (we have the company id from enrichment, but the URL needs the portal id too). | HubSpot admin | before build |
| 3 | Is company **size** worth the extra HubSpot property, or drop basic-info for v1 and keep it to just the two links? | Sofie / Jurgen | before build |
| 4 | For senders with a shared/role address (support@…), we may not resolve a company — acceptable to hide the links then? | Jurgen | before build |
