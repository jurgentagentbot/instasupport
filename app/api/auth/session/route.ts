// The login / logout endpoint.
//
//   POST   { idToken }  → verify the Google sign-in, enforce @instaclause.com,
//                         and set a secure session cookie. 403 if the domain is
//                         wrong (this is the PRD auth gate).
//   DELETE              → clear the cookie (sign out).
//
// firebase-admin needs Node APIs, so this runs on the Node runtime (not Edge).

import { NextRequest, NextResponse } from 'next/server';
import {
  verifyGoogleIdToken,
  mintSessionCookie,
  sessionCookieName,
  sessionMaxAgeSeconds,
} from '@/lib/auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const cookieBase = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  path: '/',
};

export async function POST(req: NextRequest) {
  let body: { idToken?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'invalid JSON body' }, { status: 400 });
  }
  if (!body.idToken) {
    return NextResponse.json({ error: 'idToken is required' }, { status: 400 });
  }

  const user = await verifyGoogleIdToken(body.idToken);
  if (!user) {
    // Either the token was bad or the email isn't @instaclause.com — same answer
    // to the browser either way, so we don't leak which.
    return NextResponse.json(
      { error: 'Only @instaclause.com Google accounts can access this app.' },
      { status: 403 },
    );
  }

  const cookie = await mintSessionCookie(body.idToken);
  const res = NextResponse.json({ user: { email: user.email, name: user.name } });
  res.cookies.set(sessionCookieName, cookie, { ...cookieBase, maxAge: sessionMaxAgeSeconds });
  return res;
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(sessionCookieName, '', { ...cookieBase, maxAge: 0 });
  return res;
}
