// Server-side login + the @instaclause.com gate. This replaces the old
// CURRENT_AGENT stand-in: the app now knows who is actually signed in.
//
// How it works (Firebase Auth + Google sign-in):
//   1. The browser signs in with Google and gets a short-lived "ID token".
//   2. /api/auth/session hands that token here; we verify it, enforce that the
//      email ends in @instaclause.com, and mint a long-lived **session cookie**.
//   3. Every page load and every /api route then reads that cookie via
//      getSessionUser() to learn the caller's identity — or reject them.
//
// Locally this talks to the FREE Firebase Auth emulator (FIREBASE_AUTH_EMULATOR_HOST
// set in .env.local); in the cloud it talks to real Firebase Auth. Same code,
// only the env var flips — exactly like lib/dataconnect-admin.ts.
//
// Node-only (firebase-admin + next/headers); never import this from the browser.

import { cookies } from 'next/headers';
import { initializeApp, getApps } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { ALLOWED_DOMAIN } from './auth-shared';

const PROJECT_ID = process.env.FIREBASE_PROJECT_ID ?? 'instasupport-app-development';

// ALLOWED_DOMAIN (from auth-shared) is the authoritative gate — the browser-side
// `hd` hint is just a convenience and can be spoofed, so we re-check it here on
// every verification.
export { ALLOWED_DOMAIN };

// How long a login lasts before the user must sign in again.
const SESSION_MAX_AGE_MS = 5 * 24 * 60 * 60 * 1000; // 5 days
// Firebase hosting only forwards a cookie named exactly `__session` through its
// cache, so we use that name to stay portable to a real deployment.
const SESSION_COOKIE = '__session';

function adminAuth() {
  // initializeApp must run once per process; the getApps() guard cooperates with
  // the identical guard in lib/dataconnect-admin.ts (whichever runs first wins).
  if (!getApps().length) initializeApp({ projectId: PROJECT_ID });
  return getAuth();
}

export interface SessionUser {
  uid: string;
  email: string;
  name: string;
}

function emailAllowed(email?: string | null): email is string {
  return !!email && email.toLowerCase().endsWith(`@${ALLOWED_DOMAIN}`);
}

function toUser(decoded: { uid: string; email?: string; name?: string }): SessionUser {
  return {
    uid: decoded.uid,
    email: decoded.email!,
    // Emulator/test accounts may not carry a display name; fall back to the
    // local part of the email so the UI always has something to show.
    name: decoded.name || decoded.email!.split('@')[0],
  };
}

// Verify a freshly-signed-in Google ID token and enforce the domain. Returns the
// user, or null if the token is invalid or the email isn't @instaclause.com.
export async function verifyGoogleIdToken(idToken: string): Promise<SessionUser | null> {
  try {
    const decoded = await adminAuth().verifyIdToken(idToken);
    if (!emailAllowed(decoded.email)) return null;
    return toUser(decoded as { uid: string; email?: string; name?: string });
  } catch {
    return null;
  }
}

// Exchange a verified ID token for a session-cookie value (the route sets it).
export async function mintSessionCookie(idToken: string): Promise<string> {
  return adminAuth().createSessionCookie(idToken, { expiresIn: SESSION_MAX_AGE_MS });
}

export const sessionCookieName = SESSION_COOKIE;
export const sessionMaxAgeSeconds = Math.floor(SESSION_MAX_AGE_MS / 1000);

export interface DirectoryUser {
  email: string;
  name: string;
}

// Everyone who has a login account, for the "assign to" picker. Firebase Auth is
// the source of truth: a user appears here once they've signed in at least once.
// Restricted to the allowed domain, sorted by name. Works against the local Auth
// emulator and real Firebase Auth alike.
export async function listDirectoryUsers(): Promise<DirectoryUser[]> {
  const { users } = await adminAuth().listUsers(1000);
  return users
    .filter((u) => emailAllowed(u.email))
    .map((u) => ({ email: u.email!, name: u.displayName || u.email!.split('@')[0] }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

// Who is the caller? Reads + verifies the session cookie. Returns null if there
// is no valid session, or the email is no longer allowed (defence in depth).
export async function getSessionUser(): Promise<SessionUser | null> {
  const cookie = cookies().get(SESSION_COOKIE)?.value;
  if (!cookie) return null;
  try {
    const decoded = await adminAuth().verifySessionCookie(cookie);
    if (!emailAllowed(decoded.email)) return null;
    return toUser(decoded as { uid: string; email?: string; name?: string });
  } catch {
    return null;
  }
}
