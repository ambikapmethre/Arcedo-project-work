import { contact } from './content';

/*
 * How the site's forms send a lead.
 * Each form posts to the site's own endpoint, api/lead.js (a Vercel function), which saves the lead and emails it to
 * Arcedo. Until a service is connected there (see the notes at the top of api/lead.js) the endpoint answers
 * "not set up", and the form falls back to opening the visitor's email app with the message written out, as before.
 */
const ENDPOINT = '/api/lead';

/** The region switch on the inquiry forms. */
export const REGIONS = ['India', 'Middle East', 'USA'] as const;
export type Region = (typeof REGIONS)[number];

export type LeadKind = 'inquiry' | 'project-list';
/** sent: the lead reached Arcedo · mail: no service connected yet, the visitor's email app was opened · failed: it did not go through. */
export type LeadResult = { status: 'sent'; mailed?: boolean } | { status: 'mail' } | { status: 'failed' };

export async function sendLead(kind: LeadKind, fields: Record<string, string>, mail: { subject: string; body: string }): Promise<LeadResult> {
  try {
    const res = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ kind, page: window.location.pathname, ...fields }),
    });
    const json = (res.headers.get('content-type') ?? '').includes('application/json') ? await res.json().catch(() => null) : null;
    if (res.ok && json?.ok === true) return { status: 'sent', mailed: !!json.mailed };
    /* no endpoint (local preview) or no service connected yet: keep the old behaviour */
    if (res.status === 404 || res.status === 405 || (res.status === 503 && json?.error === 'not-configured')) {
      window.location.href = `mailto:${contact.email}?subject=${encodeURIComponent(mail.subject)}&body=${encodeURIComponent(mail.body)}`;
      return { status: 'mail' };
    }
    return { status: 'failed' };
  } catch {
    return { status: 'failed' };
  }
}
