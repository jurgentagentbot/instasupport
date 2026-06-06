'use client';

import { useState } from 'react';
import { signInWithPopup, signOut } from 'firebase/auth';
import { clientAuth, googleProvider } from '@/lib/firebase-client';

// The Google sign-in button on the login screen. Runs the popup, then exchanges
// the resulting ID token for a session cookie at /api/auth/session. If the server
// rejects the account (not @instaclause.com), we drop the Firebase session too
// and show why.
export default function SignInButton() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSignIn() {
    setBusy(true);
    setError(null);
    try {
      const auth = clientAuth();
      const cred = await signInWithPopup(auth, googleProvider());
      const idToken = await cred.user.getIdToken();
      const res = await fetch('/api/auth/session', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ idToken }),
      });
      if (!res.ok) {
        await signOut(auth);
        const j = await res.json().catch(() => ({}));
        setError(j.error ?? 'Sign-in failed.');
        return;
      }
      // Full navigation so the server re-reads the new cookie and renders the inbox.
      window.location.assign('/');
    } catch {
      setError('Sign-in was cancelled or failed. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="signin">
      <button className="resolve" onClick={handleSignIn} disabled={busy}>
        {busy ? 'Signing in…' : 'Sign in with Google'}
      </button>
      {error && <p className="signin__error">{error}</p>}
    </div>
  );
}
