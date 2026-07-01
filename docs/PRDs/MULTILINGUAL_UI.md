# Multilingual UI (Dutch & French) — Product Requirements Document

**Status:** Draft (v1)
**Author:** Jurgen
**Date:** 2026-07-01
**Source:** Follow-up to the CS feedback session, 2026-07-01. [Transcript](https://notes.granola.ai/t/64d3fa9c-b72a-4160-b7df-75c7982b175c-00demib2)
**Feature owner:** Support team
**Builds on:** the existing Next.js 14 app ([app/](../../app)); no dependency on any other PRD.

---

## TL;DR

Instaclause is a Belgian company; the team works in **Dutch** and **French** as
well as English. This PRD makes the **app's interface** available in all three, so
each agent can use the tool in their own language.

```
  ┌──────────────────────────────┐        ┌──────────────────────────────┐
  │  🌐  English ▾                │        │  🌐  Nederlands ▾             │
  │  ────────────                 │        │  ────────────                 │
  │  Inbox   Claim   Resolve      │  ──►   │  Postvak  Claimen  Oplossen   │
  │  Reply   Mark read            │        │  Antwoorden  Gelezen          │
  └──────────────────────────────┘        └──────────────────────────────┘
        the SAME screen, the interface words swapped
```

**Important scope line:** this translates the **tool's own words** (buttons,
labels, menus, empty states) — *not* the customers' emails and *not* the AI's
draft replies. Those are covered under "What is NOT translated" below.

---

## Problem Statement

- The app's interface is currently **English only**. Dutch- and French-speaking
  agents work in a language that isn't their first, adding small friction to every
  action and making onboarding (e.g. Karen, Tamara) slightly harder.
- Belgium is a bilingual market; a support tool that only speaks English feels
  half-finished for this team.

---

## Goals

1. **Three UI languages:** English, Dutch (Nederlands), French (Français).
2. **A simple language switcher** the agent picks once; the choice is remembered.
3. **Everything the *app* says is translated** — navigation, buttons, filters,
   panel labels, status chips, empty/loading states, error messages, dates/times
   in a locale-appropriate format.
4. **Nothing breaks if a translation is missing** — fall back to English for any
   untranslated string rather than showing a blank or a code.

### Non-Goals — what is NOT translated

- **Customer emails / ticket content.** These stay in whatever language the
  customer wrote. We never machine-translate the ticket itself.
- **AI draft replies.** The draft-writer already answers in the customer's
  language; that behaviour is unchanged and is *not* driven by the agent's UI
  language.
- **Data the team types** — comments, internal notes, KB content in Notion.
- **The label *values* themselves** (e.g. the legal subcategory "ontbinding en
  vereffening") — those are domain terms, handled in
  [LABELLING_AND_CATEGORISATION.md](LABELLING_AND_CATEGORISATION.md), not here.
  (Whether their *display* is localised is Open Question #3.)

---

## How it works (plain terms)

Today, the English words are written directly into the screens. To translate, we
do a one-time change: **pull every interface word out into a "dictionary" file per
language.** The app then looks up each word in the dictionary for the chosen
language and displays that.

```
  BEFORE                              AFTER
  ──────                              ─────
  <button>Reply</button>             <button>{ t("reply") }</button>
                                              │  looks up "reply" in the
                                              ▼  active language's dictionary
                            en.json → "Reply"     nl.json → "Antwoorden"
                                                  fr.json → "Répondre"
```

- **One dictionary per language:** `en.json`, `nl.json`, `fr.json` — each a simple
  list of `key → translated text`. English is the source; the other two are
  translations of it.
- **Language switcher:** a small menu (globe icon) in the top bar. The choice is
  saved per browser (and per user once we want it to follow them across devices).
- **Fallback:** any key missing from `nl.json` / `fr.json` falls back to the
  English text — so a partially-translated app is never broken, just partly English.
- **Standard tooling:** this is a well-trodden Next.js pattern (a library such as
  `next-intl` / `next-i18next`); we don't invent anything. The bulk of the effort
  is the **one-time extraction** of existing strings and the **translation** of
  them, not the plumbing.

```
  agent picks 🌐 Français
        │  stored (browser now; user profile later)
        ▼
  every screen reads from fr.json  →  UI renders in French
  (any missing key → English)
```

---

## Scope of the work

```
  EFFORT                                    ROUGH SIZE
  ───────────────────────────────────       ──────────
  1. Add the i18n library + switcher         small (plumbing, done once)
  2. Extract every hard-coded UI string      medium (touches most components,
     into en.json + wrap with t("…")           but mechanical)
  3. Translate en.json → nl.json, fr.json    depends on volume + who translates
     (needs a fluent NL + FR reviewer)         (see Open Questions)
  4. Locale-aware dates / numbers            small
```

The translations themselves need a **fluent Dutch and French speaker** to review —
the app is a legal/support tool, so wording should be correct and professional,
not a raw machine translation. Machine translation is a fine *first pass* that a
human then checks (Open Question #2).

---

## Data model change

**None** for v1 (language stored in the browser). If we later want the language to
**follow the user across devices**, add one field to the per-agent record:

```graphql
  # optional, later — on AgentSignature or a small user-settings row
  uiLanguage: String   # "en" | "nl" | "fr", nullable, defaults to "en"
```

---

## Success Metrics

- An agent can switch the whole interface to Dutch or French from one menu, and it
  stays that way next visit.
- 100% of visible interface strings are translated (no stray English) in the two
  target languages after the translation pass — measured by a quick screen-by-screen
  walkthrough in each language.
- No blank labels or raw keys ever appear (fallback-to-English holds).

---

## Open Questions

| # | Question | Owner | Needed by |
|---|---|---|---|
| 1 | Is **English + Dutch + French** the right set, or is English internal-only and we just need NL + FR? | Jurgen / CS | before build |
| 2 | Who does the translations — a fluent team member, or machine-translate then human-review? | Jurgen | before the translation pass |
| 3 | Should label/subcategory *values* (e.g. classification names) also localise, or stay in their domain language? | Sofie / Jurgen | before build |
| 4 | Store the language choice per browser only (v1), or per user so it follows them across devices? | Jurgen | v1 vs v2 |
| 5 | Default language for a brand-new user — English, or detect from the browser? | Jurgen | before build |
