import { NextResponse } from 'next/server';
import { lookupContactByEmail } from '@/lib/hubspot';
import { getSessionUser } from '@/lib/auth';

// Live CRM lookup, so never cache; needs Node APIs, so not the Edge runtime.
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  const email = new URL(req.url).searchParams.get('email');
  if (!email) return NextResponse.json({ error: 'email is required' }, { status: 400 });
  const contact = await lookupContactByEmail(email);
  return NextResponse.json({ contact });
}
