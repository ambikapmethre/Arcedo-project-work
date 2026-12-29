import { PROJECTS } from './_projects.js';

/*
 * POST /api/lead: receives the website's forms and passes each lead on.
 *   kind "inquiry"       the inquiry forms (home page, Contact Us, the end of every inner page)
 *   kind "project-list"  the "project reference list" request on /credentials/
 *
 * Nothing secret is in this file. Connect a service in Vercel: Project > Settings > Environment Variables.
 *   LEAD_WEBHOOK_URL   Saves every lead. Any address that accepts a JSON POST: a Google Sheet (Apps Script web app),
 *                      Formspree, Zapier, Make or a CRM.
 *   RESEND_API_KEY     Emails every lead, through Resend (resend.com).
 *   LEAD_FROM          The sender for those emails, on a domain verified in Resend, e.g. "Arcedo website <website@arcedo.net>".
 *   LEAD_TO            Who receives the leads (default info@arcedo.net). Comma-separate several addresses.
 *   LEAD_TO_INDIA, LEAD_TO_MIDDLE_EAST, LEAD_TO_USA
 *                      Optional: send inquiries for that region here instead of LEAD_TO.
 * With RESEND_API_KEY and LEAD_FROM set, a visitor who asks for the project list is also emailed the list.
 * With neither a webhook nor Resend set, it answers 503 "not-configured" and the page opens the visitor's email app instead.
 */

const LIMITS = { name: 120, org: 160, email: 200, phone: 40, need: 120, msg: 4000, region: 20, page: 200 };
const REGIONS = ['India', 'Middle East', 'USA'];
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const clean = (v, n) => String(v ?? '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, n);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const list = (s) => String(s ?? '').split(',').map((x) => x.trim()).filter(Boolean);

async function resend(key, mail) {
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(mail),
  });
  if (!r.ok) throw new Error(`resend ${r.status}`);
}

function leadEmail(kind, f) {
  const rows = kind === 'inquiry'
    ? [['Region', f.region], ['Name', f.name], ['Company or organization', f.org], ['Email', f.email], ['Phone', f.phone], ['What they need', f.need], ['Project', f.msg], ['Sent from', f.page]]
    : [['Name', f.name], ['Phone', f.phone], ['Email', f.email], ['Sent from', f.page]];
  const shown = rows.filter(([, v]) => v);
  return {
    subject: kind === 'inquiry' ? `Website inquiry${f.region ? ` (${f.region})` : ''}: ${f.need}` : `Project reference list request: ${f.name}`,
    text: shown.map(([k, v]) => `${k}: ${v}`).join('\n'),
    html: `<table cellpadding="6" style="font-family:Arial,sans-serif;font-size:14px;border-collapse:collapse">${shown.map(([k, v]) => `<tr><td style="color:#0262A6;font-weight:bold;vertical-align:top">${esc(k)}</td><td style="white-space:pre-wrap">${esc(v)}</td></tr>`).join('')}</table>`,
  };
}

function projectListEmail(f) {
  const line = (p) => [p.capacity, p.client, p.location, p.year].filter(Boolean).join(' · ');
  return {
    subject: 'Arcedo Group: project reference list',
    text: [`Hello ${f.name},`, '', 'Thank you for your interest in Arcedo Group. Here is our project reference list.', '', ...PROJECTS.map((p) => `- ${line(p)}`), '', 'To discuss a project like yours, reply to this email or call +91 844 844 8552.', '', 'Arcedo Group', 'https://www.arcedo.net'].join('\n'),
    html: `<div style="font-family:Arial,sans-serif;font-size:14px;color:#0262A6"><p>Hello ${esc(f.name)},</p><p>Thank you for your interest in Arcedo Group. Here is our project reference list.</p>`
      + `<table cellpadding="6" style="border-collapse:collapse;font-size:13px"><tr style="background:#0262A6;color:#fff"><th align="left">Capacity</th><th align="left">Client</th><th align="left">Location</th><th align="left">Year</th></tr>`
      + PROJECTS.map((p, i) => `<tr style="background:${i % 2 ? '#F3F8FE' : '#fff'}"><td>${esc(p.capacity)}</td><td>${esc(p.client)}</td><td>${esc(p.location)}</td><td>${esc(p.year)}</td></tr>`).join('')
      + `</table><p>To discuss a project like yours, reply to this email or call +91 844 844 8552.</p><p>Arcedo Group<br><a href="https://www.arcedo.net">www.arcedo.net</a></p></div>`,
  };
}

export default async function handler(req, res) {
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return res.status(405).json({ ok: false, error: 'method' }); }

  let b = req.body;
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch { b = null; } }
  if (!b || typeof b !== 'object') return res.status(400).json({ ok: false, error: 'bad-request' });
  if (b.website) return res.status(200).json({ ok: true }); // the hidden spam trap was filled in: drop it quietly

  const kind = b.kind === 'project-list' ? 'project-list' : 'inquiry';
  const f = Object.fromEntries(Object.entries(LIMITS).map(([k, n]) => [k, clean(b[k], n)]));
  if (!REGIONS.includes(f.region)) f.region = '';
  const required = kind === 'inquiry' ? ['name', 'org', 'email', 'need'] : ['name', 'phone', 'email'];
  if (required.some((k) => !f[k]) || !EMAIL.test(f.email)) return res.status(422).json({ ok: false, error: 'invalid' });

  const env = process.env;
  const hook = env.LEAD_WEBHOOK_URL;
  const key = env.RESEND_API_KEY, from = env.LEAD_FROM;
  const canMail = !!(key && from);
  if (!hook && !canMail) return res.status(503).json({ ok: false, error: 'not-configured' });

  const regionTo = f.region ? env[`LEAD_TO_${f.region.toUpperCase().replace(/\s+/g, '_')}`] : '';
  const to = list(regionTo || env.LEAD_TO || 'info@arcedo.net');
  const lead = { kind, ...f, received: new Date().toISOString() };

  const jobs = [];
  if (hook) {
    jobs.push(fetch(hook, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(lead) })
      .then((r) => { if (!r.ok) throw new Error(`webhook ${r.status}`); }));
  }
  if (canMail) jobs.push(resend(key, { from, to, reply_to: f.email, ...leadEmail(kind, f) }));
  const done = await Promise.allSettled(jobs);
  done.filter((d) => d.status === 'rejected').forEach((d) => console.error('lead delivery failed:', d.reason?.message ?? d.reason));
  if (!done.some((d) => d.status === 'fulfilled')) return res.status(502).json({ ok: false, error: 'delivery-failed' });

  /* the visitor asked for the project list: email it to them, when email is set up */
  let mailed = false;
  if (kind === 'project-list' && canMail) {
    try { await resend(key, { from, to: [f.email], reply_to: to[0], ...projectListEmail(f) }); mailed = true; }
    catch (e) { console.error('project list email failed:', e.message); }
  }
  return res.status(200).json({ ok: true, mailed });
}
