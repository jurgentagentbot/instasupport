// "Pull my inbox into tickets" — the permanent ingestion path.
//
// This reads the connected mailbox directly and stores each email as a ticket.
// It is the source of new tickets; AI triage (the n8n workflow) does NOT create
// tickets — it only labels/classifies tickets that already exist here.
// Ingestion is idempotent (keyed on the Gmail message id), so running it
// repeatedly never creates duplicates — it just picks up anything new.

import { NextResponse } from 'next/server';
import { syncInboxToTickets } from '@/lib/tickets';
import { getSessionUser } from '@/lib/auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  try {
    const result = await syncInboxToTickets();
    return NextResponse.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    console.error('[api/tickets/sync] failed:', message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
