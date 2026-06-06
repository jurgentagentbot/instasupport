// Tiny constants shared by both the browser sign-in (lib/firebase-client.ts) and
// the server gate (lib/auth.ts). Kept in its own file so the client bundle never
// has to import the server-only lib/auth.ts (which pulls in firebase-admin).

// Only Google Workspace accounts on this domain may use the app (AD-6).
export const ALLOWED_DOMAIN = 'instaclause.com';
