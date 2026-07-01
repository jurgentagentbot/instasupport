// Bug → Linear loop-back (see PRDs/BUG_TO_LINEAR.md). Called when the board
// loads / on the poll: find "blocked on dev" tickets whose Linear issue has
// reached "Done" and flag them so the card shows "Fix shipped — reply". This is
// the only place the app reads Linear (the create side is the n8n bug-writer).
// Server-side throttled so however often the board mounts, Linear is hit at most
// once per minute.

import { NextRequest, NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { listAwaitingDevTickets, setLinearDone } from '@/lib/tickets';
import { getStatuses } from '@/lib/linear';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const CACHE_MS = 60_000;
let lastRun = 0;

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  const now = Date.now();
  if (now - lastRun < CACHE_MS) {
    return NextResponse.json({ updated: 0, cached: true });
  }
  lastRun = now;

  try {
    const candidates = await listAwaitingDevTickets();
    if (candidates.length === 0) return NextResponse.json({ updated: 0 });

    const statuses = await getStatuses(candidates.map((c) => c.linearIssueId));
    const byId = new Map(statuses.map((s) => [s.id, s.statusName]));
    const doneStatus = process.env.LINEAR_DONE_STATUS ?? 'Done';

    let updated = 0;
    for (const c of candidates) {
      if (byId.get(c.linearIssueId) === doneStatus) {
        await setLinearDone(c.id);
        updated += 1;
      }
    }

    // If Linear returned statuses but none matched, the configured done-status
    // name may be wrong — surface what we saw rather than failing silently (M1).
    if (updated === 0 && statuses.length > 0) {
      const seen = [...new Set(statuses.map((s) => s.statusName))].join(', ');
      console.log(`[linear-refresh] no issue at "${doneStatus}". Statuses seen: ${seen}`);
    }
    return NextResponse.json({ updated });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    console.error('[api/tickets/linear-refresh] failed:', message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
