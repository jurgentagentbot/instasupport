// The inbox route — now gated by login. This is a server component: it checks
// the session cookie BEFORE rendering anything. No valid @instaclause.com
// session → bounce to /login. Valid → hand the real signed-in user to the inbox
// UI (app/components/Inbox.tsx). This is the authoritative "server-side check on
// every load" the PRD/auth gate requires (AD-6).

import { redirect } from 'next/navigation';
import { getSessionUser } from '@/lib/auth';
import Inbox from './components/Inbox';

export const dynamic = 'force-dynamic';

export default async function Page() {
  const user = await getSessionUser();
  if (!user) redirect('/login');
  return <Inbox currentUser={{ email: user.email, name: user.name }} />;
}
