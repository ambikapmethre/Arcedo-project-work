import { useState } from 'react';
import { CalendarDays, ChevronDown, Mail, MapPin } from 'lucide-react';
import { Reveal, RevealHeading } from '../components/ui';
import { Link } from '../router';
import { assets, posOf, type AssetKey } from '../data/assets';
import { clientLogos, contact } from '../data/content';
import { LOGO_RATIO } from '../data/logoRatios';
import { BzHead, BzHero, BzSection } from './biz';
import { CtaButton, Faq, InquiryForm, InquirySection, PageHero, Section } from './kit';

/* Copy: "Arcedo Group.html" (global draft, Stage 9). Client notes ([CLIENT], [TBC]) are not shown;
   blanks the draft leaves open ([year], [client]) stay empty. */

/* ---------------------------------------------------------------- /credentials/ */
type Tag = 'Rooftop' | 'Ground-mounted' | 'Carports' | 'Floating' | 'Storage' | 'Consultancy';
const TAGS: ('All' | Tag)[] = ['All', 'Rooftop', 'Ground-mounted', 'Carports', 'Floating', 'Storage', 'Consultancy'];
const P = (capacity: string, client: string, location: string, year: string, tags: Tag[]) => ({ capacity, client, location, year, tags });
const PROJECTS = [
  P('44 MW ground-mounted', 'CME Energy Solutions', 'India', '2019', ['Ground-mounted']),
  P('40 MWp ground-mounted, project management and quality control', 'Sattva Infra', 'India', '2026', ['Consultancy']),
  P('25 MW ground-mounted', 'Greenko Energies', 'Telangana, India', '2018', ['Ground-mounted']),
  P('24 MWp floating', 'Southern Petroleum Industrial Corporation', 'Tamil Nadu, India', '2019', ['Floating']),
  P('11 MWp ground-mounted', 'Asian Fabtec', 'India', '2019', ['Ground-mounted']),
  P('8 MW rooftop and ground-mounted', 'Kirloskar Oil Engines', 'India', '2022', ['Rooftop', 'Ground-mounted']),
  P('8 MW ground-mounted', 'Amrutha Constructions', 'India', '2026', ['Ground-mounted']),
  P('7 MWp ground-mounted', 'SK Metal Industries', 'Tamil Nadu, India', '2024', ['Ground-mounted']),
  P('5.8 MWp rooftop, ground-mounted and carport', 'Capgemini', 'Mumbai, India', '', ['Rooftop', 'Ground-mounted', 'Carports']),
  P('5 MW ground-mounted', 'MAX Infra', 'India', '2026', ['Ground-mounted']),
  P('5 MW rooftop', 'Godrej Agrovet', 'India', '2022', ['Rooftop']),
  P('4 MWh rack-mounted storage', 'Capgemini', 'Mumbai, India', '2023', ['Storage']),
  P('3.6 MWp solar + 3.5 MWh storage', 'Capgemini', 'Mumbai, India', '2023', ['Storage']),
  P('3 MWp ground-mounted', 'Multinational technology company', 'Karnataka, India', '2023', ['Ground-mounted']),
  P('3 MWp container storage', 'Capgemini', 'Noida, India', '2023', ['Storage']),
  P('2 MWp floating', 'Akshaya Patra Foundation', 'India', '2021 to 2026', ['Floating']),
  P('2 MWp rooftop', 'Hindware', 'Karnataka, India', '2026', ['Rooftop']),
  P('1.5 MWp ground-mounted', 'Nextpower', 'India', '2025', ['Ground-mounted']),
  P('1 MWp ground-mounted', 'Dimo Technologies', 'Sri Lanka', '2022', ['Ground-mounted']),
  P('850 kWp rooftop', 'IIT Tirupati', 'Andhra Pradesh, India', '2025', ['Rooftop']),
  P('800 kWp rooftop', 'Statue of Equality', 'Hyderabad, India', '2026', ['Rooftop']),
  P('750 kWp metal-sheet roof', 'Electronic City Metro Station', 'Bengaluru, India', '2022', ['Rooftop']),
  P('700 kWp car-park deck', 'Multinational technology company', 'Kerala, India', '2019', ['Carports']),
  P('650 kWp car-park deck', 'Multinational technology company', 'Hyderabad, India', '2018', ['Carports']),
  P('600 kWp carports (two)', 'Capgemini', 'Hyderabad, India', '2021', ['Carports']),
  P('550 kWp carport, ground-mounted and rooftop', 'Indian Oil Corporation', 'Odisha, India', '2026', ['Carports']),
  P('500 kWp rooftop', 'Indian Oil Corporation', 'Haryana, India', '2026', ['Rooftop']),
  P('500 kWp rooftop', 'Cyient DLM', 'India', '2026', ['Rooftop']),
  P('400 kWp solar carport with EV charging', 'Capgemini', 'Mumbai, India', '2025', ['Carports']),
  P('400 kWp rooftop', 'Blue Star', 'India', '2025', ['Rooftop']),
  P('350 kWp rooftop', 'Phoenix Contact', 'India', '2021', ['Rooftop']),
  P('500 kWh storage + 350 kWp solar', '', 'Saudi Arabia', '', ['Storage']),
  P('130 kWp rooftop', 'Zedan Group', 'Saudi Arabia', '2022', ['Rooftop']),
];
const dash = (s: string) => s; // the draft leaves these blank (a client note), so the cell stays empty

const FEATURED: { image: AssetKey; title: string; meta: string; text: string }[] = [
  { image: 'credentialsFloating', title: '24 MWp floating solar', meta: 'Southern Petroleum Industrial Corporation · Tamil Nadu, India · 2019', text: 'Clean power on water, with no land needed.' },
  { image: 'bessCampus', title: '3.6 MWp solar + 3.5 MWh storage', meta: 'Capgemini · Mumbai, India · 2023', text: 'Solar and batteries built as one system for a corporate campus.' },
  { image: 'credentialsCarPark', title: '650 kWp car-park deck solar', meta: 'Multinational technology company · Odisha, India · 2019', text: 'A solar canopy on the top deck of a working multi-level car park.' },
  { image: 'capgeminiCampus', title: '5.8 MWp campus solar', meta: 'Capgemini · Mumbai, India', text: 'Rooftop, ground-mounted and carport arrays on one campus.' },
  { image: 'credentialsStatue', title: '800 kWp Rooftop Solar', meta: 'Statue of Equality · Hyderabad, India', text: 'An 800 kWp rooftop solar installation at the Statue of Equality in Hyderabad.' },
];

/* optical logo sizing: equal visual area whatever the logo's shape */
const logoFit = (id: string): React.CSSProperties => {
  const r = LOGO_RATIO[id] ?? 2, K = 60, MW = 150, MH = 56;
  let w = K * Math.sqrt(r), h = K / Math.sqrt(r);
  if (w > MW) { w = MW; h = w / r; }
  if (h > MH) { h = MH; w = h * r; }
  return { width: `${Math.round(w)}px`, height: `${Math.round(h)}px` };
};

/* "44 MW ground-mounted" → { n: '44', unit: 'MW', rest: 'Ground-mounted' } */
function splitCapacity(s: string) {
  const m = s.match(/^([\d.]+)\s*(MWp|MWh|MW|kWp|kWh)\s*(.*)$/);
  if (!m) return { n: '', unit: '', rest: s };
  const rest = m[3] ? m[3][0].toUpperCase() + m[3].slice(1) : '';
  return { n: m[1], unit: m[2], rest };
}

/* featured projects: a list beside one large photograph; hovering, focusing or tapping a project brings its photograph forward */
function FeaturedProjects() {
  const [active, setActive] = useState(0);
  return (
    <section aria-labelledby="pr-featured" className="ab-sec bg-white">
      <div className="wrap">
        <RevealHeading id="pr-featured" className="h2" lines={[<>Featured <span className="text-sun">projects</span></>]} />
        <div className="fp mt-[clamp(32px,4vw,56px)]">
          <ol className="fp-list">
            {FEATURED.map((f, i) => {
              const c = splitCapacity(f.title);
              return (
                <Reveal as="li" key={f.title} delay={i * 80}><div className={`fp-item${active === i ? ' is-active' : ''}`}>
                  <button type="button" aria-expanded={active === i} onClick={() => setActive(i)} onMouseEnter={() => setActive(i)} onFocus={() => setActive(i)} className="fp-btn">
                    <span aria-hidden="true" className="num fp-i">{String(i + 1).padStart(2, '0')}</span>
                    <span className="fp-title"><span className="num">{c.n}</span> <span className="fp-unit">{c.unit}</span> {c.rest}</span>
                  </button>
                  <div className="fp-body">
                    <div className="min-h-0">
                      <img src={assets[f.image].src} alt={assets[f.image].alt} loading="lazy" className={`fp-thumb${posOf(f.image) ? ` ${posOf(f.image)}` : ''}`} />
                      <p className="pt-2 text-[0.84rem] font-semibold text-[var(--sun-text)]">{f.meta}</p>
                      <p className="mt-2 pb-1 text-[1rem] leading-relaxed text-ink-soft">{f.text}</p>
                    </div>
                  </div>
                </div></Reveal>
              );
            })}
          </ol>
          <Reveal className="fp-stage">
            {FEATURED.map((f, i) => (
              <img key={f.image} src={assets[f.image].src} alt="" aria-hidden="true" loading="lazy" className={`fp-img${active === i ? ' is-active' : ''}${posOf(f.image) ? ` ${posOf(f.image)}` : ''}`} />
            ))}
            <span aria-hidden="true" className="fp-shade" />
            <div aria-hidden="true" className="fp-cap">
              {FEATURED.map((f, i) => {
                const c = splitCapacity(f.title);
                return (
                  <div key={f.title} className={`fp-cap-i${active === i ? ' is-active' : ''}`}>
                    <p className="num fp-big">{c.n}<span>{c.unit}</span></p>
                    <p className="mt-2 text-[1.05rem] font-semibold text-white">{c.rest}</p>
                  </div>
                );
              })}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* all projects: a filterable ledger, capacity first */
function ProjectLedger() {
  const [tag, setTag] = useState<(typeof TAGS)[number]>('All');
  const [all, setAll] = useState(false);
  const rows = PROJECTS.filter((p) => tag === 'All' || p.tags.includes(tag));
  const LIMIT = 12;
  const shown = all ? rows : rows.slice(0, LIMIT);
  const count = (t: (typeof TAGS)[number]) => (t === 'All' ? PROJECTS.length : PROJECTS.filter((p) => p.tags.includes(t)).length);
  return (
    <section id="all-projects" aria-labelledby="pr-all" className="ab-sec scroll-mt-24 bg-[#F3F8FE]">
      <div className="wrap">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
          <RevealHeading id="pr-all" className="h2" lines={[<>All <span className="text-sun">projects</span></>]} />
          <p aria-live="polite" className="text-[0.92rem] text-ink-soft"><span className="num font-semibold text-blue-deep">{rows.length}</span> {rows.length === 1 ? 'project' : 'projects'}</p>
        </div>
        <div role="group" aria-label="Filter by site type" className="pl-filters mt-8">
          {TAGS.map((t) => (
            <button key={t} type="button" aria-pressed={tag === t} onClick={() => { setTag(t); setAll(false); }} className="pl-filter">
              {t}<span aria-hidden="true" className="num pl-count">{count(t)}</span>
            </button>
          ))}
        </div>
        {rows.length ? (
          <>
            <div className="pl mt-[clamp(24px,3vw,40px)]">
              <div className="pl-head" aria-hidden="true"><span>Capacity</span><span>Type</span><span>Client</span><span>Location</span><span>Year</span></div>
              <ul key={tag} aria-label={`${tag} projects`}>
                {shown.map((p, i) => {
                  const c = splitCapacity(p.capacity);
                  return (
                    <li key={p.capacity + p.client + p.location} className="pl-row" style={{ '--i': Math.min(i, 12) } as React.CSSProperties}>
                      <p className="pl-cap"><span className="num">{c.n}</span><span className="pl-unit">{c.unit}</span></p>
                      <p className="pl-type">{c.rest}</p>
                      <p className="pl-client">{dash(p.client)}</p>
                      <p className="pl-loc">{p.location}</p>
                      <p className="num pl-year">{dash(p.year)}</p>
                    </li>
                  );
                })}
              </ul>
            </div>
            {rows.length > LIMIT && (
              <div className="mt-8 flex justify-center">
                <button type="button" onClick={() => setAll((v) => !v)} aria-expanded={all} className="group inline-flex items-center gap-3 rounded-full bg-blue-deep py-2 pl-6 pr-2 text-[0.92rem] font-semibold text-white transition-colors duration-300 hover:bg-blue">
                  {all ? 'Show fewer projects' : `Show all ${rows.length} projects`}
                  <span className={`grid h-9 w-9 place-items-center rounded-full bg-sun transition-transform duration-500 ${all ? 'rotate-180' : ''}`}><ChevronDown size={18} aria-hidden="true" /></span>
                </button>
              </div>
            )}
          </>
        ) : (
          <p className="mt-8 text-ink-soft">No projects match these filters yet. Try another site type, or <Link to="/contact-us/" className="font-semibold underline">tell us about your project</Link>.</p>
        )}
      </div>
    </section>
  );
}

export function ProjectsPage() {
  return (
    <>
      <PageHero crumbs={[{ label: 'Home', to: '/' }, { label: 'Credentials (Projects)' }]} title="Proven on roofs, land," accent="water and car parks" image="credentialsTopBanner"
        lead="Since 2016 we have delivered 500+ MW of clean energy for global corporations, manufacturers, institutions and utilities in five countries. Filter by type to see projects like yours."
        ctas={[{ label: 'Discuss a project like yours', to: '/contact-us/' }, { label: 'See certifications and awards', to: '/credentials/certifications/' }]}
        facts="500+ MW installed · 650+ MW engineering consultancy · 110+ MW under O&M" />

      <FeaturedProjects />
      <ProjectLedger />

      <section aria-labelledby="pr-clients" className="ab-sec bg-white">
        <div className="wrap">
          <RevealHeading id="pr-clients" className="h2" lines={[<>Clients we have <span className="text-sun">worked with</span></>]} />
          <Reveal className="lw mt-[clamp(32px,4vw,56px)]">
            <ul>
              {clientLogos.map((l) => (
                <li key={l.id} className="lw-cell"><img src={`/logos/${l.id}.webp`} alt={l.name} loading="lazy" className="lw-logo" style={logoFit(l.id)} /></li>
              ))}
            </ul>
          </Reveal>
          <p className="mt-5 text-[0.85rem] text-ink-soft">Logos from Arcedo's client list.</p>
        </div>
      </section>
      <InquirySection />
    </>
  );
}

/* ---------------------------------------------------------------- /credentials/certifications/ */
const ISO = [
  { n: '9001', yr: '2015', what: 'Quality management' },
  { n: '14001', yr: '2015', what: 'Environmental management' },
  { n: '45001', yr: '2018', what: 'Occupational health and safety' },
  { n: '26000', yr: '2010', what: 'Certificate of compliance for social responsibility' },
];
const APPROVALS = [
  { logo: '/empanelment/ntpc.webp', title: 'NTPC', text: 'India\'s largest power utility. Approved EPC contractor for projects up to 20 MW.' },
  { logo: '/empanelment/seci.webp', title: 'SECI', text: 'Solar Energy Corporation of India. Approved for government and public-sector projects.' },
  { logo: '/empanelment/recpdcl.webp', title: 'RECPDCL', text: 'A government-owned power sector company. Approved for its tendered projects.' },
  { logo: '/empanelment/tsredco.webp', title: 'TGREDCO', text: 'Telangana\'s state renewable energy agency. Approved for home solar subsidy projects under PM Surya Ghar, India\'s national rooftop solar scheme.' },
  { logo: '/empanelment/cii.webp', title: 'CII', text: 'Confederation of Indian Industry. Certified rooftop solar vendor across India.' },
];
const AWARDS = [
  { year: '2019', items: ['Best Rooftop Solar EPC'] },
  { year: '2020', items: ['Consultants of the Year, Silicon India'] },
  { year: '2022', items: ['Valuable Enterprise Partner, recognized by a multinational technology company'] },
  { year: '2023', items: ['Top Solar Contractor in India', 'EPC Company of the Year (Commercial)', 'BESS Excellence Award, Solar Quarter'] },
];
const AWARD_PHOTOS = [
  ['solarquarter-bess-2023', 'BESS Excellence Award, Solar Quarter, 2023'],
  ['trophy-top-solar', 'Awards received by Arcedo Systems'],
  ['top-solar-contractors-2023', 'Top Solar Contractors India, 2023'],
  ['trophy-solar-roofs', 'Awards received by Arcedo Systems'],
];
const PQ_MAIL = 'mailto:info@arcedo.net?subject=Pre-qualification%20documents';

export function CertificationsPage() {
  return (
    <>
      <PageHero crumbs={[{ label: 'Home', to: '/' }, { label: 'Credentials (Projects)', to: '/credentials/' }, { label: 'Certifications and awards' }]} title="Certified to international" accent="standards" image="greenkoGround"
        lead="Our management systems, public-sector approvals and industry awards show how we work: safely, to quality standards and with care for the environment." />

      {/* ISO: four standards as one plate, the numbers set large */}
      <section aria-labelledby="ce-iso" className="ab-sec bg-white">
        <div className="wrap">
          <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
            <RevealHeading id="ce-iso" className="h2 lg:col-span-6" lines={[<>ISO <span className="text-sun">certifications</span></>]} />
            <Reveal delay={120} className="lg:col-span-6"><p className="lead max-w-[52ch] text-ink-soft lg:ml-auto">Our UAE company, A S MENA Solar Energy Systems Installation LLC, also holds ISO 9001, ISO 14001 and ISO 45001.</p></Reveal>
          </div>
          <ul className="iso mt-[clamp(32px,4vw,56px)]">
            {ISO.map((c, i) => (
              <Reveal as="li" key={c.n} delay={i * 90} className="iso-cell">
                <p className="iso-k">ISO</p>
                <p className="num iso-n">{c.n}<span>:{c.yr}</span></p>
                <p className="iso-what">{c.what}</p>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      {/* PUBLIC-SECTOR APPROVALS: the tender note beside the list of approvals */}
      <section aria-labelledby="ce-pub" className="ab-sec bg-[#F3F8FE]">
        <div className="wrap grid gap-[clamp(32px,4vw,72px)] lg:grid-cols-12">
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-32">
              <RevealHeading id="ce-pub" className="h2" lines={[<>Public-sector approvals <span className="text-sun">(India)</span></>]} />
              <Reveal delay={120} className="pq mt-8">
                <span aria-hidden="true" className="pq-glow" />
                <p className="relative text-[1.02rem] leading-relaxed text-white/90">Bidding on a public project? Email <a href={PQ_MAIL} className="font-semibold text-white underline decoration-sun underline-offset-4">info@arcedo.net</a> with the tender reference and we'll send our pre-qualification documents.</p>
              </Reveal>
            </div>
          </div>
          <ul className="lg:col-span-8">
            {APPROVALS.map((a, i) => (
              <Reveal as="li" key={a.title} delay={i * 70} className="ap-row">
                <span className="ap-logo"><img src={a.logo} alt="" loading="lazy" /></span>
                <div className="min-w-0">
                  <h3 className="text-[clamp(1.2rem,1rem+.6vw,1.55rem)] font-bold tracking-[-0.015em] text-blue-deep">{a.title}</h3>
                  <p className="mt-1.5 max-w-[60ch] text-[1rem] leading-relaxed text-ink-soft">{a.text}</p>
                </div>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      {/* AWARDS: years down the left, the photographs as a mosaic */}
      <section aria-labelledby="ce-aw" className="ab-sec bg-white">
        <div className="wrap">
          <RevealHeading id="ce-aw" className="h2" lines={[<>Awards and <span className="text-sun">recognition</span></>]} />
          <div className="mt-[clamp(32px,4vw,56px)] grid gap-[clamp(36px,5vw,88px)] lg:grid-cols-12 lg:items-start">
            <ol className="lg:col-span-5">
              {AWARDS.map((a, i) => (
                <Reveal as="li" key={a.year} delay={i * 80} className="aw-row">
                  <p className="num aw-y">{a.year}</p>
                  <ul className="aw-items">{a.items.map((t) => <li key={t}>{t}</li>)}</ul>
                </Reveal>
              ))}
            </ol>
            <div className="aw-mosaic lg:col-span-7">
              {AWARD_PHOTOS.map(([f, c], i) => (
                <Reveal as="figure" key={f} delay={i * 90} className={`aw-ph aw-ph--${i}`}>
                  <img src={`/recognition/${f}.webp`} alt={c} loading="lazy" />
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>
      <InquirySection />
    </>
  );
}

/* ---------------------------------------------------------------- /news-and-events/ */
type NewsItem = { year: string; kind: string; text: string; img?: string; alt?: string; place?: string };
const NEWS: NewsItem[] = [
  { year: '2026', kind: 'Milestone', text: 'Our developer portfolio reaches 5 MWp, on the way to our 100 MWp goal for 2028.', img: assets.newsDeveloper.src, alt: assets.newsDeveloper.alt },
  { year: '2025', kind: 'Project', text: 'A 400 kWp solar PV and EV charging dock goes live at Capgemini\'s Mumbai campus.', place: 'Mumbai' },
  { year: '2024', kind: 'Expansion', text: 'Arcedo opens its UAE office in Business Bay, Dubai, to serve clients across the Gulf region.', place: 'Business Bay, Dubai' },
  { year: '2023', kind: 'Award', text: 'Arcedo wins the BESS Excellence Award from Solar Quarter for its battery storage work.', img: '/recognition/solarquarter-bess-2023.webp', alt: 'BESS Excellence Award, Solar Quarter, 2023' },
  { year: '2023', kind: 'Award', text: 'Arcedo is named EPC Company of the Year (Commercial) and Top Solar Contractor in India.', img: '/recognition/top-solar-contractors-2023.webp', alt: 'Top Solar Contractors India, 2023' },
];
const INSIGHTS = [
  'The lifespan of solar panels and what to expect',
  'How on-site solar with battery storage reduces operational downtime',
  'The benefits of solar energy for commercial buildings',
  'How solar panels reduce industrial operating costs',
  'Ten myths about solar energy',
  'The economics of solar energy: understanding the return on investment',
];

function NewsStory({ n, lead, delay }: { n: NewsItem; lead?: boolean; delay: number }) {
  return (
    <Reveal as="li" delay={delay} className={`nw-story${lead ? ' nw-story--lead' : ''}`}>
      <figure className="nw-fig">
        {n.img ? <img src={n.img} alt={n.alt ?? ''} loading="lazy" /> : (
          <div className="nw-place">{n.place ? <><MapPin aria-hidden="true" size={26} strokeWidth={1.8} /><span>{n.place}</span></> : <span className="num text-[clamp(2.4rem,2rem+2vw,4rem)] font-bold leading-none">{n.year}</span>}</div>
        )}
      </figure>
      <p className="nw-meta"><span className="num nw-year">{n.year}</span><span aria-hidden="true" className="nw-sep" />{n.kind}</p>
      <h3 className="nw-text">{n.text}</h3>
    </Reveal>
  );
}

export function NewsPage() {
  return (
    <>
      <BzHero crumbs={[{ label: 'Home', to: '/' }, { label: 'News and Events' }]} title="News and" accent="events" image="newsTopBanner" layout="wide"
        lead="Projects, milestones, awards and the events where you can meet our team." />

      <BzSection id="latest-news">
        <BzHead id="latest-news" title="Latest" accent="news" />
        <ul className="nw-grid">
          {NEWS.map((n, i) => <NewsStory key={n.text} n={n} lead={i === 0} delay={i * 80} />)}
        </ul>
      </BzSection>

      <BzSection id="meet" tone="blue">
        <div className="nw-duo">
          <Reveal className="nw-panel">
            <span aria-hidden="true" className="nw-ic"><CalendarDays size={24} strokeWidth={1.8} /></span>
            <h2 id="upcoming-events-title" className="nw-h">Upcoming <span className="text-sun">events</span></h2>
            <p>Meet our team at upcoming industry events. Follow us on LinkedIn for dates.</p>
          </Reveal>
          <Reveal delay={120} className="nw-panel">
            <span aria-hidden="true" className="nw-ic"><Mail size={24} strokeWidth={1.8} /></span>
            <h2 id="media-contact-title" className="nw-h">Media <span className="text-sun">contact</span></h2>
            <p>For press and speaking requests, email <a href="mailto:info@arcedo.net?subject=Media" className="nw-mail">info@arcedo.net</a> with "Media" in the subject line.</p>
          </Reveal>
        </div>
      </BzSection>

      <BzSection id="insights" tone="paper">
        <div className="nw-ins">
          <div className="nw-ins-side">
            <BzHead id="insights" title="" accent="Insights" intro="Articles from the current arcedo.net blog move here, refreshed for a global audience:" />
            <Reveal as="figure" className="nw-ins-fig"><img src={assets.newsInsights.src} alt={assets.newsInsights.alt} loading="lazy" /></Reveal>
          </div>
          <ol className="nw-list">
            {INSIGHTS.map((t, i) => (
              <Reveal as="li" key={t} delay={i * 60}>
                <span aria-hidden="true" className="num nw-n">{String(i + 1).padStart(2, '0')}</span>
                <span className="nw-t">{t}</span>
              </Reveal>
            ))}
          </ol>
        </div>
      </BzSection>
      <InquirySection />
    </>
  );
}

/* ---------------------------------------------------------------- /contact-us/ */
export function ContactPage() {
  const offices = [
    { k: 'India (head office)', who: 'Arcedo Systems Pvt Ltd', addr: '3rd and 6th Floor, Trendz Techpark, Plot 543, Kakatiya Hills, Madhapur, Hyderabad, Telangana 500081, India', phone: contact.phone },
    { k: 'United Arab Emirates', who: 'A S MENA Solar Energy Systems Installation LLC', addr: 'Office # 15, One Space, The Green Community, Dubai Investment Park, Dubai, UAE' },
    { k: 'United States', who: 'Solar Semi Microgrid LLC', addr: '2905 Ashwell Court, Raleigh, NC 27603, USA' },
  ];
  return (
    <>
      <section aria-labelledby="page-title" className="brand-backdrop relative pb-[clamp(64px,8vw,120px)] pt-[calc(var(--header-h)+clamp(40px,6vw,80px))] text-white">
        <div className="wrap grid gap-10 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-16">
          <div>
            <nav aria-label="Breadcrumb" className="mb-6 text-[0.85rem] text-white/75"><Link to="/" className="link-u">Home</Link> <span className="text-sun">/</span> <span aria-current="page" className="text-white">Contact Us</span></nav>
            <RevealHeading as="h1" id="page-title" className="h-display" lines={['Let\'s talk about', <span className="text-sun">your energy goals</span>]} />
            <Reveal delay={200}><p className="lead mt-6 max-w-[46ch] text-white/90">Tell us about your site, your project or your net zero targets. The right team in our group will reply within one working day.</p></Reveal>
          </div>
          <Reveal delay={250}><InquiryForm dark /></Reveal>
        </div>
      </section>

      <Section title="Our" accent="offices" intro="We serve projects and clients in India, the United Arab Emirates, Oman, Saudi Arabia and the United States from 8 offices.">
        <ul className="grid gap-4 md:grid-cols-3">
          {offices.map((o, i) => (
            <Reveal as="li" key={o.k} delay={i * 100} className="rounded-[22px] bg-white p-7 ring-1 ring-[rgba(153,192,249,.6)]">
              <p className="text-[0.8rem] font-semibold text-[var(--sun-text)]">{o.k}</p>
              <address className="mt-3 not-italic text-[0.95rem] leading-relaxed text-ink-soft"><strong className="text-ink">{o.who}</strong>, {o.addr}{o.phone && <> · <a href={contact.phoneHref} className="link-u font-semibold text-blue-deep">{o.phone}</a></>}</address>
            </Reveal>
          ))}
        </ul>
        <Reveal className="mt-6 flex flex-col gap-2 text-[0.98rem] text-ink-soft md:flex-row md:gap-10">
          <p>Email: <a href={`mailto:${contact.email}`} className="font-semibold text-blue-deep underline">{contact.email}</a></p>
          <p>Hours: Monday to Saturday, 9:30 am to 6:30 pm IST (India).</p>
        </Reveal>
      </Section>

      <Section title="Frequently asked" accent="questions" tone="white">
        <Faq items={[
          { q: 'What happens after I send an inquiry?', a: 'The right team in our group reviews it and replies within one working day. For larger projects, we usually set up a call and, where needed, a site visit.' },
          { q: 'Do I need to know which company in the group to contact?', a: 'No. Send one inquiry and we\'ll pass it to the right team, whether that\'s Arcedo Systems, Alt+, Suryon, Storen, Vigor EV or EcoLoop.' },
          { q: 'Which countries do you work in?', a: 'India, the UAE, Oman, Saudi Arabia and the USA. If your project is somewhere else, tell us about it and we\'ll let you know how we can help.' },
          { q: 'What information helps you reply quickly?', a: 'Your location, the type of site (roof, land, car park or water), your approximate energy use or project size and your timeline. For solar and storage projects, a recent electricity bill helps.' },
          { q: 'How do I apply for a job?', a: <>See the open roles on our <Link to="/know-us/careers/" className="font-semibold underline">careers page</Link>, or send your CV to info@arcedo.net with "Careers" in the subject line.</> },
          { q: 'Who do I contact for media requests?', a: 'Email info@arcedo.net with "Media" in the subject line.' },
          { q: 'Can I get solar for my home?', a: 'Yes, in India. Our residential company, Suryon, installs rooftop solar for homes and residential communities and handles the government subsidy. Choose "Residential solar (India)" in the form, or visit suryon.in.' },
          { q: 'How do I become a Vigor EV charging partner?', a: 'Vigor EV offers franchise and partnership models for site owners and operators. Email franchise@vigorecharge.com with your location and site details.' },
        ]} />
      </Section>
    </>
  );
}

/* ---------------------------------------------------------------- legal, thank you, 404 */
function Plain({ title, accent, children }: { title: string; accent?: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby="page-title" className="brand-backdrop-light min-h-[80svh] pb-24 pt-[calc(var(--header-h)+clamp(56px,8vw,120px))]">
      <div className="wrap max-w-[900px]">
        <RevealHeading as="h1" id="page-title" className="h-display" lines={accent ? [title, <span className="text-sun">{accent}</span>] : [title]} />
        <Reveal delay={200} className="lead mt-8 space-y-4 text-ink-soft">{children}</Reveal>
      </div>
    </section>
  );
}

export function PrivacyPage() {
  return (
    <Plain title="Privacy" accent="policy">
      <p>This policy explains what personal data Arcedo Group collects through this website, why we collect it and how we protect it.</p>
      <p>Contact for privacy questions: <a href="mailto:info@arcedo.net" className="font-semibold text-blue-deep underline">info@arcedo.net</a>.</p>
    </Plain>
  );
}
export function TermsPage() {
  return (
    <Plain title="Terms of" accent="use">
      <p>These terms govern your use of this website.</p>
    </Plain>
  );
}
export function ThankYouPage() {
  return (
    <Plain title="Thank you." accent="We have your inquiry.">
      <p>The right team in our group will contact you within one working day. In a hurry? Call <a href={contact.phoneHref} className="font-semibold text-blue-deep underline">{contact.phone}</a> or email <a href={`mailto:${contact.email}`} className="font-semibold text-blue-deep underline">{contact.email}</a>.</p>
      <div className="pt-4"><CtaButton to="/business-solutions/">Explore our solutions</CtaButton></div>
    </Plain>
  );
}
export function NotFoundPage() {
  return (
    <Plain title="This page" accent="has moved">
      <p>Try our <Link to="/business-solutions/" className="font-semibold text-blue-deep underline">business solutions</Link>, our <Link to="/credentials/" className="font-semibold text-blue-deep underline">projects</Link>, or <Link to="/contact-us/" className="font-semibold text-blue-deep underline">contact us</Link>.</p>
    </Plain>
  );
}
