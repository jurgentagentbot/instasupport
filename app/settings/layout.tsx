// The Settings shell — wraps every /settings/* page. Like the inbox layout it
// auth-gates on the server (no valid @instaclause.com session → /login) and
// stays mounted while you move between sections, so the left rail never reloads.

import { redirect } from 'next/navigation';
import { getSessionUser } from '@/lib/auth';
import SettingsNav from '../components/SettingsNav';

export const dynamic = 'force-dynamic';

export default async function SettingsLayout({ children }: { children: React.ReactNode }) {
  const user = await getSessionUser();
  if (!user) redirect('/login');
  return (
    <div className="settings">
      <SettingsNav currentUser={{ email: user.email, name: user.name }} />
      <main className="settings__main">
        <div className="settings__inner">{children}</div>
      </main>
    </div>
  );
}
