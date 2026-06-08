# n8n workflows

Stored copies of the n8n workflows that pair with this app. These are **reference
exports** — the live workflow runs inside your n8n instance, not here. Keep this
file in sync when you change the workflow in n8n (export → overwrite the JSON).

## ticket-classifier.workflow.json — Phase 3 ticket classifier

Labels each support email as `product_support` / `legal` / `spam` / `other`.

```
  App (Sync or the ✨ "Label with AI" button)
     │  POST  { ticketId, subject, bodyText, senderEmail }
     ▼
  Webhook ─► Config ─► Classify Ticket ─► Post Label to App
                        (Gemini + parser)   │  POST back to the app
                                            ▼
            POST /api/internal/tickets  { action:"classify", ticketId, label, confidence, reasoning }
```

App side of this seam (already built): the outbound push in `lib/tickets.ts`
(`pushToClassifier` / `sendTicketToClassifier`) and the callback handler in
`app/api/internal/tickets/route.ts` (the `classify` action).

### To import into n8n

n8n → **Workflows → Import from File** → pick `ticket-classifier.workflow.json`.
Then fix the two environment-specific bits (the JSON ships with placeholders):

1. **Gemini credential** — on the *Google Gemini Chat Model* node, replace
   `REPLACE_WITH_YOUR_GEMINI_CRED` by selecting your real EU-residency Gemini
   credential from the dropdown.
2. **Config node** — set `appBaseUrl` and `internalSecret` (empty locally; the
   shared `INTERNAL_API_SECRET` in the cloud).
   - **n8n in Docker (our setup):** `http://host.docker.internal:4000` — inside a
     container `localhost` means the container itself, so `host.docker.internal`
     is the name Docker gives for "the Mac running me". The JSON ships with this value.
   - **n8n native** (`npx n8n` / desktop): `http://127.0.0.1:4000`. Avoid bare
     `localhost` — it can resolve to IPv6 `::1` while the app listens on IPv4,
     giving `connect ECONNREFUSED ::1:4000`.

### Webhook URLs

- **Test:** `…/webhook-test/classify-ticket` — only listens after you click
  "Listen for test event", catches one event. Good for one-off testing.
- **Production:** `…/webhook/classify-ticket` — always on, but only while the
  workflow is toggled **Active**. Point `N8N_CLASSIFY_WEBHOOK_URL` in the app's
  `.env.local` at this one for everyday use.
