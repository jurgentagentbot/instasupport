import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { listAgents } from '@/lib/tickets';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// The "assign to" picker: everyone who uses the hub (sign-ins + ticket claimers),
// the same list shown on Settings → Users. Auth-gated like the rest of the app.
export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  try {
    const users = await listAgents(user.email);
    return NextResponse.json({ users });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    console.error('[api/users] failed:', message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
