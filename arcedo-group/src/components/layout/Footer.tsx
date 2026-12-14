import { Mail, Phone, ShieldCheck } from 'lucide-react';
import { businesses } from '../../data/companies';
import { contact, credentialLinks, knowUsLinks } from '../../data/content';
import { assets } from '../../data/assets';
import { Link } from '../../router';

/*
 * Footer on every page (Arcedo Sitemap.html), kept compact in three bands:
 *  1. the brand (logo, summary, phone, email, social links) beside the link columns; the ISO badges sit under
 *     Credentials and link to the certificates page;
 *  2. the three offices on one line each;
 *  3. copyright and the policy links.
 * Background: an aerial of ground-mount solar rows, washed in brand blue (deepest behind the text on the left and at
 * the foot, lightest on the right) so the words stay crisp; lazy-loaded. Social links are the ones on the current Arcedo site.
 */
const OFFICES = [
  { k: 'India (head office)', lines: ['3rd and 6th Floor, Trendz Techpark', 'Kakatiya Hills, Madhapur', 'Hyderabad 500081, India'] },
  { k: 'United Arab Emirates', lines: ['Office 2510-08, The Citadel Tower', 'Business Bay, Dubai'] },
  { k: 'United States', lines: ['2905 Ashwell Court', 'Raleigh, NC 27603'] },
];

/* the brand marks, drawn as filled glyphs (24 x 24) so they read as the real logos at small sizes */
const GLYPH: Record<string, React.ReactNode> = {
  LinkedIn: <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13ZM7.12 20.45H3.56V9h3.56v11.45Z" />,
  Facebook: <path d="M13.6 21.9v-8.2h2.75l.42-3.2H13.6V8.46c0-.93.26-1.56 1.6-1.56h1.7V4.04a22.6 22.6 0 0 0-2.48-.13c-2.46 0-4.14 1.5-4.14 4.25v2.36H7.5v3.2h2.78v8.2h3.32Z" />,
  Instagram: <path fillRule="evenodd" d="M7.8 2h8.4A5.8 5.8 0 0 1 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8A5.8 5.8 0 0 1 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2Zm0 2A3.8 3.8 0 0 0 4 7.8v8.4A3.8 3.8 0 0 0 7.8 20h8.4a3.8 3.8 0 0 0 3.8-3.8V7.8A3.8 3.8 0 0 0 16.2 4H7.8ZM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6Zm5.25-3.4a1.15 1.15 0 1 1 0 2.3 1.15 1.15 0 0 1 0-2.3Z" />,
  YouTube: <path fillRule="evenodd" d="M23.5 6.2a3 3 0 0 0-2.1-2.12C19.53 3.6 12 3.6 12 3.6s-7.53 0-9.4.48A3 3 0 0 0 .5 6.2 31.4 31.4 0 0 0 0 12a31.4 31.4 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.12c1.87.48 9.4.48 9.4.48s7.53 0 9.4-.48a3 3 0 0 0 2.1-2.12A31.4 31.4 0 0 0 24 12a31.4 31.4 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.25 3.6-6.25 3.6Z" />,
};
const SOCIAL = [
  { name: 'LinkedIn', href: 'https://www.linkedin.com/company/arcedo/' },
  { name: 'Facebook', href: 'https://www.facebook.com/ArcedoSystems/' },
  { name: 'Instagram', href: 'https://www.instagram.com/arcedosystems/' },
  { name: 'YouTube', href: 'https://www.youtube.com/' }, // TODO: Arcedo's channel link, to come from the client
];

/* the four certificates, named as on the certificates themselves */
const ISO = [
  { code: 'ISO 9001', what: 'Quality management' },
  { code: 'ISO 14001', what: 'Environmental management' },
  { code: 'ISO 45001', what: 'Occupational health and safety' },
  { code: 'ISO 26000', what: 'Social responsibility' },
];

export function Footer() {
  return (
    <footer className="relative isolate overflow-hidden bg-blue-deep pb-24 pt-[clamp(40px,4.4vw,60px)] text-white lg:pb-5">
      {/* background: the drone photo, washed in brand blue (deeper at the bottom), with a sunrise line on top */}
      <img src="/media/footer-aerial.webp" alt="" aria-hidden="true" loading="lazy" decoding="async" className="absolute inset-0 -z-20 h-full w-full object-cover" />
      <span aria-hidden="true" className="absolute inset-x-0 bottom-0 -z-10 h-1/3 bg-[linear-gradient(0deg,rgba(2,98,166,.9),rgba(2,98,166,0))]" />
      <span aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(100deg,rgba(2,98,166,.95)_0%,rgba(2,98,166,.86)_45%,rgba(11,121,191,.68)_100%)]" />
      <span aria-hidden="true" className="absolute -right-40 -top-40 -z-10 h-[520px] w-[520px] rounded-full bg-[radial-gradient(closest-side,rgba(254,151,50,.18),rgba(254,151,50,0))]" />
      <span aria-hidden="true" className="absolute inset-x-0 top-0 h-[3px] bg-[linear-gradient(90deg,#FE9732,#EF9033_35%,#1D75B9_70%,#99C0F9)]" />

      <div className="wrap">
        {/* 1 · brand, direct contact and links (the ISO badges fill the short Credentials column) */}
        <div className="grid grid-cols-2 gap-x-6 gap-y-9 pb-[clamp(28px,3vw,40px)] md:grid-cols-3 lg:grid-cols-[1.45fr_repeat(3,1fr)] lg:gap-10">
          <div className="col-span-2 md:col-span-3 lg:col-span-1">
            <img src={assets.logoLight.src} alt="Arcedo" className="h-9 w-auto" loading="lazy" />
            <p className="mt-4 max-w-[38ch] text-[0.92rem] leading-relaxed text-white/80"><strong className="text-white">Arcedo Group.</strong> Reshaping energy for the future. Clean energy that helps organizations decarbonize and reach net zero, since 2016.</p>
            <div className="mt-4 grid gap-1.5">
              <a href={contact.phoneHref} className="ft-contact"><Phone aria-hidden="true" size={15} />{contact.phone}</a>
              <a href={`mailto:${contact.email}`} className="ft-contact"><Mail aria-hidden="true" size={15} />{contact.email}</a>
            </div>
            <ul className="mt-5 flex gap-2" aria-label="Arcedo on social media">
              {SOCIAL.map(({ name, href }) => (
                <li key={name}>
                  <a href={href} target="_blank" rel="noopener noreferrer" aria-label={`Arcedo on ${name} (opens in a new tab)`} title={name} className="ft-social">
                    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-[18px] w-[18px]" fill="currentColor">{GLYPH[name]}</svg>
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <FooterCol title="Know Us">
            {knowUsLinks.map((l) => <li key={l.to}><Link to={l.to} className="ft-link">{l.label}</Link></li>)}
            <li><Link to="/news-and-events/" className="ft-link">News and Events</Link></li>
          </FooterCol>
          <FooterCol title="Business Solutions">
            {businesses.map((c) => <li key={c.id}><Link to={c.route} className="ft-link">{c.name}</Link></li>)}
          </FooterCol>
          <div className="col-span-2 md:col-span-1">
            <FooterCol title="Credentials">
              {credentialLinks.map((l) => <li key={l.to}><Link to={l.to} className="ft-link">{l.label}</Link></li>)}
            </FooterCol>
            <Link to="/credentials/certifications/" className="group mt-5 block" aria-label="ISO certified: ISO 9001, ISO 14001, ISO 45001 and ISO 26000. View certificates">
              <span className="flex items-center gap-2 text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-white/55"><ShieldCheck aria-hidden="true" size={15} className="text-sun" />ISO certified</span>
              <span aria-hidden="true" className="mt-2.5 grid max-w-[260px] grid-cols-2 gap-1.5">
                {ISO.map((c) => (
                  <span key={c.code} title={c.what} className="rounded-[10px] bg-white/[0.08] px-2.5 py-1.5 text-center text-[0.78rem] font-bold ring-1 ring-white/15 transition-colors duration-300 group-hover:ring-sun/60">{c.code}</span>
                ))}
              </span>
            </Link>
          </div>
        </div>

        {/* 2 · offices */}
        <div className="grid gap-5 border-t border-white/15 py-[clamp(20px,2.4vw,28px)] sm:grid-cols-3">
          {OFFICES.map((o) => (
            <address key={o.k} className="not-italic">
              <p className="label text-[0.66rem] text-sun">{o.k}</p>
              <p className="mt-1.5 text-[0.84rem] leading-relaxed text-white/75">{o.lines.join(', ')}</p>
            </address>
          ))}
        </div>

        {/* 3 · legal */}
        <div className="flex flex-col gap-2 border-t border-white/15 pt-4 text-[0.84rem] text-white/60 md:flex-row md:items-center md:justify-between">
          <p>© 2026 Arcedo Group</p>
          <p className="flex flex-wrap gap-x-6 gap-y-1">
            <Link to="/privacy-policy/" className="ft-link">Privacy policy</Link>
            <Link to="/terms/" className="ft-link">Terms of use</Link>
          </p>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="label text-white/55">{title}</p>
      <ul className="ft-list mt-3.5 space-y-2 text-[0.94rem] text-white/90">{children}</ul>
    </div>
  );
}
