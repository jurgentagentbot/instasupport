// The inbox shell — shared by both "/" (queue) and "/tickets/[id]" (a ticket
// open). Because this is a *layout*, it stays mounted while you navigate between
// those URLs: the list never reloads and switching tickets is instant. Only the
// URL (and which ticket Inbox highlights) changes underneath it.
//
// Auth lives here (moved from the old app/page.tsx): a server-side check on every
// load — no valid @instaclause.com session → bounce to /login. This guards both
// the queue and every /tickets/[id] deep link in one place.

import { redirect } from 'next/navigation';
import { getSessionUser } from '@/lib/auth';
import Inbox from '../components/Inbox';

export const dynamic = 'force-dynamic';

export default async function InboxLayout({ children }: { children: React.ReactNode }) {
  const user = await getSessionUser();
  if (!user) redirect('/login');
  // `children` are the route markers (page.tsx) — they render nothing; Inbox is
  // the whole UI and reads the open ticket id straight from the URL.
  return (
    <>
      <Inbox currentUser={{ email: user.email, name: user.name }} />
      {children}
    </>
  );
}
