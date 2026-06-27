// Email signatures — database access (server-only; pulls in the admin DB client).
//
// Two halves, combined at send time (see lib/signature-render.ts):
//   • AgentSignature   — PERSONAL, one row per agent (keyed on login email)
//   • CompanySignature — SHARED company/branding, a single "default" row
//
// The pure rendering helpers live in lib/signature-render.ts so the browser
// preview and the email sender share one implementation; they're re-exported here
// for convenience on the server side.

import { adminGraphql } from './dataconnect-admin';
import type { AgentSignature, CompanySignature } from './signature-render';

export type { AgentSignature, CompanySignature, RenderedSignature, DetailRow } from './signature-render';
export { renderSignature, plainToHtml, escapeHtml, parseDetails, BANNER_WIDTHS } from './signature-render';

// The editable fields of each half (everything except ids / owner key).
export type SignatureFields = Omit<AgentSignature, 'id' | 'agentEmail'>;
export type CompanyFields = Omit<CompanySignature, 'id'>;

// ── Personal signature ───────────────────────────────────────────────────────

const GET_SIGNATURE = `
  query GetAgentSignature($agentEmail: String!) {
    agentSignatures(where: { agentEmail: { eq: $agentEmail } }, limit: 1) {
      id agentEmail displayName title phone contactEmail bookMeetingUrl
    }
  }`;

const INSERT_SIGNATURE = `
  mutation InsertAgentSignature(
    $agentEmail: String!, $displayName: String!, $title: String, $phone: String,
    $contactEmail: String, $bookMeetingUrl: String
  ) {
    agentSignature_insert(data: {
      agentEmail: $agentEmail
      displayName: $displayName
      title: $title
      phone: $phone
      contactEmail: $contactEmail
      bookMeetingUrl: $bookMeetingUrl
    })
  }`;

const UPDATE_SIGNATURE = `
  mutation UpdateAgentSignature(
    $id: UUID!, $displayName: String!, $title: String, $phone: String,
    $contactEmail: String, $bookMeetingUrl: String
  ) {
    agentSignature_update(id: $id, data: {
      displayName: $displayName
      title: $title
      phone: $phone
      contactEmail: $contactEmail
      bookMeetingUrl: $bookMeetingUrl
      updatedAt_expr: "request.time"
    })
  }`;

// The agent's saved personal signature, or null if they haven't set one up yet.
export async function getSignature(email: string): Promise<AgentSignature | null> {
  const { agentSignatures } = await adminGraphql<{ agentSignatures: AgentSignature[] }>(
    GET_SIGNATURE,
    { agentEmail: email },
  );
  return agentSignatures[0] ?? null;
}

// Create or replace this agent's personal signature. agentEmail is unique, so we
// look up the existing row first and either update it or insert a fresh one. The
// caller passes their own email (resolved from the session) — never a client value.
export async function upsertSignature(email: string, fields: SignatureFields): Promise<void> {
  const existing = await getSignature(email);
  const data = {
    displayName: fields.displayName,
    title: fields.title ?? null,
    phone: fields.phone ?? null,
    contactEmail: fields.contactEmail ?? null,
    bookMeetingUrl: fields.bookMeetingUrl ?? null,
  };
  if (existing) {
    await adminGraphql(UPDATE_SIGNATURE, { id: existing.id, ...data });
  } else {
    await adminGraphql(INSERT_SIGNATURE, { agentEmail: email, ...data });
  }
}

// ── Company signature (shared singleton) ─────────────────────────────────────

const COMPANY_FIELDS = `
  id greeting logoBase64 logoMimeType logoWidth bannerBase64 bannerMimeType bannerSize
  companyName website legalName detailsJson tagline disclaimer`;

const GET_COMPANY = `
  query GetCompanySignature {
    companySignatures(where: { key: { eq: "default" } }, limit: 1) { ${COMPANY_FIELDS} }
  }`;

const INSERT_COMPANY = `
  mutation InsertCompanySignature(
    $greeting: String, $logoBase64: String, $logoMimeType: String, $logoWidth: Int,
    $bannerBase64: String, $bannerMimeType: String, $bannerSize: String,
    $companyName: String, $website: String, $legalName: String, $detailsJson: String,
    $tagline: String, $disclaimer: String
  ) {
    companySignature_insert(data: {
      key: "default"
      greeting: $greeting
      logoBase64: $logoBase64
      logoMimeType: $logoMimeType
      logoWidth: $logoWidth
      bannerBase64: $bannerBase64
      bannerMimeType: $bannerMimeType
      bannerSize: $bannerSize
      companyName: $companyName
      website: $website
      legalName: $legalName
      detailsJson: $detailsJson
      tagline: $tagline
      disclaimer: $disclaimer
    })
  }`;

const UPDATE_COMPANY = `
  mutation UpdateCompanySignature(
    $id: UUID!, $greeting: String, $logoBase64: String, $logoMimeType: String, $logoWidth: Int,
    $bannerBase64: String, $bannerMimeType: String, $bannerSize: String,
    $companyName: String, $website: String, $legalName: String, $detailsJson: String,
    $tagline: String, $disclaimer: String
  ) {
    companySignature_update(id: $id, data: {
      greeting: $greeting
      logoBase64: $logoBase64
      logoMimeType: $logoMimeType
      logoWidth: $logoWidth
      bannerBase64: $bannerBase64
      bannerMimeType: $bannerMimeType
      bannerSize: $bannerSize
      companyName: $companyName
      website: $website
      legalName: $legalName
      detailsJson: $detailsJson
      tagline: $tagline
      disclaimer: $disclaimer
      updatedAt_expr: "request.time"
    })
  }`;

// The shared company signature, or null if it hasn't been set up yet.
export async function getCompanySignature(): Promise<CompanySignature | null> {
  const { companySignatures } = await adminGraphql<{ companySignatures: CompanySignature[] }>(
    GET_COMPANY,
  );
  return companySignatures[0] ?? null;
}

// Create or replace the shared company signature (the single "default" row).
export async function upsertCompanySignature(fields: CompanyFields): Promise<void> {
  const existing = await getCompanySignature();
  const data = {
    greeting: fields.greeting ?? null,
    logoBase64: fields.logoBase64 ?? null,
    logoMimeType: fields.logoMimeType ?? null,
    logoWidth: fields.logoWidth ?? null,
    bannerBase64: fields.bannerBase64 ?? null,
    bannerMimeType: fields.bannerMimeType ?? null,
    bannerSize: fields.bannerSize ?? null,
    companyName: fields.companyName ?? null,
    website: fields.website ?? null,
    legalName: fields.legalName ?? null,
    detailsJson: fields.detailsJson ?? null,
    tagline: fields.tagline ?? null,
    disclaimer: fields.disclaimer ?? null,
  };
  if (existing) {
    await adminGraphql(UPDATE_COMPANY, { id: existing.id, ...data });
  } else {
    await adminGraphql(INSERT_COMPANY, data);
  }
}
