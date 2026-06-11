// Server-only HubSpot lookup. Given a sender's email, returns their identity
// (role, phone, company, location) mapped into the UI's Contact shape, or null
// when the contact isn't in HubSpot, the token isn't configured, or HubSpot
// errors — the Contact panel then just shows the Gmail-derived data.
import type { Contact } from '@/lib/mockData';

const HUBSPOT_API = 'https://api.hubapi.com';

async function hubspotFetch(path: string, init?: RequestInit): Promise<any | null> {
  const res = await fetch(`${HUBSPOT_API}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${process.env.HUBSPOT_TOKEN}`,
      'Content-Type': 'application/json',
      ...init?.headers,
    },
    cache: 'no-store',
  });
  if (!res.ok) {
    console.error(`[hubspot] ${path} failed: ${res.status}`);
    return null;
  }
  return res.json();
}

export async function lookupContactByEmail(email: string): Promise<Contact | null> {
  if (!process.env.HUBSPOT_TOKEN) return null;
  try {
    const search = await hubspotFetch('/crm/v3/objects/contacts/search', {
      method: 'POST',
      body: JSON.stringify({
        filterGroups: [
          { filters: [{ propertyName: 'email', operator: 'EQ', value: email }] },
        ],
        properties: ['firstname', 'lastname', 'jobtitle', 'phone', 'city', 'country', 'company'],
        limit: 1,
      }),
    });
    const hit = search?.results?.[0];
    if (!hit) return null;
    const p = hit.properties ?? {};

    // Follow the contact's first associated company for name / phone / location fallbacks.
    let company: Record<string, string | null> = {};
    const assoc = await hubspotFetch(`/crm/v3/objects/contacts/${hit.id}?associations=companies`);
    const companyId = assoc?.associations?.companies?.results?.[0]?.id;
    if (companyId) {
      const comp = await hubspotFetch(
        `/crm/v3/objects/companies/${companyId}?properties=name,domain,city,country,phone`
      );
      company = comp?.properties ?? {};
    }

    const companyName = company.name || p.company || '';
    return {
      role: [p.jobtitle, companyName].filter(Boolean).join(' · '),
      email,
      phone: p.phone || company.phone || '',
      company: companyName,
      location: [p.city || company.city, p.country || company.country].filter(Boolean).join(', '),
    };
  } catch (err) {
    console.error('[hubspot] lookup failed:', err instanceof Error ? err.message : err);
    return null;
  }
}
