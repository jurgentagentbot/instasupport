// The login screen. A server component: if the visitor already has a valid
// session it sends them straight to the inbox; otherwise it shows the Google
// sign-in button. The authoritative @instaclause.com check happens server-side
// in /api/auth/session (lib/auth.ts).

import { redirect } from 'next/navigation';
import { getSessionUser } from '@/lib/auth';
import SignInButton from '../components/SignInButton';

export const dynamic = 'force-dynamic';

export default async function LoginPage() {
  const user = await getSessionUser();
  if (user) redirect('/');

  return (
    <div className="login">
      <div className="login__card">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/assets/logo-full.png" alt="Instaclause" />
        <h1>Support Hub</h1>
        <p>Sign in with your @instaclause.com Google account to continue.</p>
        <SignInButton />
      </div>
    </div>
  );
}
