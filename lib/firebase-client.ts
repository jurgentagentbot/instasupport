'use client';

// The browser-side Firebase app — used ONLY to run Google sign-in. Once the user
// signs in we hand the resulting ID token to /api/auth/session, which sets the
// real (httpOnly) login cookie. The browser never touches the database directly.
//
// Locally this connects to the free Firebase Auth emulator
// (NEXT_PUBLIC_FIREBASE_AUTH_EMULATOR_HOST). To use real Google sign-in, drop
// that var and provide the real NEXT_PUBLIC_FIREBASE_* keys from the Firebase
// console's web-app config.

import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, connectAuthEmulator, GoogleAuthProvider, type Auth } from 'firebase/auth';
import { ALLOWED_DOMAIN } from './auth-shared';

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY ?? 'fake-api-key',
  authDomain:
    process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN ??
    `${process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ?? 'instasupport-app-development'}.firebaseapp.com`,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ?? 'instasupport-app-development',
};

let cachedAuth: Auth | null = null;

export function clientAuth(): Auth {
  if (cachedAuth) return cachedAuth;
  const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
  const auth = getAuth(app);
  const emulator = process.env.NEXT_PUBLIC_FIREBASE_AUTH_EMULATOR_HOST;
  if (emulator) {
    connectAuthEmulator(auth, `http://${emulator}`, { disableWarnings: true });
  }
  cachedAuth = auth;
  return auth;
}

export function googleProvider(): GoogleAuthProvider {
  const provider = new GoogleAuthProvider();
  // Pre-filter Google's account chooser to the company domain. This is only a
  // hint — the server re-checks the domain authoritatively in lib/auth.ts.
  provider.setCustomParameters({ hd: ALLOWED_DOMAIN });
  return provider;
}
