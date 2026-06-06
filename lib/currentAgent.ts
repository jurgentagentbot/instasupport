// Stand-in for the logged-in support agent.
//
// Real login (Firebase Auth restricted to @instaclause.com) isn't built yet, so
// until it is, the app treats everyone as this one agent — matching the identity
// shown in the left rail. Claims are recorded in the database under this `uid`,
// so they are REAL writes; only the "who is me" part is a placeholder.
//
// Safe to import from both client and server (it's just a constant).
export const CURRENT_AGENT = { uid: 'nina', name: 'Nina Dewael' } as const;
