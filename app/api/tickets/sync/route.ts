// Temporary "pull my inbox into tickets" action.
//
// The REAL ingestion path is the n8n workflow (Gmail trigger -> AI triage ->
// create ticket), which isn't built yet. This stand-in reads the connected
// inbox directly and stores each email as a ticket so the queue has real data
// to show. It's idempotent (keyed on the Gmail message id), so clicking it
// repeatedly never creates duplicates — it just picks up anything new.

import { NextResponse } from 'next/server';
import { fetchInboxTickets } from '@/lib/gmail';
import { createTicketFromEmail } from '@/lib/tickets';
import { getSessionUser } from '@/lib/auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  try {
    const emails = await fetchInboxTickets();
    let created = 0;
    for (const email of emails) {
      const { created: isNew } = await createTicketFromEmail(email);
      if (isNew) created += 1;
    }
    return NextResponse.json({ created, total: emails.length });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    console.error('[api/tickets/sync] failed:', message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
