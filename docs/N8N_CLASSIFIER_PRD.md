# n8n Classifier Workflow — Build Spec (Phase 3, P3-M3)

**Audience:** whoever builds the n8n workflow (the PM).
**Companion:** [PRDs/IMPLEMENTATION_PLAN.md](../PRDs/IMPLEMENTATION_PLAN.md) §4 Phase 3.
**Status:** the app side (P3-M1 schema, P3-M2 the callback doorway) is built and tested. This doc is the
contract the n8n workflow must satisfy so the two halves click together.

---

## 1. What this workflow does, in one sentence

It receives one support email from the app, asks Gemini which of **four bins** it belongs in, and posts that
answer back to the app.

```
  ┌────────────┐   1. email in        ┌─────────────────────────┐   3. answer out     ┌──────────────┐
  │  the app   │ ───(webhook POST)──► │   n8n workflow          │ ──(HTTP POST back)─► │   the app    │
  │ (on Sync)  │                      │  webhook → Gemini → http│                      │ saves label  │
  └────────────┘                      └─────────────────────────┘                      └──────────────┘
                                          2. Gemini picks a bin
```

The app **does not wait** for you. It fires the email at your webhook and moves on. Your job is to call back
when you have an answer. If you never call back (or error), the ticket simply stays unlabeled — nothing breaks.

---

## 2. The workflow shape (3 nodes is enough)

```
  [ Webhook (trigger) ]  →  [ AI / Gemini node ]  →  [ HTTP Request (callback) ]
     receives the email       classifies it            posts the label back
```

You may add more nodes (e.g. a "parse JSON" or "set" node to tidy Gemini's output), but those three are the
backbone.

---

## 3. Node 1 — Webhook (what the app SENDS you)

The app POSTs JSON to your webhook URL. **Method: `POST`.** Body:

```json
{
  "ticketId": "7ab7f340973e4c74b29efb07d57e9a85",
  "subject": "Can I export my contracts to PDF?",
  "bodyText": "Hi team, I'm trying to export...",
  "senderEmail": "customer@acme.com"
}
```

| Field | What it is | Use it for |
|---|---|---|
| `ticketId` | the ticket's database id | **carry it through unchanged** — you must send it back so the app knows which ticket to label |
| `subject` | the email subject | feed to Gemini |
| `bodyText` | the plain-text email body | feed to Gemini |
| `senderEmail` | who sent it | optional signal for Gemini (e.g. sender domain) |

> Your webhook should **respond `200` immediately** (n8n does this by default). Don't make the app wait for
> Gemini.

---

## 4. Node 2 — Gemini (the classification)

- **Model:** `gemini-2.0-flash` (fast, cheap, good at this).
- **Credential:** your **EU-residency** Gemini key, stored in n8n. *(The app never sees this key — that's the
  whole point of doing classification here.)*
- **Prompt:** **yours to provide.** Drop in your own prompt. A starting sketch lives in
  [PRDs/PRD.md](../PRDs/PRD.md) "Appendix: Classification Prompt Sketch". Whatever prompt you use, it must make
  Gemini output the structured result below.

**Gemini must return exactly these three fields:**

```json
{ "label": "product_support", "confidence": 0.92, "reasoning": "asks how to use the export feature" }
```

- **`label`** — exactly one of these four strings (lowercase, with underscore):

  | label | meaning |
  |---|---|
  | `product_support` | using the software: features, bugs, billing, account access, onboarding |
  | `legal` | contracts, liability, GDPR/privacy, terms, disputes, compliance |
  | `spam` | marketing, out-of-office, irrelevant mass mail |
  | `other` | anything that fits none of the above |

- **`confidence`** — a number from `0.0` to `1.0` (how sure Gemini is).
- **`reasoning`** — one short sentence explaining the choice (shown to agents for trust/debugging).

> ⚠️ **The app is strict about the label.** It only accepts those four exact strings. `Legal`, `product support`
> (with a space), `billing`, etc. will be **rejected** (HTTP 400) and the ticket stays unlabeled. Make sure
> Gemini returns one of the four, lowercase, underscore form. Use Gemini's structured-output / JSON mode if
> available so it can't ramble.

---

## 5. Node 3 — HTTP Request (what you SEND BACK)

POST the answer to the app's doorway.

- **Method:** `POST`
- **URL:**
  - local dev: `http://localhost:4000/api/internal/tickets`
  - cloud: `https://<your-app-hosting-domain>/api/internal/tickets`
- **Headers:**
  - `Content-Type: application/json`
  - `x-internal-secret: <the shared secret>` — **required in the cloud**, where the app sets
    `INTERNAL_API_SECRET`. **Locally it's not set, so you can omit the header in dev.** (This is the password
    that stops random internet traffic from labeling tickets.)
- **Body:**

```json
{
  "action": "classify",
  "ticketId": "7ab7f340973e4c74b29efb07d57e9a85",
  "label": "product_support",
  "confidence": 0.92,
  "reasoning": "asks how to use the export feature"
}
```

- `action` must be the literal string `"classify"`.
- `ticketId` must be the **same id** you received in step 3.
- `label`, `confidence`, `reasoning` come from Gemini (step 4).

### What the app answers you

| App response | Meaning | What you should do |
|---|---|---|
| `200 {"classified":true, ...}` | saved ✅ | done |
| `200 {"classified":false,"skipped":"manual_override"}` | a human already labeled this ticket; the app kept the human's label (by design) | done — this is expected, not an error |
| `400 {"error":"label must be one of: ..."}` | your label wasn't one of the four | fix the prompt / output mapping |
| `404 {"error":"ticket not found"}` | bad `ticketId` | check you carried it through unchanged |
| `401 {"error":"unauthorized"}` | missing/wrong `x-internal-secret` (cloud) | set the header |

---

## 6. Rules / acceptance — the workflow is "done" when

1. Posting a test email to the webhook results in the right ticket showing a label in the inbox within a few
   seconds.
2. The label is always one of the four allowed strings (never a 400 from the app for a normal email).
3. `confidence` is a number 0–1; `reasoning` is one sentence.
4. `ticketId` is echoed back unchanged.
5. If Gemini or the callback fails, the workflow fails quietly (the ticket just stays unlabeled) — it must
   **never** retry forever or send a malformed label.

## 7. Out of scope (don't build these here)

- **No ingestion** — the workflow only classifies; pulling mail in stays in the app (manual Sync) for now.
- **No accuracy/eval harness** — deferred; tune your prompt by eyeballing wrong labels for now.
- **No writing to Gmail or HubSpot** — classification only.
- **No deciding "who sees legal"** — the app shows Legal as a plain filter; the workflow just supplies the
  label.

---

## 8. Quick self-test (no app needed)

You can prove your callback works against the running local app without involving Sync. With the local dev
server up (`npm run dev`, port 4000) and a real ticket id from your inbox, run:

```bash
curl -s -X POST http://localhost:4000/api/internal/tickets \
  -H 'Content-Type: application/json' \
  -d '{"action":"classify","ticketId":"<a-real-ticket-id>","label":"legal","confidence":0.9,"reasoning":"test"}'
```

A `{"classified":true,...}` response means your callback shape is correct — then you just wire the same call
into the n8n HTTP node.
