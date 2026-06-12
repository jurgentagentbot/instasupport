// Shared-secret gate for the internal API routes (app/api/internal/*).
//
// These routes are called by our own automation (n8n), never by a browser.
// If INTERNAL_API_SECRET is configured, every call must send the matching
// `x-internal-secret` header. Locally (secret unset) the door is open — fine
// because it only listens on your own machine. This MUST be set before any
// non-local deployment so the public internet can't reach these routes.

import { NextRequest, NextResponse } from 'next/server';

export function rejectUnauthorized(req: NextRequest): NextResponse | null {
  const secret = process.env.INTERNAL_API_SECRET;
  if (!secret) return null; // local dev: no secret configured, allow
  if (req.headers.get('x-internal-secret') === secret) return null;
  return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
}
