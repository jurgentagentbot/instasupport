// "My signature" settings — each agent edits their own email signature here.
// The signature is appended automatically to every reply they send (all replies
// leave the shared mailbox, so this is how the customer knows which human
// answered). Server component: loads the saved signature, then hands it to the
// client form. New agents are pre-filled with their name + login email.

import { getSessionUser } from '@/lib/auth';
import { getSignature, getCompanySignature } from '@/lib/signature';
import SignatureSettings from '../../components/SignatureSettings';

export const dynamic = 'force-dynamic';

export default async function SignatureSettingsPage() {
  const user = await getSessionUser();
  const [signature, company] = await Promise.all([
    user ? getSignature(user.email) : Promise.resolve(null),
    getCompanySignature(),
  ]);
  return (
    <>
      <div className="set-head">
        <h1>My signature</h1>
        <p>
          Your personal details on every reply you send. All replies leave the shared
          support mailbox, so your signature is how customers know it was you. The
          shared logo, banner and company info live on Company branding.
        </p>
      </div>
      <SignatureSettings
        initial={signature}
        company={company}
        fallbackName={user?.name ?? ''}
        fallbackEmail={user?.email ?? ''}
      />
    </>
  );
}
