// Automatic ingestion endpoint — the machine-driven twin of the manual "Sync"
// button. Cloud Scheduler hits this every ~60s in production so new support
// email becomes tickets without anyone clicking anything.
//
// It is NOT login-gated (a scheduler has no Google session). Instead it is
// protected by a shared secret: the caller must send an `x-ingest-secret` header
// matching INGEST_SECRET. Locally (secret unset) the door is open — fine, it only
// listens on your own machine — but the secret MUST be set in any deployment so
// the public internet can't trigger ingestion.
//
// The actual work (read inbox -> upsert tickets, idempotently) lives in
// lib/tickets.syncInboxToTickets; this file owns only the HTTP concerns.
// firebase-admin + the Gmail client need Node APIs, so this runs on Node, not Edge.

import { NextRequest, NextResponse } from 'next/server';
import { syncInboxToTickets } from '@/lib/tickets';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function rejectUnauthorized(req: NextRequest): NextResponse | null {
  const secret = process.env.INGEST_SECRET;
  if (!secret) return null; // local dev: no secret configured, allow
  if (req.headers.get('x-ingest-secret') === secret) return null;
  return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
}

export async function POST(req: NextRequest) {
  const denied = rejectUnauthorized(req);
  if (denied) return denied;

  try {
    const result = await syncInboxToTickets();
    return NextResponse.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    console.error('[api/ingest] failed:', message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
