import { NextResponse } from 'next/server';
import { fetchConversations } from '@/lib/gmail';

// Reads live mail, so never cache; and it needs Node APIs (fs + googleapis),
// so it must not run on the Edge runtime.
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const conversations = await fetchConversations();
    return NextResponse.json({ conversations });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    console.error('[api/conversations] failed:', message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
