import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Building2, CalendarDays, FileText, DraftingCompass, Globe, MapPin, Ruler, ShieldCheck, Sun, Users, Wrench } from 'lucide-react';
import { Arrow, Reveal, RevealHeading } from '../components/ui';
import { assets } from '../data/assets';
import { Link } from '../router';
import { companies } from '../data/companies';
import { Cards, Figures, InquirySection, PageHero, Section, Split, Steps, Table, Callout } from './kit';

/* Copy: "Arcedo Group.html" (global draft, Stage 9), Know Us pages. Notes for the client ([CLIENT], [TBC]) are not shown. */

const numbers = [
  { value: '10+', label: 'years' }, { value: '500+ MW', label: 'installed' }, { value: '650+ MW', label: 'engineering consultancy' },
  { value: '20+ MW', label: 'under O&M' }, { value: '300+', label: 'people' }, { value: '5', label: 'countries' },
];

/* ---------------------------------------------------------------- /know-us/ */
/*
 * About Arcedo, laid out as an editorial page rather than a stack of identical blocks:
 *  who we are (statement + photograph) · our group (seven logo cards) · vision and mission · Arcedo in numbers ·
 *  our journey (vertical timeline beside a sticky heading) · where we work (photo panel with countries and offices) ·
 *  how we work (three numbered principles) · enquiry.
 * Every word is from the Know Us copy in "Arcedo Group.html" (as before); only the layout changed.
 */
const GROUP = [
  { title: 'Arcedo Systems', text: 'Solar engineering, construction and O&M for businesses and utilities.' },
  { title: 'Alt+', text: 'Develops, owns and runs solar plants, and supplies the clean power they make.' },
  { title: 'Suryon', text: 'Rooftop solar for homes in India.' },
  { title: 'Storen', text: 'Battery energy storage and microgrids.' },
  { title: 'A S MENA', text: 'Our UAE company, in Dubai Investment Park, Dubai.' },
  { title: 'Vigor EV', text: 'DC fast EV charging and charging networks.' },
  { title: 'EcoLoop', text: 'Recycling for end-of-life solar panels and batteries.' },
].map((c) => { const co = companies.find((x) => x.name === c.title)!; return { ...c, logo: co.logo, to: co.route, id: co.id }; });
/* logo files' width / height; every logo gets the same visual weight */
const LOGO_R: Record<string, number> = { 'arcedo-systems': 2.01, 'alt-plus': 2.22, suryon: 3.22, storen: 3.32, 'as-mena': 2.24, 'vigor-ev': 5.21, ecoloop: 1.42 };
const logoSize = (id: string, K = 84, MW = 220, MH = 84): CSSProperties => {
  const r = LOGO_R[id] ?? 2;
  let w = K * Math.sqrt(r), h = K / Math.sqrt(r);
  if (w > MW) { w = MW; h = w / r; }
  if (h > MH) { h = MH; w = h * r; }
  return { width: `${Math.round(w)}px`, height: `${Math.round(h)}px` };
};
const JOURNEY_ROWS = [
  { year: '2016', text: 'Our journey started in Hyderabad, India.' },
  { year: '2019', text: 'Recognized as Best Rooftop Solar EPC.' },
  { year: '2020', text: 'Named Consultants of the Year by Silicon India.' },
  { year: '2022', text: 'Recognized as a Valuable Enterprise Partner by a multinational technology company.' },
  { year: '2023', text: 'Named Top Solar Contractor in India and EPC Company of the Year (Commercial). Certified as a national rooftop solar vendor by CII, and given the BESS Excellence Award by Solar Quarter.' },
  { year: '2024', text: 'Opened our UAE office and began developing our own clean power plants.' },
  { year: '2026', text: 'Our developer portfolio reached 5 MWp.' },
  { year: '2028', text: 'Our next milestone is a 100 MWp developer portfolio.', future: true },
];
const COUNTRIES = ['India', 'United Arab Emirates', 'Oman', 'Saudi Arabia', 'United States'];
const OFFICES = [{ city: 'Hyderabad', note: 'Head office' }, { city: 'Dubai', note: 'United Arab Emirates' }, { city: 'Raleigh', note: 'North Carolina' }];
const PRINCIPLES = [
  { icon: Users, image: 'knowUsTeam' as const, title: 'One accountable team', text: 'The engineers who design your system work with the team that builds it, and with the team that runs it after handover.' },
  { icon: Ruler, image: 'knowUsEngineering' as const, title: 'Engineering first', text: 'Every design is modeled and simulated before anything is ordered.' },
  { icon: ShieldCheck, image: 'knowUsStandards' as const, title: 'Global standards', text: 'Our management systems are certified to ISO 9001, ISO 14001 and ISO 45001.' },
];

/* section heading in the site style: dark words, orange accent */
function AbHead({ id, title, accent, light = false, className = '' }: { id: string; title: string; accent: string; light?: boolean; className?: string }) {
  return <RevealHeading id={id} className={`h2 ${light ? 'text-white' : ''} ${className}`} lines={[<>{title} <span className="text-sun">{accent}</span></>]} />;
}
/* the six figures, grouped for the bento: the headline, four tiles, countries */
const fig = (label: string) => numbers.find((n) => n.label === label)!;
const STAT = {
  hero: fig('installed'),
  small: [
    { f: fig('years'), icon: CalendarDays }, { f: fig('people'), icon: Users },
    { f: fig('engineering consultancy'), icon: DraftingCompass }, { f: fig('under O&M'), icon: Wrench },
  ],
  countries: fig('countries'),
};
/* counts up once, the first time it is on screen ("500+ MW" → 0 … 500, "1.2K" → 0.0 … 1.2); still under reduced motion */
function CountUp({ v }: { v: string }) {
  const m = v.match(/^(\d+(?:\.\d+)?)(.*)$/);
  const target = m ? parseFloat(m[1]) : 0;
  const dec = m ? (m[1].split('.')[1] ?? '').length : 0;
  const rest = m ? m[2] : v;
  const ref = useRef<HTMLSpanElement>(null);
  const [n, setN] = useState(target);
  useEffect(() => {
    const el = ref.current;
    if (!el || !m || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    setN(0);
    let raf = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now(), D = 1400;
      const tick = (t: number) => {
        const k = Math.min(1, (t - t0) / D);
        setN(target * (1 - Math.pow(1 - k, 3)));
        if (k < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }, { rootMargin: '-10% 0px' });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [target]); // eslint-disable-line react-hooks/exhaustive-deps
  const sp = rest.indexOf(' ');
  const head = sp < 0 ? rest : rest.slice(0, sp);
  const unit = sp < 0 ? '' : rest.slice(sp + 1);
  return (
    <span ref={ref} aria-label={v}>
      <span aria-hidden="true">{n.toFixed(dec)}{[...head].map((c, i) => <span key={i} className={c === '+' ? 'text-sun' : undefined}>{c}</span>)}
        {unit && <span className="ml-1.5 text-[0.42em] font-semibold tracking-normal text-[#99C0F9]">{unit}</span>}</span>
    </span>
  );
}

/* scroll-linked widening: --p runs 0 → 1 as the element rises into view (1 at once under reduced motion) */
function useWiden<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { el.style.setProperty('--p', '1'); return; }
    let raf = 0;
    const upd = () => {
      raf = 0;
      const r = el.getBoundingClientRect(), vh = window.innerHeight;
      el.style.setProperty('--p', Math.min(1, Math.max(0, (vh - r.top) / (vh * 0.75))).toFixed(3));
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(upd); };
    upd();
    window.addEventListener('scroll', on, { passive: true });
    window.addEventListener('resize', on);
    return () => { window.removeEventListener('scroll', on); window.removeEventListener('resize', on); cancelAnimationFrame(raf); };
  }, []);
  return ref;
}



/* who we work for (brand panels: every photograph on the site is used once only) */
const CLIENT_TYPES: { name: string; img?: keyof typeof assets }[] = [
  { name: 'Global corporations', img: 'knowUsWho2' },
  { name: 'Manufacturers', img: 'knowUsWho3' },
  { name: 'Technology campuses' },
  { name: 'Public-sector bodies', img: 'knowUsWho4' },
];

/* vision and mission as one composition: a tall photograph beside the two statements, vision on light, mission on blue */
function VisionMission() {
  return (
    <section aria-labelledby="ab-vm" className="ab-sec bg-white">
      <div className="wrap">
        <AbHead id="ab-vm" title="Our vision" accent="and mission" />
        <div className="ab-vmx mt-[clamp(32px,4vw,56px)]">
          <Reveal className="ab-vmx-photo">
            <div className="rv-mask h-full"><img src={assets.knowUsVision.src} alt={assets.knowUsVision.alt} loading="lazy" className="h-full w-full object-cover" /></div>
            <img src="/brand-mark.webp" alt="" aria-hidden="true" className="absolute bottom-6 left-6 h-9 w-9 opacity-90" />
          </Reveal>
          <Reveal delay={120} className="ab-vmx-tile ab-vmx-tile--vision">
            <div className="flex items-start justify-between gap-6">
              <p className="ab-vmx-k">Vision</p>
              <span aria-hidden="true" className="ab-vmx-n">01</span>
            </div>
            <p className="ab-vmx-text">A world powered by <span className="text-sun">clean, reliable and affordable</span> energy.</p>
          </Reveal>
          <Reveal delay={240} className="ab-vmx-tile ab-vmx-tile--mission">
            <span aria-hidden="true" className="ab-vmx-glow" />
            <div className="relative flex items-start justify-between gap-6">
              <p className="ab-vmx-k">Mission</p>
              <span aria-hidden="true" className="ab-vmx-n">02</span>
            </div>
            <p className="ab-vmx-text relative">To help every client cut carbon emissions and reach their <span className="whitespace-nowrap text-sun">net zero goals</span>, with clean energy systems that perform for decades.</p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

export function AboutPage() {
  return (
    <>
      <PageHero crumbs={[{ label: 'Home', to: '/' }, { label: 'About Arcedo' }]} title="Engineering a cleaner" accent="energy future" image="knowUsTopBanner"
        lead="Arcedo Group helps organizations decarbonize with clean energy that is designed, built, financed and run by one accountable team. Our journey started in 2016, and today we work in five countries."
        ctas={[{ label: 'Explore our solutions', to: '/business-solutions/' }, { label: 'Contact us', to: '/contact-us/' }]}
        facts="500+ MW installed · 650+ MW engineering consultancy · 20+ MW under operations and maintenance" />

      {/* WHO WE ARE: the statement beside a layered photograph, then who we work for */}
      <section aria-labelledby="ab-who" className="ab-sec overflow-hidden bg-white">
        <div className="wrap">
          <div className="grid gap-[clamp(48px,5vw,96px)] lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-6">
              <AbHead id="ab-who" title="Who we" accent="are" />
              <Reveal delay={100}>
                <p className="ab-who-lead mt-8">Arcedo Group is a family of clean energy companies with <span className="text-sun">one shared engineering core.</span></p>
                <p className="mt-7 max-w-[54ch] text-[1.06rem] leading-[1.75] text-ink-soft">We plan, build and look after solar plants, battery storage and EV charging for businesses, institutions and public infrastructure. We also develop and own clean power plants, and recycle panels and batteries at the end of their life.</p>
              </Reveal>
            </div>
            <figure className="ab-who-fig group lg:col-span-6">
              <Reveal className="ab-who-main"><div className="rv-mask h-full overflow-hidden rounded-[28px]"><img src={assets.knowUsWho1.src} alt={assets.knowUsWho1.alt} loading="lazy" className="h-full w-full object-cover object-[90%_0%] md:object-top" /></div></Reveal>
              <Reveal delay={360} className="ab-who-badge">
                <p className="num text-[clamp(2rem,1.6rem+1vw,2.6rem)] font-bold leading-none tracking-[-0.04em] text-blue-deep">10<span className="text-sun">+</span></p>
                <p className="mt-1.5 text-[0.82rem] font-medium text-ink-soft">years · since 2016</p>
              </Reveal>
            </figure>
          </div>

          <div className="ab-who-clients mt-[clamp(64px,7vw,112px)] grid gap-[clamp(28px,4vw,72px)] lg:grid-cols-12 lg:items-center">
            <Reveal className="lg:col-span-5">
              <p className="text-[0.78rem] font-semibold uppercase tracking-[0.18em] text-[var(--sun-text)]">Our clients include</p>
              <p className="ab-who-quote mt-5">They come to us for one reason: <span className="text-sun">a single partner</span> who takes responsibility from the first site survey to decades of operation.</p>
            </Reveal>
            <ul aria-label="Our clients include" className="grid grid-cols-2 gap-3 lg:col-span-7">
              {CLIENT_TYPES.map((c, i) => (
                <Reveal as="li" key={c.name} delay={i * 80} className="ab-who-client">
                  {c.img ? <img src={assets[c.img].src} alt="" loading="lazy" className="ab-who-client-img" /> : <span aria-hidden="true" className="brand-fill ab-who-client-img" />}
                  <span aria-hidden="true" className="ab-who-client-shade" />
                  <span aria-hidden="true" className="num relative text-[0.8rem] font-semibold text-white/80">{String(i + 1).padStart(2, '0')}</span>
                  <span className="relative mt-auto block text-[clamp(1.05rem,.9rem+.5vw,1.4rem)] font-semibold leading-tight tracking-[-0.01em] text-white">{c.name}</span>
                </Reveal>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* OUR GROUP: seven logo cards */}
      <section aria-labelledby="ab-group" className="ab-sec bg-[#F3F8FE]">
        <div className="wrap">
          <div className="grid items-end gap-6 lg:grid-cols-[minmax(0,1fr)_auto]">
            <div>
              <AbHead id="ab-group" title="Our" accent="group" />
              <Reveal delay={120}><p className="lead mt-5 max-w-[60ch] text-ink-soft">Arcedo Group is the parent of seven companies. Each focuses on one part of the energy transition, and all of them share one engineering core.</p></Reveal>
            </div>
            <Reveal><Link to="/business-solutions/" className="group inline-flex items-center gap-3 rounded-full bg-blue-deep py-2 pl-6 pr-2 text-[0.92rem] font-semibold text-white transition-colors duration-300 hover:bg-blue">See all our businesses<span className="grid h-9 w-9 place-items-center rounded-full bg-sun transition-transform duration-500 group-hover:translate-x-1"><Arrow /></span></Link></Reveal>
          </div>
          <ul className="mt-[clamp(32px,4vw,52px)] grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {GROUP.map((c, i) => (
              <Reveal as="li" key={c.title} delay={(i % 3) * 90} className="ab-co group">
                <div className="ab-co-logo"><img src={c.logo} alt="" loading="lazy" className="object-contain" style={logoSize(c.id)} /></div>
                <div className="flex flex-1 flex-col p-[clamp(22px,2vw,28px)]">
                  <div className="flex items-baseline justify-between gap-3">
                    <h3 className="h3">{c.title}</h3>
                    <span aria-hidden="true" className="num text-[0.8rem] font-semibold text-blue/45">{String(i + 1).padStart(2, '0')}</span>
                  </div>
                  <p className="mt-2.5 text-[0.97rem] leading-relaxed text-ink-soft">{c.text}</p>
                  <Link to={c.to} className="mt-auto inline-flex items-center gap-2 pt-6 text-[0.92rem] font-semibold text-blue-deep after:absolute after:inset-0 after:rounded-[24px] after:content-['']">
                    <span className="link-u">{c.id === 'as-mena' ? 'Contact A S MENA' : `See ${c.title}`}</span><span aria-hidden="true" className="text-sun transition-transform duration-300 group-hover:translate-x-1">→</span>
                  </Link>
                </div>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      {/* VISION AND MISSION: two statements joined by a sunrise that widens to the screen edges */}
      <VisionMission />

      {/* ARCEDO IN NUMBERS */}
      <section aria-labelledby="ab-num" className="ab-sec relative overflow-hidden bg-[linear-gradient(120deg,#0262A6_0%,#0B79BF_60%,#1D75B9_100%)] text-white">
        <span aria-hidden="true" className="absolute -left-40 bottom-[-50%] h-[620px] w-[620px] rounded-full bg-[radial-gradient(closest-side,rgba(254,151,50,.22),rgba(254,151,50,0))]" />
        <div className="wrap relative">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <AbHead id="ab-num" title="Arcedo in" accent="numbers" light />
          </div>
          <dl className="ab-bento mt-[clamp(32px,4vw,52px)]">
            {/* the headline figure, over a photograph of the work */}
            <Reveal className="ab-stat ab-stat--hero">
              <span aria-hidden="true" className="brand-fill absolute inset-0 -z-20" />
              <span aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(200deg,rgba(2,98,166,.25)_0%,rgba(2,98,166,.75)_55%,rgba(2,98,166,.95)_100%)]" />
              <span className="ab-stat-icon"><Sun aria-hidden="true" size={22} /></span>
              <div className="mt-auto flex flex-col-reverse">
                <dt className="mt-3 text-[1.05rem] font-medium text-white/90">{STAT.hero.label}</dt>
                <dd className="num text-[clamp(4rem,2.6rem+4vw,7rem)] font-bold leading-[.9] tracking-[-0.045em]"><CountUp v={STAT.hero.value} /></dd>
              </div>
            </Reveal>
            {STAT.small.map(({ f, icon: Icon }, i) => (
              <Reveal key={f.label} delay={(i + 1) * 80} className="ab-stat">
                <span className="ab-stat-icon"><Icon aria-hidden="true" size={20} /></span>
                <div className="mt-auto flex flex-col-reverse pt-6">
                  <dt className="mt-2 text-[0.94rem] leading-snug text-white/80">{f.label}</dt>
                  <dd className="num whitespace-nowrap text-[clamp(2.3rem,1.7rem+1.5vw,3.2rem)] font-bold leading-none tracking-[-0.035em]"><CountUp v={f.value} /></dd>
                </div>
              </Reveal>
            ))}
            {/* countries, named */}
            <Reveal delay={400} className="ab-stat ab-stat--wide">
              <div className="flex items-center gap-5">
                <span className="ab-stat-icon"><Globe aria-hidden="true" size={20} /></span>
                <div className="flex flex-col-reverse">
                  <dt className="mt-1 text-[0.94rem] text-white/80">{STAT.countries.label}</dt>
                  <dd className="num text-[clamp(2.3rem,1.7rem+1.5vw,3.2rem)] font-bold leading-none tracking-[-0.035em]"><CountUp v={STAT.countries.value} /></dd>
                </div>
              </div>
              <ul aria-label="Countries" className="flex flex-wrap gap-2 lg:justify-end">
                {COUNTRIES.map((c) => <li key={c} className="rounded-full bg-white/10 px-4 py-2 text-[0.88rem] font-medium ring-1 ring-white/20">{c}</li>)}
              </ul>
            </Reveal>
          </dl>
        </div>
      </section>

      {/* OUR JOURNEY: sticky heading, vertical timeline */}
      <section aria-labelledby="ab-jr" className="ab-sec bg-white">
        <div className="wrap grid gap-[clamp(32px,5vw,96px)] lg:grid-cols-12">
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-32">
              <AbHead id="ab-jr" title="Our" accent="journey" />
              <Reveal delay={120}><p className="lead mt-5 max-w-[36ch] text-ink-soft">From one engineering team in Hyderabad to a clean energy group working across five countries.</p></Reveal>
            </div>
          </div>
          <ol className="ab-ch lg:col-span-8">
            {JOURNEY_ROWS.map((m, i) => (
              <Reveal as="li" key={m.year} delay={(i % 4) * 70} className={`ab-ch-row group ${m.future ? 'is-next' : ''}`}>
                {i < JOURNEY_ROWS.length - 1 && <span aria-hidden="true" className={`ab-ch-neck ${JOURNEY_ROWS[i + 1].future ? 'is-next' : ''}`}><span /></span>}
                <p className="ab-ch-node"><span className="num">{m.year}</span></p>
                <span aria-hidden="true" className="ab-ch-lead" />
                <div className="ab-ch-text">
                  <div>
                    {m.future && <p className="mb-1 text-[0.76rem] font-semibold uppercase tracking-[0.16em] text-[var(--sun-text)]">Next milestone</p>}
                    <p className="text-[clamp(1rem,0.95rem+0.25vw,1.12rem)] leading-relaxed text-blue-deep">{m.text}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* WHERE WE WORK: one photo panel */}
      <section aria-labelledby="ab-where" className="ab-sec bg-[#F3F8FE]">
        <div className="wrap">
          <Reveal className="relative isolate overflow-hidden rounded-[32px] text-white">
            <img src={assets.knowUsWhere.src} alt="" aria-hidden="true" loading="lazy" className="absolute inset-0 -z-20 h-full w-full object-cover" />
            <span aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(100deg,rgba(2,98,166,.96)_0%,rgba(2,98,166,.88)_45%,rgba(11,121,191,.45)_100%)] max-lg:bg-[rgba(2,98,166,.9)]" />
            <div className="grid gap-10 p-[clamp(28px,4.4vw,72px)] lg:grid-cols-12">
              <div className="lg:col-span-7">
                <AbHead id="ab-where" title="Where we" accent="work" light />
                <p className="mt-6 max-w-[56ch] text-[1.05rem] leading-relaxed text-white/85">We have delivered projects and served clients in five countries: India, the United Arab Emirates, Oman, Saudi Arabia and the United States. Our 300+ people are led from our head office in Hyderabad, with teams in Dubai and in Raleigh, North Carolina.</p>
                <ul aria-label="Countries" className="mt-7 flex flex-wrap gap-2">
                  {COUNTRIES.map((c) => <li key={c} className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-[0.88rem] font-medium ring-1 ring-white/25 backdrop-blur-sm"><MapPin aria-hidden="true" size={14} className="text-sun" />{c}</li>)}
                </ul>
                <Link to="/contact-us/" className="group mt-8 inline-flex items-center gap-3 rounded-full bg-sun py-2 pl-6 pr-2 text-[0.92rem] font-semibold text-blue-deep transition-colors duration-300 hover:bg-white">See our offices<span className="grid h-9 w-9 place-items-center rounded-full bg-blue-deep text-white transition-transform duration-500 group-hover:translate-x-1"><Arrow /></span></Link>
              </div>
              <div className="flex flex-col justify-end gap-3 lg:col-span-5">
                <dl className="grid grid-cols-2 gap-3">
                  <div className="rounded-[20px] bg-white/10 p-5 ring-1 ring-white/20 backdrop-blur-md"><dd className="num text-[2.4rem] font-bold leading-none">300+</dd><dt className="mt-2 text-[0.88rem] text-white/80">people</dt></div>
                  <div className="rounded-[20px] bg-white/10 p-5 ring-1 ring-white/20 backdrop-blur-md"><dd className="num text-[2.4rem] font-bold leading-none">3</dd><dt className="mt-2 text-[0.88rem] text-white/80">offices</dt></div>
                </dl>
                <ul className="grid gap-2">
                  {OFFICES.map((o) => (
                    <li key={o.city} className="flex items-center justify-between gap-4 rounded-[16px] bg-white px-5 py-3.5 text-blue-deep">
                      <span className="flex items-center gap-3 font-semibold"><Building2 aria-hidden="true" size={17} className="text-sun" />{o.city}</span>
                      <span className="text-[0.84rem] text-ink-soft">{o.note}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* HOW WE WORK: three principles */}
      <section aria-labelledby="ab-how" className="ab-sec bg-white">
        <div className="wrap">
          <AbHead id="ab-how" title="How we" accent="work" />
          <ol className="mt-[clamp(32px,4vw,52px)] grid gap-4 md:grid-cols-3">
            {PRINCIPLES.map(({ icon: Icon, image, title, text }, i) => (
              <Reveal as="li" key={title} delay={i * 100} className="ab-pr group">
                <figure className="ab-pr-img">
                  <img src={assets[image].src} alt={assets[image].alt} loading="lazy" className="h-full w-full object-cover" />
                  <span aria-hidden="true" className="num absolute right-4 top-4 rounded-full bg-white/90 px-3 py-1 text-[0.8rem] font-bold text-blue-deep backdrop-blur-sm">{String(i + 1).padStart(2, '0')}</span>
                </figure>
                <div className="relative px-[clamp(22px,2.2vw,30px)] pb-[clamp(24px,2.4vw,32px)]">
                  <span className="ab-pr-icon"><Icon aria-hidden="true" size={24} /></span>
                  <h3 className="h3 mt-5">{title}</h3>
                  <p className="mt-3 text-[0.98rem] leading-relaxed text-ink-soft">{text}</p>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>
      <InquirySection />
    </>
  );
}

/* ---------------------------------------------------------------- /know-us/leadership/ */
const founders = [
  { initials: 'SV', photo: '/founders/sandeep-vangapalli.webp', light: true, name: 'Sandeep Vangapalli', role: 'Founder and CEO', cred: 'B.Tech and M.Tech, BITS Pilani · 15+ years in solar and clean energy', leads: 'Leads group strategy, growth, partnerships and investor relations', bio: 'Sandeep sets the direction for the group and its seven companies. He keeps conversations with clients, partners and investors direct and regular, so everyone knows where the business and their projects stand.' },
  { initials: 'NR', photo: '/founders/navaneeth-rao-gannamaneni.webp', name: 'Navaneeth Rao Gannamaneni', role: 'Co-founder and COO', cred: 'B.Tech and MBA · 15+ years in solar and clean energy', leads: 'Leads project delivery, site operations, operations and maintenance, health and safety', bio: 'Navaneeth runs how our projects are delivered, from site mobilization to handover and long-term operations. He focuses on spotting risks early, so plants are built safely, on schedule and to specification as the group grows internationally.' },
  { initials: 'VK', photo: '', name: 'Vijay Kumar Gangaraju', role: 'Co-founder and CTO', cred: 'B.Tech and M.Tech · 15+ years in solar and clean energy', leads: 'Leads engineering, design and research and development', bio: 'Vijay leads the engineering behind every system we deliver, from energy modeling and design to newer formats such as floating solar, battery storage and microgrids. He works directly with design teams on complex sites.' },
  { initials: 'NR', photo: '/founders/nithilesh-reddy.webp', name: 'Nithilesh Reddy A', role: 'Co-founder and CMO', cred: 'B.Tech and MBA · 15+ years in solar and clean energy', leads: 'Leads brand, marketing and market strategy', bio: "Nithilesh tracks how energy buyers' needs are changing across markets. He shapes how the group and its companies present their work, from digital campaigns to industry and community engagement." },
];

/*
 * Leadership, as an editorial page: the four founders as profile rows (a portrait frame, which shows a monogram until
 * photographs arrive, beside role, background, remit and a short bio), how they lead as four numbered principles on
 * hairlines, and the team behind them on a photograph that widens to the screen edges as it scrolls in.
 * Copy unchanged from "Arcedo Group.html".
 */
const LEAD_WAYS = [
  { title: 'Close to the work', text: 'Our founders still review designs, visit sites and meet clients, because long-lasting clean energy depends on getting the engineering right.' },
  { title: 'Safety and quality first', text: 'We run the business to ISO 9001, ISO 14001 and ISO 45001, and every site works to a written safety plan.' },
  { title: 'Clear and direct', text: 'Clients, partners and investors get regular updates and one accountable point of contact.' },
  { title: 'Built for the long term', text: 'We design for the full life of a plant, and we stay with many of our clients through operations and maintenance.' },
];

/* section heading on the inner pages: dark words, orange accent */
function KHead({ id, title, accent, light = false, className = '' }: { id: string; title: string; accent: string; light?: boolean; className?: string }) {
  return <RevealHeading id={id} className={`h2 ${light ? 'text-white' : ''} ${className}`} lines={[<>{title} <span className="text-sun">{accent}</span></>]} />;
}

export function LeadershipPage() {
  const band = useWiden<HTMLDivElement>();
  return (
    <>
      <PageHero crumbs={[{ label: 'Home', to: '/' }, { label: 'About Arcedo', to: '/know-us/' }, { label: 'Leadership' }]} title="Engineers leading the" accent="energy transition" image="leadershipTopBanner"
        lead="Arcedo Group is led by the four engineers who started it. Each brings around 15 years in solar and clean energy, and together they have grown the group to 300+ people in five countries."
        ctas={[{ label: 'Talk to our team', to: '/contact-us/' }, { label: 'See careers', to: '/know-us/careers/' }]} />

      {/* FOUNDERS: a board of four, one fold on desktop; each card's lines sit on shared rows (subgrid) */}
      <section aria-labelledby="ld-f" className="ab-sec bg-white">
        <div className="wrap">
          <KHead id="ld-f" title="Our" accent="founders" />
          <ul className="fd-board">
            {founders.map((f, i) => (
              <Reveal as="li" key={f.name} delay={i * 90} className="fd-card">
                <div className="fd-inner">
                  <div className={`fd-ph${f.photo ? '' : ' fd-ph--mono'}${'light' in f && f.light ? ' fd-ph--light' : ''}`}>
                    {f.photo
                      ? <img src={f.photo} alt={`Portrait of ${f.name}`} width={480} height={600} loading="lazy" decoding="async" />
                      : <span aria-hidden="true">{f.initials}</span>}
                  </div>
                  <div className="fd-id">
                    <h3 className="fd-name">{f.name}</h3>
                    <p className="fd-role">{f.role}</p>
                  </div>
                  <p className="fd-cred">{f.cred}</p>
                  <p className="fd-remit">{f.leads}</p>
                  <p className="fd-bio">{f.bio}</p>
                </div>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      {/* HOW WE LEAD: four principles on hairlines */}
      <section aria-labelledby="ld-how" className="ab-sec bg-[#F3F8FE]">
        <div className="wrap grid gap-[clamp(32px,5vw,96px)] lg:grid-cols-12">
          <div className="lg:col-span-4"><div className="lg:sticky lg:top-32"><KHead id="ld-how" title="How we" accent="lead" /></div></div>
          <ol className="grid gap-x-[clamp(28px,4vw,64px)] sm:grid-cols-2 lg:col-span-8">
            {LEAD_WAYS.map((w, i) => (
              <Reveal as="li" key={w.title} delay={(i % 2) * 110} className="ld-way group">
                <span aria-hidden="true" className="num ld-way-n">{String(i + 1).padStart(2, '0')}</span>
                <h3 className="h3 mt-5 text-blue-deep">{w.title}</h3>
                <p className="mt-3 text-[0.98rem] leading-relaxed text-ink-soft">{w.text}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* THE TEAM BEHIND THEM: a photograph that widens as it scrolls in */}
      <section aria-labelledby="ld-team" className="relative bg-[#F3F8FE] pb-[clamp(64px,7vw,112px)]">
        <div ref={band} className="xp relative isolate flex min-h-[clamp(460px,62vh,640px)] items-end overflow-hidden text-white">
          <span aria-hidden="true" className="brand-fill absolute inset-0 -z-20" />
          <span aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(2,98,166,.94)_0%,rgba(2,98,166,.72)_45%,rgba(2,98,166,.15)_100%)] max-md:bg-[linear-gradient(0deg,rgba(2,98,166,.95)_30%,rgba(2,98,166,.35))]" />
          <div className="wrap grid gap-8 py-[clamp(40px,6vw,88px)] lg:grid-cols-12">
            <div className="lg:col-span-6">
              <KHead id="ld-team" title="The team" accent="behind them" light />
              <p className="mt-6 max-w-[48ch] text-[clamp(1.02rem,0.95rem+0.3vw,1.18rem)] leading-relaxed text-white/90">Our 300+ people include engineers, project managers, site technicians and business specialists across India, the UAE, Oman, Saudi Arabia and the USA.</p>
              <Link to="/know-us/careers/" className="group mt-8 inline-flex items-center gap-3 rounded-full bg-sun py-2 pl-6 pr-2 text-[0.92rem] font-semibold text-blue-deep transition-colors duration-300 hover:bg-white">See careers<span className="grid h-9 w-9 place-items-center rounded-full bg-blue-deep text-white transition-transform duration-500 group-hover:translate-x-1"><Arrow /></span></Link>
            </div>
            <p aria-hidden="true" className="num self-end text-right text-[clamp(5rem,3rem+7vw,11rem)] font-bold leading-[.8] tracking-[-0.05em] text-white/90 max-lg:hidden lg:col-span-6">300<span className="text-sun">+</span></p>
          </div>
        </div>
      </section>
      <InquirySection />
    </>
  );
}

/* ---------------------------------------------------------------- /know-us/sustainability/ */
/*
 * Sustainability and ESG, as an editorial page:
 *  why it matters (a statement) · our impact (a photograph that widens to the screen edges as it scrolls in, three
 *  figures counting up) · E / S / G (three columns under large outlined letters) · closing the loop (a round photograph
 *  inside a loop that draws itself, with the recovered materials on it) · safety (photograph to the screen edge, the
 *  three steps of the safety plan) · documents for procurement (a panel listing what we can share).
 * Copy unchanged from "Arcedo Group.html"; the short labels (materials, safety steps, documents) are taken from it.
 */
const IMPACT = [{ value: '500+', label: 'MW installed' }, { value: '1.2K', label: 'GWh clean energy generated' }, { value: '810K+', label: 'tonnes of CO₂ emissions avoided (estimated)' }];
const ESG = [
  { k: 'E', title: 'Environment', text: 'Our environmental management system is certified to ISO 14001:2015, and we plan for end of life through recycling by our group company EcoLoop.', std: 'ISO 14001:2015' },
  { k: 'S', title: 'Social', text: 'Occupational health and safety is certified to ISO 45001:2018, and our approach to social responsibility is assessed against ISO 26000:2010.', std: 'ISO 45001:2018 · ISO 26000:2010' },
  { k: 'G', title: 'Governance', text: 'Our quality management system is certified to ISO 9001:2015, and our founders oversee safety, quality and compliance directly.', std: 'ISO 9001:2015' },
];
const MATERIALS = ['Silicon', 'Copper', 'Silver', 'Battery metals'];
const SAFETY = ['A written safety plan for every site', 'An induction for every worker', 'Daily checks by the site supervisor'];
const DOCS = [
  { name: 'ISO 9001 certificate', what: 'Quality management' },
  { name: 'ISO 14001 certificate', what: 'Environmental management' },
  { name: 'ISO 45001 certificate', what: 'Occupational health and safety' },
  { name: 'ISO 26000 statement', what: 'Social responsibility' },
];
const DOC_MAIL = 'mailto:info@arcedo.net?subject=ESG%20documents%20request';

export function SustainabilityPage() {
  const band = useWiden<HTMLDivElement>();
  return (
    <>
      <PageHero crumbs={[{ label: 'Home', to: '/' }, { label: 'About Arcedo', to: '/know-us/' }, { label: 'Sustainability and ESG' }]} title="Sustainability and" accent="ESG at Arcedo" image="sustainabilityTopBanner"
        lead="Clean energy is what we deliver. This page shows how we run our own business: the environmental, social and governance (ESG) standards we work to, so clients, partners and investors can check them."
        ctas={[{ label: 'Request our ESG documents', to: '#documents' }, { label: 'Explore our solutions', to: '/business-solutions/' }]} />

      {/* WHY THIS PAGE MATTERS: one statement */}
      <section aria-labelledby="su-why" className="ab-sec bg-white">
        <div className="wrap grid gap-[clamp(24px,4vw,80px)] lg:grid-cols-12">
          <div className="lg:col-span-4"><KHead id="su-why" title="Why this page" accent="matters" /></div>
          <Reveal delay={120} className="lg:col-span-8">
            <p className="text-[clamp(1.35rem,1.05rem+1vw,2.05rem)] font-medium leading-[1.38] tracking-[-0.015em] text-blue-deep">
              Global organizations now assess the sustainability of their suppliers, <span className="text-[var(--sun-text)]">not only of the products they buy.</span>
            </p>
            <p className="mt-7 max-w-[62ch] text-[1.04rem] leading-[1.75] text-ink-soft">Before awarding a contract, procurement and ESG teams ask for evidence of environmental management, worker safety and responsible business conduct. We bring that evidence together here, in one place.</p>
          </Reveal>
        </div>
      </section>

      {/* OUR IMPACT: the photograph widens to the screen edges; figures count up */}
      <section aria-labelledby="su-impact" className="bg-white">
        <div ref={band} className="xp relative isolate overflow-hidden text-white">
          <span aria-hidden="true" className="brand-fill absolute inset-0 -z-20" />
          <span aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(2,98,166,.9)_0%,rgba(2,98,166,.62)_45%,rgba(2,98,166,.92)_100%)]" />
          <div className="wrap py-[clamp(64px,8vw,128px)]">
            <div className="grid items-end gap-6 lg:grid-cols-12">
              <KHead id="su-impact" title="Our impact" accent="so far" light className="lg:col-span-5" />
              <Reveal delay={120} className="lg:col-span-7"><p className="max-w-[60ch] text-[clamp(1rem,0.95rem+0.25vw,1.12rem)] leading-relaxed text-white/90 lg:ml-auto">Every plant we build replaces power that would otherwise come from fossil fuels. This helps our clients cut Scope 2 emissions (the emissions from the electricity they buy) and report progress toward net zero.</p></Reveal>
            </div>
            <dl className="mt-[clamp(48px,7vw,112px)] grid gap-y-10 border-t border-white/25 pt-[clamp(28px,3vw,44px)] md:grid-cols-3">
              {IMPACT.map((f, i) => (
                <Reveal key={f.label} delay={i * 110} className={`flex flex-col-reverse md:px-[clamp(16px,2.4vw,40px)] ${i ? 'md:border-l md:border-white/25' : 'md:!pl-0'}`}>
                  <dt className="mt-3 max-w-[22ch] text-[1rem] leading-snug text-white/85">{f.label}</dt>
                  <dd className="num text-[clamp(3.2rem,2.2rem+3vw,5.6rem)] font-bold leading-[.9] tracking-[-0.045em]"><CountUp v={f.value} /></dd>
                </Reveal>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {/* E / S / G */}
      <section aria-labelledby="su-esg" className="ab-sec bg-white">
        <div className="wrap">
          <KHead id="su-esg" title="Our ESG" accent="commitments" />
          <ol className="mt-[clamp(36px,4.4vw,64px)] grid md:grid-cols-3">
            {ESG.map((e, i) => (
              <Reveal as="li" key={e.k} delay={i * 110} className="su-esg group">
                <span aria-hidden="true" className="su-esg-k">{e.k}</span>
                <h3 className="h3 mt-2 text-blue-deep">{e.title}</h3>
                <p className="mt-3 text-[0.99rem] leading-[1.7] text-ink-soft">{e.text}</p>
                <p className="num mt-6 inline-flex rounded-full bg-[#F3F8FE] px-3.5 py-1.5 text-[0.8rem] font-semibold text-blue-deep ring-1 ring-[rgba(153,192,249,.6)]">{e.std}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* CLOSING THE LOOP */}
      <section aria-labelledby="su-loop" className="ab-sec overflow-hidden bg-[#F3F8FE]">
        <div className="wrap grid items-center gap-[clamp(48px,6vw,104px)] lg:grid-cols-12">
          <div className="lg:col-span-5">
            <KHead id="su-loop" title="Closing" accent="the loop" />
            <Reveal delay={120}>
              <p className="mt-6 text-[clamp(1.1rem,1rem+0.4vw,1.32rem)] font-medium leading-[1.5] text-blue-deep">Our responsibility doesn't end at installation.</p>
              <p className="mt-4 max-w-[52ch] text-[1.02rem] leading-[1.75] text-ink-soft">EcoLoop, part of our group, recovers silicon, copper, silver and battery metals from end-of-life panels and batteries, so they return to industry instead of landfill.</p>
              <Link to="/business-solutions/recycling/" className="group mt-8 inline-flex items-center gap-3 rounded-full bg-blue-deep py-2 pl-6 pr-2 text-[0.92rem] font-semibold text-white transition-colors duration-300 hover:bg-blue">See recycling<span className="grid h-9 w-9 place-items-center rounded-full bg-sun transition-transform duration-500 group-hover:translate-x-1"><Arrow /></span></Link>
            </Reveal>
          </div>
          <div className="lg:col-span-7">
            <LoopFigure />
          </div>
        </div>
      </section>

      {/* SAFETY: photograph to the screen edge */}
      <section aria-labelledby="su-safe" className="su-safe bg-white">
        <figure className="su-safe-photo relative">
          <span aria-hidden="true" className="brand-fill block h-full w-full" />
          <span aria-hidden="true" className="absolute inset-0 grid place-items-center"><img src="/brand-mark.webp" alt="" className="w-[30%] max-w-[160px] opacity-90" /></span>
        </figure>
        <div className="su-safe-text">
          <KHead id="su-safe" title="Safety on" accent="every site" />
          <Reveal delay={120}><p className="mt-6 max-w-[48ch] text-[1.04rem] leading-[1.75] text-ink-soft">Every site runs to a written safety plan, with an induction for every worker and daily checks by the site supervisor.</p></Reveal>
          <ol className="mt-9">
            {SAFETY.map((t, i) => (
              <Reveal as="li" key={t} delay={180 + i * 100} className="su-step group">
                <span aria-hidden="true" className="num su-step-n">{String(i + 1).padStart(2, '0')}</span>
                <span className="text-[clamp(1.02rem,0.95rem+0.3vw,1.18rem)] font-semibold text-blue-deep">{t}</span>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* FOR PROCUREMENT AND ESG TEAMS */}
      <section id="documents" aria-labelledby="su-docs" className="scroll-mt-24 bg-white pb-[clamp(64px,7vw,112px)] pt-[clamp(48px,5vw,80px)]">
        <div className="wrap">
          <Reveal className="relative isolate overflow-hidden rounded-[32px] bg-[linear-gradient(125deg,#0262A6_0%,#0B79BF_70%,#1D75B9_100%)] p-[clamp(28px,4.4vw,72px)] text-white">
            <span aria-hidden="true" className="absolute -right-32 -top-40 -z-10 h-[520px] w-[520px] rounded-full bg-[radial-gradient(closest-side,rgba(254,151,50,.28),rgba(254,151,50,0))]" />
            <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-5">
                <KHead id="su-docs" title="For procurement" accent="and ESG teams" light />
                <p className="mt-6 max-w-[44ch] text-[1.04rem] leading-relaxed text-white/90">Assessing us as a supplier? We can share our certificates and policies for your supplier assessment or ESG questionnaire.</p>
                <a href={DOC_MAIL} className="group mt-8 inline-flex items-center gap-3 rounded-full bg-sun py-2 pl-6 pr-2 text-[0.92rem] font-semibold text-blue-deep transition-colors duration-300 hover:bg-white">Request documents<span className="grid h-9 w-9 place-items-center rounded-full bg-blue-deep text-white transition-transform duration-500 group-hover:translate-x-1"><Arrow /></span></a>
              </div>
              <ul aria-label="Documents we can share" className="grid gap-2.5 lg:col-span-7">
                {DOCS.map((d, i) => (
                  <Reveal as="li" key={d.name} delay={i * 80}>
                    <a href={DOC_MAIL} className="su-doc group">
                      <span aria-hidden="true" className="su-doc-ic"><FileText size={19} /></span>
                      <span className="min-w-0 flex-1"><span className="block font-semibold text-blue-deep">{d.name}</span><span className="block text-[0.86rem] text-ink-soft">{d.what}</span></span>
                      <span aria-hidden="true" className="su-doc-go"><Arrow /></span>
                    </a>
                  </Reveal>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>
      </section>
      <InquirySection />
    </>
  );
}

/* the loop: a round photograph inside a ring that draws itself once in view, the recovered materials on the ring */
function LoopFigure() {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setIn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setIn(true); io.disconnect(); } }, { rootMargin: '-15% 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={`su-loop ${inView ? 'is-in' : ''}`}>
      <svg viewBox="0 0 100 100" aria-hidden="true" className="su-loop-ring">
        <circle cx="50" cy="50" r="47" pathLength={1} />
        <path d="M 49 1.4 l 2.6 1.6 l -2.6 1.6" className="su-loop-arrow" />
        <path d="M 51 95.4 l -2.6 1.6 l 2.6 1.6" className="su-loop-arrow" />
      </svg>
      <figure className="su-loop-photo">
        <img src={assets.sustainabilityLoop.src} alt={assets.sustainabilityLoop.alt} loading="lazy" className="h-full w-full object-cover" />
      </figure>
      <ul aria-label="Materials recovered">
        {MATERIALS.map((m, i) => <li key={m} className={`su-mat su-mat--${i}`} style={{ '--i': i } as CSSProperties}><span aria-hidden="true" className="h-2 w-2 rounded-full bg-sun" />{m}</li>)}
      </ul>
    </div>
  );
}

/* ---------------------------------------------------------------- /know-us/careers/ */
/* Career opportunities: each role has an Apply link (an email with the role in the subject). A job-description
   pop-up can be added per role once Arcedo sends the descriptions. */
const ROLES: string[][] = [
  ['Solar design engineer', 'Design and engineering', 'Hyderabad', ''],
  ['Site engineer', 'Projects and construction', 'Project sites, India', ''],
  ['O&M engineer', 'Operations and maintenance', 'Plant sites', ''],
  ['Business development manager', 'Business development', 'Hyderabad or Dubai', ''],
];
function ApplyLink({ role }: { role: string }) {
  return (
    <a href={`mailto:info@arcedo.net?subject=${encodeURIComponent(`Careers: ${role}`)}`} aria-label={`Apply for ${role}`}
      className="group inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-sun py-1.5 pl-4 pr-1.5 text-[0.85rem] font-semibold text-blue-deep transition-colors duration-300 hover:bg-blue-deep hover:text-white">
      Apply<span className="grid h-7 w-7 place-items-center rounded-full bg-blue-deep text-white transition-transform duration-500 group-hover:translate-x-0.5"><Arrow /></span>
    </a>
  );
}
export function CareersPage() {
  return (
    <>
      <PageHero crumbs={[{ label: 'Home', to: '/' }, { label: 'About Arcedo', to: '/know-us/' }, { label: 'Careers' }]} title="Build a career in" accent="clean energy" image="floatingWalkway"
        lead="Join 300+ people who design, build and run clean energy systems that help organizations cut carbon emissions, across five countries."
        ctas={[{ label: 'See open roles', to: '#open-roles' }, { label: 'Send your CV', to: 'mailto:info@arcedo.net?subject=Careers' }]} />

      <Section title="Why join" accent="Arcedo">
        <Cards items={[
          { title: 'Work that cuts carbon', text: 'Every project you work on replaces fossil power with clean energy for a real client.' },
          { title: 'Hands-on from day one', text: 'Rooftop and ground-mounted solar, floating plants, solar car parks, battery storage and EV charging.' },
          { title: 'Learn from experienced engineers', text: 'Our founders and senior engineers each bring around 15 years in clean energy, and they still review designs and visit sites.' },
          { title: 'Room to grow', text: 'Seven companies and five countries give you options to move across technologies, roles and markets.' },
          { title: 'Safety first', text: 'Every site runs to a written safety plan under ISO 45001, with an induction before anyone starts work.' },
        ]} />
      </Section>

      {/* the draft shows these figures without a heading */}
      <section aria-label="Arcedo in figures" className="bg-[#0262a6] py-[clamp(48px,6vw,88px)] text-white"><div className="wrap">
        <Figures items={[{ value: '300+', label: 'people' }, { value: '5', label: 'countries' }, { value: '7', label: 'companies' }, { value: '500+', label: 'MW installed' }]} />
      </div></section>

      <Section title="Teams we" accent="hire for" tone="white">
        <Cards items={[
          { title: 'Design and engineering', text: 'Energy modeling, system design, and structural and electrical drawings.' },
          { title: 'Projects and construction', text: 'Project managers, site engineers and supervisors who deliver plants safely and on schedule.' },
          { title: 'Operations and maintenance', text: 'Engineers and technicians who monitor, maintain and improve operating plants.' },
          { title: 'Business development', text: 'Specialists who help organizations choose the right clean energy solution.' },
          { title: 'Corporate functions', text: 'Finance, people, procurement and administration teams that keep the group running.' },
        ]} />
      </Section>

      <Section title="Where we" accent="work">
        <Table caption="Where we work" head={['Location', 'Base', 'Teams']} rows={[
          ['India', 'Head office in Hyderabad, plus project sites nationwide', 'All teams'],
          ['UAE', 'Dubai office, plus projects in Oman and Saudi Arabia', 'Business development and projects'],
          ['USA', 'Raleigh, North Carolina', ''],
        ]} />
      </Section>

      <Section id="open-roles" title="Career" accent="opportunities" tone="white">
        <Table caption="Career opportunities" head={['Role', 'Team', 'Location', 'Experience', 'Apply']} rows={ROLES.map((r) => [...r, <ApplyLink key="apply" role={r[0]} />])} />
        <div className="mt-8"><Callout>No role that fits right now? Send your CV to <a href="mailto:info@arcedo.net?subject=Careers" className="font-semibold underline">info@arcedo.net</a> with "Careers" in the subject line, and we'll contact you when a suitable role opens.</Callout></div>
      </Section>

      <Section title="Early" accent="careers">
        <p className="max-w-[62ch] text-[1.05rem] leading-relaxed text-ink-soft">We welcome engineering graduates and interns, who join live projects with a mentor from day one.</p>
      </Section>

      <Section title="How we" accent="hire">
        <Steps items={[
          { title: 'Apply', text: 'Send your CV for an open role, or a general application.' },
          { title: 'Introductory call', text: 'A short conversation with our people team about the role and your experience.' },
          { title: 'Technical interview', text: 'Meet the team you would join and talk through real project scenarios.' },
          { title: 'Final conversation and offer', text: 'Meet a senior leader, then receive your offer.' },
        ]} />
        <p className="mt-8 font-semibold text-ink">We aim to reply to every application.</p>
      </Section>

      <Section title="Life at" accent="Arcedo" tone="white">
        <Split image="careersLife">
          <p>Work here combines time in the office with time on site, alongside people who care about getting clean energy right.</p>
        </Split>
      </Section>
      <InquirySection />
    </>
  );
}

