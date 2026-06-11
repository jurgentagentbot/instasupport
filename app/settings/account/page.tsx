// Account settings — real, read-only facts about this workspace. Nothing here is
// editable yet (there's no account table to store edits), so we show what's true
// rather than fake form fields.
import { getSessionUser } from '@/lib/auth';
import { ALLOWED_DOMAIN } from '@/lib/auth-shared';
import AppearanceSettings from '../../components/AppearanceSettings';

export const dynamic = 'force-dynamic';

export default async function AccountSettingsPage() {
  const user = await getSessionUser();
  return (
    <>
      <div className="set-head">
        <h1>Account settings</h1>
        <p>General information about this support workspace.</p>
      </div>
      <div className="set-card">
        <div className="set-row">
          <div className="set-row__label">Account name</div>
          <div className="set-row__value">Instaclause Support Hub</div>
        </div>
        <div className="set-row">
          <div className="set-row__label">Sign-in domain</div>
          <div className="set-row__value">
            @{ALLOWED_DOMAIN}
            <span className="sub">Only Google accounts on this domain can sign in.</span>
          </div>
        </div>
        <div className="set-row">
          <div className="set-row__label">Signed in as</div>
          <div className="set-row__value">
            {user?.name}
            <span className="sub">{user?.email}</span>
          </div>
        </div>
      </div>
      <div className="set-head" style={{ marginTop: 8 }}>
        <h1>Appearance</h1>
        <p>How the inbox looks and behaves for you.</p>
      </div>
      <AppearanceSettings />
    </>
  );
}
