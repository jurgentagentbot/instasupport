// "Company branding" settings — the SHARED half of every signature, edited once
// for the whole team: greeting, logo, banner, company name + website, legal name,
// the legal/ID detail rows, tagline and disclaimer. Each agent adds their personal
// details on Settings → My signature. Server component: loads the company row and
// the editor's own personal row (so the preview shows the real combined result).

import { getSessionUser } from '@/lib/auth';
import { getSignature, getCompanySignature } from '@/lib/signature';
import CompanyBrandingSettings from '../../components/CompanyBrandingSettings';

export const dynamic = 'force-dynamic';

export default async function CompanyBrandingPage() {
  const user = await getSessionUser();
  const [company, personal] = await Promise.all([
    getCompanySignature(),
    user ? getSignature(user.email) : Promise.resolve(null),
  ]);
  return (
    <>
      <div className="set-head">
        <h1>Company branding</h1>
        <p>
          Shared signature parts — logo, banner, company &amp; legal details — used on
          everyone&apos;s replies. Set once here; each agent adds their personal details
          on My signature.
        </p>
      </div>
      <CompanyBrandingSettings
        initial={company}
        personal={personal}
        fallbackName={user?.name ?? ''}
        fallbackEmail={user?.email ?? ''}
      />
    </>
  );
}
