import { NextRequest, NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { setSubcategory } from '@/lib/tickets';

// POST /api/tickets/subcategory — { ticketId, subcategory }
export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  const { ticketId, subcategory } = await req.json();
  if (!ticketId) return NextResponse.json({ error: 'ticketId required' }, { status: 400 });
  await setSubcategory(ticketId, subcategory || null);
  return NextResponse.json({ ok: true });
}
