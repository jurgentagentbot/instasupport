// Internal doorway for the knowledge base: the n8n kb-sync workflow posts
// Notion page text here. Like /api/internal/tickets, this is called only by
// our own automation — never by a browser — and is gated by the shared secret.
// The actual chunk/embed/store work lives in lib/kb; this file owns the HTTP
// concerns: the secret gate, input validation, and status codes.
//
// Three actions, chosen by the `action` field in the POSTed JSON body:
//   { action: "kb-upsert", notionPageId, pageTitle, pageUrl, content }
//       -> replace that page's chunks with fresh ones (idempotent)
//   { action: "kb-delete", notionPageId }
//       -> remove one page's chunks
//   { action: "kb-prune",  keepPageIds: [...] }
//       -> remove chunks of any page NOT in the list (the sync sends the full
//          list of pages it saw, so deleted Notion pages can't linger)
//
// firebase-admin needs Node APIs, so this must run on the Node runtime (not Edge).

import { NextRequest, NextResponse } from 'next/server';
import { upsertKbPage, deleteKbPage, pruneKbPages } from '@/lib/kb';
import { rejectUnauthorized } from '@/lib/internal-auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// Caps on what the sync may send (its input is still untrusted network data).
const MAX_CONTENT_CHARS = 200_000;
const MAX_TITLE_CHARS = 300;

function isNotionUrl(url: string): boolean {
  return (
    url.startsWith('https://www.notion.so/') ||
    url.startsWith('https://notion.so/') ||
    url.startsWith('https://app.notion.com/')
  );
}

async function handleUpsert(body: Record<string, unknown>) {
  const { notionPageId, pageTitle, pageUrl, content } = body;
  const required = { notionPageId, pageTitle, pageUrl, content };
  const missing = Object.entries(required)
    .filter(([, v]) => typeof v !== 'string' || v === '')
    .map(([k]) => k);
  if (missing.length) {
    return NextResponse.json({ error: `missing fields: ${missing.join(', ')}` }, { status: 400 });
  }
  if ((content as string).length > MAX_CONTENT_CHARS) {
    return NextResponse.json({ error: `content exceeds ${MAX_CONTENT_CHARS} chars` }, { status: 400 });
  }
  if ((pageTitle as string).length > MAX_TITLE_CHARS) {
    return NextResponse.json({ error: `pageTitle exceeds ${MAX_TITLE_CHARS} chars` }, { status: 400 });
  }
  if (!isNotionUrl(pageUrl as string)) {
    return NextResponse.json({ error: 'pageUrl must be a notion.so URL' }, { status: 400 });
  }
  const chunks = await upsertKbPage({
    notionPageId: notionPageId as string,
    pageTitle: pageTitle as string,
    pageUrl: pageUrl as string,
    content: content as string,
  });
  return NextResponse.json({ notionPageId, chunks });
}

async function handleDelete(body: Record<string, unknown>) {
  if (typeof body.notionPageId !== 'string' || body.notionPageId === '') {
    return NextResponse.json({ error: 'notionPageId is required' }, { status: 400 });
  }
  await deleteKbPage(body.notionPageId);
  return NextResponse.json({ deleted: body.notionPageId });
}

async function handlePrune(body: Record<string, unknown>) {
  const ids = body.keepPageIds;
  if (!Array.isArray(ids) || ids.some((id) => typeof id !== 'string')) {
    return NextResponse.json({ error: 'keepPageIds must be an array of strings' }, { status: 400 });
  }
  // An empty list would wipe the whole KB — almost certainly a sync bug, refuse.
  if (ids.length === 0) {
    return NextResponse.json({ error: 'keepPageIds must not be empty' }, { status: 400 });
  }
  const pruned = await pruneKbPages(ids as string[]);
  return NextResponse.json({ pruned });
}

export async function POST(req: NextRequest) {
  const denied = rejectUnauthorized(req);
  if (denied) return denied;

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'invalid JSON body' }, { status: 400 });
  }

  try {
    switch (body.action) {
      case 'kb-upsert':
        return await handleUpsert(body);
      case 'kb-delete':
        return await handleDelete(body);
      case 'kb-prune':
        return await handlePrune(body);
      default:
        return NextResponse.json(
          { error: 'unknown action; expected "kb-upsert", "kb-delete", or "kb-prune"' },
          { status: 400 },
        );
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    console.error('[api/internal/kb] failed:', message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
