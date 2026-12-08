import { useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { Calculator, Landmark } from 'lucide-react';
import { Reveal } from '../components/ui';
import { assets, type AssetKey } from '../data/assets';
import { companies } from '../data/companies';
import { Link } from '../router';
import { InquirySection } from './kit';
import {
  BzBand, BzCta, BzEnquire, BzExplorer, BzFaq, BzHead, BzHero, BzIndex, BzLedger, BzLink, BzNav, MENU, BzPhoto, BzAside, BzRail, BzRelated, BzSection, BzSpecs,
} from './biz';

/* Copy: "Arcedo Group.html" (global draft, Stage 9), Business Solutions pages. Client notes ([CLIENT], [TBC]) are not shown,
   and sentences the draft marks as unconfirmed claims are left out until the client confirms them.
   Layout: pages/biz.tsx (Business Solutions design system). */

const co = (id: string) => companies.find((c) => c.id === id)!;
const crumbs = (label: string) => [{ label: 'Home', to: '/' }, { label: 'Business Solutions', to: '/business-solutions/' }, { label }];
const Enquire = () => <BzEnquire><InquirySection /></BzEnquire>;

/* ---------------------------------------------------------------- /business-solutions/ */
const ORDER = ['arcedo-systems', 'alt-plus', 'suryon', 'storen', 'vigor-ev', 'ecoloop'];
const OVERVIEW: Record<string, string> = {
  'arcedo-systems': 'Solar engineering, procurement and construction (EPC), engineering consultancy and operations and maintenance (O&M) for business and utility plants.',
  'alt-plus': 'Develops, finances, owns and runs solar plants, and supplies the clean power they make.',
  suryon: 'Rooftop solar for homes and residential communities in India, from a free home check to subsidy support.',
  storen: 'LFP battery energy storage for utilities, industry and commercial sites, and microgrids for sites the grid can\'t serve well.',
  'vigor-ev': 'DC fast EV chargers from 60 to 240 kW for highways, city hubs and fleets, plus franchise models for site owners.',
  ecoloop: 'Recycling for end-of-life solar panels and lithium-ion batteries.',
};

/* the six companies as a tabbed explorer: names on the left, one company at a time on the right */
function GroupExplorer() {
  const [i, setI] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const c = co(ORDER[i]);
  const ph = assets[c.photo];
  const go = (k: number) => { const n = (k + ORDER.length) % ORDER.length; setI(n); tabs.current[n]?.focus(); };
  const key = (e: KeyboardEvent) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); go(i + 1); }
    if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); go(i - 1); }
    if (e.key === 'Home') { e.preventDefault(); go(0); }
    if (e.key === 'End') { e.preventDefault(); go(ORDER.length - 1); }
  };
  return (
    <div className="bzo">
      <div role="tablist" aria-label="Arcedo Group companies" aria-orientation="vertical" className="bzo-tabs" onKeyDown={key}>
        {ORDER.map((id, k) => (
          <button key={id} ref={(el) => { tabs.current[k] = el; }} type="button" role="tab" id={`bzo-tab-${id}`} aria-controls="bzo-panel" aria-selected={i === k} tabIndex={i === k ? 0 : -1}
            onClick={() => setI(k)} className="bzo-tab">
            <span aria-hidden="true" className="num bzo-n">{String(k + 1).padStart(2, '0')}</span>
            <span className="bzo-name">{co(id).name}</span>
            <span className="bzo-role">{MENU[id]}</span>
          </button>
        ))}
      </div>
      <div role="tabpanel" id="bzo-panel" aria-labelledby={`bzo-tab-${c.id}`} className="bzo-panel" key={c.id}>
        <figure className="bzo-ph"><img src={ph.src} alt={ph.alt} loading="lazy" />{ph.kind === 'stock' && <figcaption>Illustrative image</figcaption>}</figure>
        <div className="bzo-copy">
          <img src={c.logo} alt="" className="bzo-logo" />
          <h3 className="bzo-line">{c.name}</h3>
          <p className="bzo-text">{OVERVIEW[c.id]}</p>
          <BzLink to={c.route}>See {c.name}</BzLink>
        </div>
      </div>
    </div>
  );
}

const STAGE_IMG: AssetKey[] = ['rooftopSunrise', 'bessRoom', 'ecoloopIllustrative'];
const STAGES: { k: string; text: string; ids: string[] }[] = [
  { k: 'Generate', text: 'Arcedo Systems builds solar for businesses and utilities, Alt+ supplies clean power from plants it owns, and Suryon brings solar to homes.', ids: ['arcedo-systems', 'alt-plus', 'suryon'] },
  { k: 'Store and use', text: 'Storen stores clean power and keeps sites running, and Vigor EV puts it into electric vehicles.', ids: ['storen', 'vigor-ev'] },
  { k: 'Renew', text: 'EcoLoop recovers materials from panels and batteries at the end of their life.', ids: ['ecoloop'] },
];
const SECTORS: { t: string; p: string; img: AssetKey }[] = [
  { t: 'Technology and IT campuses', p: 'Daytime load that matches solar output.', img: 'heroTopDown' },
  { t: 'Manufacturing and industry', p: 'Cut energy costs and carbon emissions per unit made.', img: 'rooftopSolar' },
  { t: 'Warehousing and logistics', p: 'Large roofs and EV fleets.', img: 'rooftopAerial' },
  { t: 'Public sector and infrastructure', p: 'Approved supplier for government and public-sector projects in India.', img: 'floatingWalkway' },
  { t: 'Healthcare and education', p: 'Reliable, lower-cost power for hospitals, universities and schools.', img: 'groundMountSite' },
  { t: 'Utilities and developers', p: 'Utility-scale solar, storage and grid services.', img: 'consulting' },
];

function Sectors() {
  const [on, setOn] = useState(0);
  return (
    <div className="bzsec">
      <ul>
        {SECTORS.map((s, i) => (
          <Reveal as="li" key={s.t} delay={i * 60}>
            <div className={`bzsec-row${on === i ? ' is-on' : ''}`} onMouseEnter={() => setOn(i)}>
              <span aria-hidden="true" className="num bzsec-n">{String(i + 1).padStart(2, '0')}</span>
              <h3 className="bzsec-t">{s.t}</h3>
              <p className="bzsec-p">{s.p}</p>
            </div>
          </Reveal>
        ))}
      </ul>
      <div aria-hidden="true" className="bzsec-fig">
        {SECTORS.map((s, i) => <img key={s.t} src={assets[s.img].src} alt="" loading="lazy" className={on === i ? 'is-on' : ''} />)}
      </div>
    </div>
  );
}

export function BusinessesPage() {
  return (
    <>
      <BzHero crumbs={[{ label: 'Home', to: '/' }, { label: 'Business Solutions' }]} title="Six businesses, one" accent="clean energy group" image="campusAerial" layout="bleed"
        lead="Each company in Arcedo Group focuses on one part of the energy transition. Together they cover how organizations generate, store and use clean power, and what happens to equipment at end of life."
        cta={{ label: 'Talk to our team', to: '#enquire' }} cta2={{ label: 'See our projects', to: '/credentials/' }}
        facts={[{ v: '10+', l: 'years' }, { v: '500+ MW', l: 'installed' }, { v: '650+ MW', l: 'engineering consultancy' }, { v: '300+', l: 'people in 5 countries' }]} />
      <BzNav name="Business Solutions" items={[['businesses', 'Our businesses'], ['together', 'How our businesses work together'], ['sectors', 'Sectors we serve']]} />

      <BzSection id="businesses">
        <BzHead id="businesses" title="Our" accent="businesses" />
        <Reveal><GroupExplorer /></Reveal>
      </BzSection>

      <BzSection id="together" tone="blue">
        <BzHead id="together" title="How our businesses" accent="work together" light />
        <ol className="bzc">
          {STAGES.map((s, i) => (
            <Reveal as="li" key={s.k} delay={i * 110} className="bzc-stage">
              <figure className="bzc-ph"><img src={assets[STAGE_IMG[i]].src} alt={assets[STAGE_IMG[i]].alt} loading="lazy" decoding="async" />{assets[STAGE_IMG[i]].kind === 'stock' && <figcaption>Illustrative image</figcaption>}</figure>
              <div className="bzc-k"><span aria-hidden="true" className="num">{String(i + 1).padStart(2, '0')}</span><h3>{s.k}</h3></div>
              <p className="bzc-p">{s.text}</p>
              <div className="bzc-cos">
                {s.ids.map((id) => <Link key={id} to={co(id).route} className="bzc-co" aria-label={co(id).name}><img src={co(id).logo} alt="" /></Link>)}
              </div>
            </Reveal>
          ))}
        </ol>
        <Reveal className="bzc-note">
          <p>One inquiry reaches all six companies, so you can plan your whole decarbonization journey with one partner.</p>
          <BzCta to="#enquire">Talk to our team</BzCta>
        </Reveal>
      </BzSection>

      <BzSection id="sectors">
        <BzHead id="sectors" title="Sectors we" accent="serve" />
        <Sectors />
      </BzSection>
      <Enquire />
    </>
  );
}

/* ---------------------------------------------------------------- /business-solutions/solar-epc/ */
const EPC_STAGES: { t: string; p: string; img: AssetKey }[] = [
  { t: 'Advisory and consultancy', p: 'Feasibility studies, owner\'s engineering, project management and quality control, including for projects built by others.', img: 'teamSiteReview' },
  { t: 'Design and engineering', p: 'Our in-house engineers design each system around your site, your load and your budget.', img: 'stageDesign' },
  { t: 'Procurement and construction', p: 'Tier 1 equipment and careful, phased construction, from concept to commissioning.', img: 'stageBuild' },
  { t: 'Operations and maintenance', p: 'Routine inspection, cleaning, repairs and troubleshooting, backed by 24/7 monitoring.', img: 'operations' },
];

export function SolarEpcPage() {
  return (
    <>
      <BzHero crumbs={crumbs('Arcedo Systems')} logo={co('arcedo-systems').logo} logoAlt="Arcedo Systems" title="Solar plants engineered, built" accent="and kept performing" image="heroAerial" layout="wide"
        lead="Arcedo Systems is the group's solar engineering company. We develop, engineer, build and operate solar plants for businesses and utilities, with one in-house team from concept to commissioning and beyond."
        cta={{ label: 'Discuss your project', to: '#enquire' }} cta2={{ label: 'See solar projects', to: '/credentials/' }}
        facts={[{ v: '500+ MW', l: 'installed' }, { v: '650+ MW', l: 'engineering consultancy' }, { v: '110+ MW', l: 'under O&M' }, { v: 'ISO', l: '9001, 14001 and 45001' }]} />
      <BzNav name="Arcedo Systems" items={[['services', 'What Arcedo Systems does'], ['sites', 'Solar for every kind of site'], ['epc', 'What EPC covers'], ['consultancy', 'Engineering consultancy'], ['om', 'Operations and maintenance'], ['why', 'Why work with Arcedo Systems'], ['projects', 'Selected projects'], ['faq', 'Frequently asked questions']]} />

      <BzSection id="services">
        <BzHead id="services" title="What Arcedo" accent="Systems does" />
        <ol className="bzg">
          {EPC_STAGES.map((s, i) => (
            <Reveal as="li" key={s.t} delay={i * 90} className="bzg-i">
              <img src={assets[s.img].src} alt={assets[s.img].alt} loading="lazy" />
              <div className="bzg-c" tabIndex={0}>
                <span className="num">{String(i + 1).padStart(2, '0')}</span>
                <h3>{s.t}</h3>
                <p>{s.p}</p>
              </div>
            </Reveal>
          ))}
        </ol>
      </BzSection>

      <BzSection id="sites" tone="paper">
        <BzHead id="sites" title="Solar for every" accent="kind of site" intro="Every system connects to the grid so that the power is used efficiently, and surplus power can be credited back where local rules allow." />
        <BzExplorer items={[
          { title: 'Rooftop solar', text: 'Metal-sheet and concrete roofs on factories, warehouses and campuses. Up to 5 MW on a single client\'s roofs.', image: 'rooftopSolar' },
          { title: 'Ground-mounted plants', text: 'Utility-scale plants, and plants that supply a single company\'s own sites, on open land from 1 MWp to 44 MW.', image: 'groundMount' },
          { title: 'Solar carports and car-park decks', text: 'Canopies over open parking and on the top decks of multi-level car parks, ready for EV charging.', image: 'solarCarports' },
          { title: 'Floating solar', text: 'Plants on reservoirs, lakes and ponds, with no land needed.', image: 'floatingSolar' },
          { title: 'Fuel stations', text: 'Solar on fuel station roofs in cities and rural areas, including sites with a weak or no grid connection.' },
        ]} />
      </BzSection>

      <BzSection id="epc">
        <BzHead id="epc" title="What EPC" accent="covers" />
        <BzRail image="siteSurvey" items={[
          { title: 'Survey and design', text: 'Site survey, energy modeling, structural checks and a design that fits your load.' },
          { title: 'Procurement', text: 'Tier 1 modules, inverters and balance of system from global manufacturers.' },
          { title: 'Permits and grid connection', text: 'We handle approvals with local authorities and the utility.' },
          { title: 'Construction', text: 'Safe, phased installation that keeps your operations running.' },
          { title: 'Commissioning and handover', text: 'Testing, documentation and training, then optional O&M.' },
        ]} />
      </BzSection>

      <BzSection id="consultancy" tone="paper">
        <div className="bzsplit">
          <div className="bzsplit-sticky">
            <BzHead id="consultancy" title="Engineering" accent="consultancy" />
            <Reveal><p className="-mt-6 max-w-[52ch] text-[1.06rem] leading-[1.7] text-ink-soft">We act as your owner's engineer, an independent technical adviser on your side, on solar and storage projects built by other contractors. Because we build plants ourselves, we know where projects go wrong and how to prevent it.</p></Reveal>
            <Reveal delay={120}><p className="bz-note">We work for developers and investors building portfolios, companies building plants for their own use and public-sector bodies that need independent supervision. When we act as your consultant on a project, we do not bid to build it.</p></Reveal>
          </div>
          <div>
          <BzPhoto image="teamSiteReview" ratio="cine" className="mb-4" />
          <BzIndex items={[
            { title: 'Design review', text: 'We check layouts, yield models and electrical designs before construction starts.' },
            { title: 'Equipment and factory inspection', text: 'We check modules, inverters and structures against specification.' },
            { title: 'Construction supervision', text: 'Our engineers inspect work at agreed hold points and report on progress, quality and safety.' },
            { title: 'Testing and commissioning', text: 'We witness tests and confirm the plant performs as designed.' },
            { title: 'Technical due diligence', text: 'For investors and lenders reviewing a project before or during construction.' },
          ]} />
          </div>
        </div>
      </BzSection>

      <BzBand id="om" image="monitoringRoom">
        <h2 id="om-t" className="bz-h2">Operations and <span className="text-sun">maintenance</span></h2>
        <p className="mt-5">We monitor, maintain and optimize solar and storage plants for their whole life, including plants built by other companies. 110+ MW of plants are under our care.</p>
        <ul className="bz-om">
          <li><strong>Certified team</strong><span>Engineers and field technicians trained for preventive and corrective maintenance.</span></li>
          <li><strong>Well equipped</strong><span>Specialist service tools and spare parts on hand, so repairs don't wait.</span></li>
          <li><strong>Centralized monitoring</strong><span>Daily remote monitoring, proactive alerts and rapid response.</span></li>
        </ul>
        <p className="mt-5 text-[0.95rem]">Our monitoring platform gives you 24/7 real-time monitoring and performance analytics, fault detection with instant alerts, remote troubleshooting with rapid technician dispatch, and automated reporting.</p>
      </BzBand>

      <BzSection id="why" tone="blue" bg="teamSunset">
        <BzHead id="why" title="Why work with" accent="Arcedo Systems" light />
        <ul className="bzw bzw--4">
          {[
            ['One in-house team', 'Design, procurement, construction and O&M stay with one accountable team.'],
            ['The whole solar value chain', 'Our engineers bring more than a decade of individual experience across development, engineering and operations.'],
            ['International standards', 'Projects are delivered to ISO 9001, ISO 14001 and ISO 45001 management systems.'],
            ['Long-term cover', 'A 10-year warranty on our solar solutions.'],
          ].map(([t, p], i) => <Reveal as="li" key={t} delay={i * 90} className="bzw-i"><h3>{t}</h3><p>{p}</p></Reveal>)}
        </ul>
      </BzSection>

      <BzSection id="projects">
        <BzHead id="projects" title="Selected" accent="projects" aside={<BzLink to="/credentials/">See all projects</BzLink>} />
        <BzLedger image="projectCapgeminiMumbai" rows={[
          { cap: '44 MW', title: 'ground-mounted plant', meta: 'CME Energy Solutions · India · 2019' },
          { cap: '25 MW', title: 'ground-mounted plant', meta: 'Greenko · India · 2018' },
          { cap: '5.8 MWp', title: 'campus solar', meta: 'Capgemini · Mumbai · rooftop, ground-mounted and carport' },
          { cap: '40 MWp', title: 'project management and quality control', meta: 'Sattva Infra · India · consultancy' },
          { cap: '650 kWp', title: 'car-park deck solar', meta: 'Campus of a multinational technology company · India · 2019' },
        ]} />
        <Reveal><p className="mt-8 text-[1.05rem] font-semibold text-blue-deep">Clients include Capgemini, Greenko, Sattva, Kirloskar and CleanMax.</p></Reveal>
      </BzSection>

      <BzFaq items={[
        { q: 'How much will I save with solar?', a: 'Savings depend on your energy use, the size of the system and your local electricity tariff. We give you a personalized estimate after a site assessment.' },
        { q: 'How long does a solar EPC project take?', a: 'Most commercial rooftop projects take 2 to 4 months from order to commissioning, and large ground-mounted plants 6 to 12 months.' },
        { q: 'Do you work outside India?', a: 'Yes. We have delivered projects and served clients in India, the UAE, Oman, Saudi Arabia and the USA.' },
        { q: 'Can you add storage or EV charging later?', a: 'Yes. We design every plant so that battery storage and EV chargers can be added without rework.' },
        { q: 'Do you maintain plants built by other companies?', a: 'Yes. We start with an audit, fix what is holding output back, then take over routine O&M.' },
        { q: 'What performance do you guarantee?', a: 'We agree availability and performance targets in each contract.' },
      ]} />
      <BzRelated current="arcedo-systems" />
      <Enquire />
    </>
  );
}

/* ---------------------------------------------------------------- /business-solutions/clean-power/ */
export function CleanPowerPage() {
  return (
    <>
      <BzHero crumbs={crumbs('Alt+')} logo={co('alt-plus').logo} logoAlt="Alt+" title="Clean power without" accent="owning a plant" image="groundMountSite" layout="frame"
        lead="Alt+ is Arcedo Group's independent power producer. It develops, finances, owns and runs solar plants, and supplies the power they make to businesses under long-term agreements."
        cta={{ label: 'Talk to Alt+', to: '#enquire' }} cta2={{ label: 'See our projects', to: '/credentials/' }}
        facts={[{ v: '5 MWp', l: 'developer portfolio (2026)' }, { pre: 'Next milestone:', v: '100 MWp', l: 'by 2028' }]} />
      <BzNav name="Alt+" items={[['how', 'How it works'], ['why', 'Why buy clean power from Alt+'], ['capabilities', 'Engineering, project management and financing in one place']]} />

      <BzSection id="how">
        <BzHead id="how" title="How it" accent="works" />
        <BzRail image="groundMount" reverse items={[
          { title: 'Develop', text: 'We find the site, model the returns and secure the approvals.' },
          { title: 'Finance', text: 'In-house financing from Arcedo Group, with local, regional and international finance partners.' },
          { title: 'Build', text: 'Engineering and construction by our sister company Arcedo Systems.' },
          { title: 'Run', text: 'Certified O&M teams and centralized monitoring keep the plant producing for its whole life.' },
        ]} />
        <Reveal className="bzp">
          <div className="bzp-row">
            <p><strong className="num">5 MWp</strong>developer portfolio (2026)</p>
            <p className="text-right">Next milestone: <strong className="num">100 MWp</strong>by 2028</p>
          </div>
          <div className="bzp-bar" role="img" aria-label="5 MWp of a 100 MWp goal"><span className="bzp-fill" style={{ '--w': '5%' } as CSSProperties} /></div>
        </Reveal>
      </BzSection>

      <BzSection id="why" tone="blue" bg="projectGreenko">
        <BzHead id="why" title="Why buy clean" accent="power from Alt+" light />
        <ul className="bzw bzw--3">
          {[
            ['No upfront investment', 'You pay for the power, not the plant.'],
            ['Predictable prices', 'A long-term tariff protects you from volatile energy markets.'],
            ['Verified decarbonization', 'Clean power that cuts your Scope 2 emissions (from purchased electricity) and counts toward your net zero targets.'],
          ].map(([t, p], i) => <Reveal as="li" key={t} delay={i * 90} className="bzw-i"><h3>{t}</h3><p>{p}</p></Reveal>)}
        </ul>
      </BzSection>

      <BzSection id="capabilities" tone="paper">
        <div className="bzst">
          <Reveal as="figure" className="bzst-fig"><img src={assets.financing.src} alt={assets.financing.alt} loading="lazy" /></Reveal>
          <div>
            <BzHead id="capabilities" title="Engineering, project management" accent="and financing in one place" />
            <BzIndex items={[
              { title: 'Engineering', text: 'In-house solar engineering team, system design and simulation, compliance with international standards.' },
              { title: 'Project management', text: 'Permits and approvals, construction supervision, on-time delivery, quality and safety.' },
              { title: 'Financing', text: 'Financial modeling and ROI optimization, in-house financing and partnerships with financial institutions.' },
            ]} />
          </div>
        </div>
      </BzSection>
      <BzRelated current="alt-plus" />
      <Enquire />
    </>
  );
}

/* ---------------------------------------------------------------- /business-solutions/residential-solar/ */
export function ResidentialPage() {
  return (
    <>
      <BzHero crumbs={crumbs('Suryon')} logo={co('suryon').logo} logoAlt="Suryon" title="Powering homes," accent="securing the future" image="residentialRooftop" layout="home"
        lead="Suryon by Arcedo makes solar simple, accessible and affordable for homes and residential communities in India. We handle everything, from planning and the government subsidy to installation and maintenance."
        cta={{ label: 'Book a free consultation', to: '#enquire' }} cta2={{ label: 'Visit suryon.in', to: 'https://suryon.in' }}
        facts={[{ pre: "Backed by Arcedo Group's", v: '500+ MW', l: 'of installed solar' }, { v: '25-year', l: 'panel performance warranty' }, { pre: 'Subsidy support under', v: 'PM Surya Ghar' }]} />
      <BzNav name="Suryon" items={[['why', 'Why homeowners switch to solar'], ['steps', 'Solar in three simple steps'], ['system', "What's in a Suryon system"], ['subsidy', 'Subsidy and savings'], ['where', 'Where Suryon works'], ['faq', 'Frequently asked questions']]} />

      <BzSection id="why">
        <BzHead id="why" title="Why homeowners" accent="switch to solar" />
        <div className="bzw-split bzw-split--rev">
          <BzPhoto image="residentialTerrace" ratio="tall" />
        <ul className="bzw bzw--4 bzw--ink">
          {[
            ['Lower electricity bills', 'Most of your daytime power comes from your own roof.'],
            ['Higher home value', 'A solar home costs less to run, which buyers notice.'],
            ['Power through outages', 'Add a battery and your home keeps running when the grid goes down.'],
            ['A cleaner way to live', 'Every unit you generate cuts carbon emissions.'],
          ].map(([t, p], i) => <Reveal as="li" key={t} delay={i * 90} className="bzw-i"><h3>{t}</h3><p>{p}</p></Reveal>)}
        </ul>
        </div>
      </BzSection>

      <BzSection id="steps" tone="paper">
        <div className="bzst">
          <Reveal as="figure" className="bzst-fig"><img src={assets.residentialKarimnagar.src} alt={assets.residentialKarimnagar.alt} loading="lazy" /></Reveal>
          <div>
            <BzHead id="steps" title="Solar in three" accent="simple steps" />
            <ol className="bzst-steps">
              {[
                ['Free home check and savings estimate', 'We visit your home, check your electricity use and your roof, and tell you the system size you need and what you\'ll save after discounts and subsidy.'],
                ['Quick, professional installation', 'Certified local crews install your system cleanly and safely, with as little time as possible between design approval and switch-on.'],
                ['Start saving', 'Your system starts generating power as soon as it\'s switched on, and you see the savings on your bill while we monitor performance and handle maintenance.'],
              ].map(([t, p], i) => (
                <Reveal as="li" key={t} delay={i * 100}>
                  <span aria-hidden="true" className="num bzst-n">{String(i + 1).padStart(2, '0')}</span>
                  <div><h3>{t}</h3><p>{p}</p></div>
                </Reveal>
              ))}
            </ol>
          </div>
        </div>
      </BzSection>

      <BzSection id="system">
        <BzHead id="system" title="What's in a" accent="Suryon system" />
        <BzSpecs rows={[
          { k: 'Solar panels', v: '600 Wp panels from Adani, Waaree, Vikram and other major manufacturers' },
          { k: 'Inverter', v: 'Solis, Polycab, Sungrow and other established brands' },
          { k: 'Mounting', v: 'Galvanized steel structure, rust-protected for 25+ years' },
          { k: 'Monitoring', v: '24/7 remote monitoring and an app to track your use' },
          { k: 'Battery', v: 'Optional, for backup during outages' },
          { k: 'Warranty', v: '25-year panel performance, 8-year inverter (manufacturer)' },
        ]} />
      </BzSection>

      <BzSection id="subsidy" tone="blue">
        <div className="bzsv">
          <div className="bzsv-main">
            <BzHead id="subsidy" title="Subsidy and" accent="savings" light />
            <ul className="bzsv-points">
              <Reveal as="li">
                <span aria-hidden="true" className="bzsv-ic"><Landmark size={22} strokeWidth={1.8} /></span>
                <p>Home systems are eligible under PM Surya Ghar, India's national rooftop solar scheme, with a subsidy of up to INR 78,000 paid directly to your bank account. We handle the paperwork and approvals.</p>
              </Reveal>
              <Reveal as="li" delay={100}>
                <span aria-hidden="true" className="bzsv-ic"><Calculator size={22} strokeWidth={1.8} /></span>
                <p>On <a href="https://suryon.in" target="_blank" rel="noopener noreferrer">suryon.in</a>, choose your monthly bill and get an instant proposal with the system size, cost, subsidy, savings and payback. Bills above INR 10,000 a month get a custom assessment.</p>
              </Reveal>
            </ul>
          </div>
          <Reveal delay={150} className="bzsv-card">
            <p className="bzsv-tag"><span aria-hidden="true" className="bzsv-dot" />PM Surya Ghar</p>
            <p className="bzsv-fig num"><span className="bzsv-upto">up to</span><span className="bzsv-amt"><span className="bzsv-cur">INR</span>78,000</span></p>
            <p className="bzsv-paid">paid directly to your bank account</p>
            <div className="bzsv-act"><BzLink to="https://suryon.in">Visit suryon.in</BzLink></div>
            <p className="bzsv-fine">Indicative; savings depend on your location, tariff and local utility rules.</p>
          </Reveal>
        </div>
      </BzSection>

      <BzSection id="where">
        <BzHead id="where" title="Where Suryon" accent="works" intro="Telangana, Andhra Pradesh, Karnataka and Maharashtra, India." />
        <ul className="bzstates">
          {['Telangana', 'Andhra Pradesh', 'Karnataka', 'Maharashtra'].map((s, i) => <Reveal as="li" key={s} delay={i * 80}>{s}</Reveal>)}
        </ul>
      </BzSection>

      <BzFaq items={[
        { q: 'How much money can I save with solar?', a: 'Solar can greatly reduce, or even clear, your monthly electricity bill. Savings depend on your energy use, the size of your system and your local electricity rates.' },
        { q: 'Do solar panels need maintenance?', a: 'Very little. Panels have no moving parts, so an occasional clean to remove dust and a yearly inspection keep them working well.' },
        { q: 'What is net metering?', a: 'A billing system that credits you for surplus power your system sends to the grid during the day, which you then use at night.' },
        { q: 'How long do solar panels last?', a: 'Panels come with a 25-year performance warranty and often keep generating for 30 years or more.' },
        { q: 'Do I need a battery?', a: 'Not if you are connected to the grid, because you can draw power when the sun isn\'t shining. A battery lets you store surplus solar power for the evening or for outages.' },
      ]} />
      <BzRelated current="suryon" />
      <Enquire />
    </>
  );
}

/* ---------------------------------------------------------------- /business-solutions/energy-storage/ */
export function StoragePage() {
  return (
    <>
      <BzHero crumbs={crumbs('Storen')} logo={co('storen').logo} logoAlt="Storen" title="Battery storage for" accent="a resilient grid" image="bessRoom" layout="wide"
        lead="Storen by Arcedo Systems engineers battery energy storage systems (BESS) for utilities, industry and commercial sites. They keep power stable, cut energy costs and make clean power available day and night."
        cta={{ label: 'Discuss your storage needs', to: '#enquire' }} cta2={{ label: 'Visit storen.co.in', to: 'https://storen.co.in' }}
        facts={[{ v: '261 kWh to 20 MWh' }, { pre: 'LFP,', v: '6,000+', l: 'cycles' }, { v: 'Under 10 ms', l: 'response' }, { pre: 'BESS Excellence Award,', v: 'Solar Quarter', l: '(2023)' }]} />
      <BzNav name="Storen" items={[['fits', 'Where Storen fits'], ['technology', 'Technology'], ['architecture', 'System architecture'], ['microgrids', 'Microgrids'], ['deliver', 'How we deliver'], ['proven', 'Proven delivery']]} />

      <BzSection id="fits">
        <BzHead id="fits" title="Where Storen" accent="fits" />
        <BzExplorer reverse items={[
          { title: 'Utility-scale storage', text: 'Frequency regulation, renewable smoothing and peak power for independent power producers and transmission operators. 10 MWh to multi-MWh.', image: 'projectBessIllustrative' },
          { title: 'Commercial and industrial peak shaving', text: 'Lower demand charges and backup for critical loads in factories, warehouses, data centers and large commercial sites. 100 kWh to multi-MWh.', image: 'batteryStorage' },
          { title: 'Solar farm integration', text: 'DC-coupled storage that raises yield and shifts solar output to the evening peak, for utility-scale and independent developers.', image: 'projectBess' },
          { title: 'Grid congestion relief', text: 'Power injected at congested points on the network, so utilities and grid operators can delay costly transmission upgrades.' },
          { title: 'Hybrid systems and microgrids', text: 'Storage that works alongside diesel generators to cut fuel use and carbon emissions at remote industrial and mining sites.', image: 'microgrids' },
          { title: 'EV charging', text: 'Batteries that balance demand and buffer fast chargers.', image: 'evInfrastructure' },
        ]} />
      </BzSection>

      <BzSection id="technology" tone="blue">
        <BzHead id="technology" title="" accent="Technology" intro="LFP chemistry is thermally stable, which suits hot climates and long daily cycling." light />
        <BzAside image="batteryStorage" reverse>
        <BzSpecs light rows={[
          { k: 'Cell chemistry', v: 'Tier 1 prismatic lithium iron phosphate (LFP)' },
          { k: 'Cycle life', v: 'More than 6,000 cycles at 80% depth of discharge' },
          { k: 'Round-trip efficiency', v: '95%' },
          { k: 'Response time', v: 'Under 10 ms' },
          { k: 'Thermal management', v: 'Active liquid cooling or smart air cooling' },
          { k: 'Safety', v: 'Cell-level monitoring and aerosol fire suppression' },
        ]} />
        </BzAside>
      </BzSection>

      <BzSection id="architecture">
        <BzHead id="architecture" title="System" accent="architecture" intro="The design is modular, so a system can grow with your energy needs." />
        <BzPhoto image="bessCampusIllustrative" ratio="pano" className="bzarch-photo" />
        <ul className="bzarch">
          {[
            ['DC-coupled', 'Connects directly to the DC side of solar inverters, for higher efficiency and less wasted solar output. Suited to new solar and storage projects.'],
            ['AC-coupled retrofit', 'Connects on the AC grid or load side, so it adds to existing generators or plants without changing them.'],
            ['Intelligent energy management system (EMS)', 'Storen\'s own control software runs peak shaving and diesel reduction in real time, and keeps the site running on its own when the grid fails.'],
          ].map(([t, p], i) => (
            <Reveal as="li" key={t} delay={i * 90}>
              <span aria-hidden="true" className="num bzarch-k">{String(i + 1).padStart(2, '0')}</span>
              <h3>{t}</h3><p>{p}</p>
            </Reveal>
          ))}
        </ul>
      </BzSection>

      <BzBand id="microgrids" image="microgrids" align="right">
        <h2 id="microgrids-t" className="bz-h2"><span className="text-sun">Microgrids</span></h2>
        <p className="mt-5">A microgrid combines solar, Storen battery storage and the EMS to power a site on its own or alongside a weak grid, with far less diesel. It suits remote industrial and mining sites, islands, resorts and off-grid communities, and critical facilities such as hospitals and data rooms.</p>
      </BzBand>

      <BzSection id="deliver" tone="paper">
        <BzHead id="deliver" title="How we" accent="deliver" />
        <BzRail image="bessWorkerIllustrative" items={[
          { title: 'Consultation and grid audit', text: 'We analyze your load profile and grid connection to size the right system for your site and budget.' },
          { title: 'Custom system design', text: 'Our engineers design the electrical, mechanical and thermal systems for your site.' },
          { title: 'Installation and commissioning', text: 'Turnkey delivery by certified high-voltage technicians, to safety standards and grid codes.' },
          { title: 'Operations and lifecycle support', text: '24/7 remote monitoring, preventive maintenance and performance warranty support for the life of the system.' },
        ]} />
      </BzSection>

      <BzSection id="proven">
        <BzHead id="proven" title="Proven" accent="delivery" aside={<BzLink to="/credentials/">See all projects</BzLink>} />
        <BzLedger image="projectBess" reverse rows={[
          { cap: '3.5 MWh', title: 'storage + 3.6 MWp solar', meta: 'Capgemini corporate IT campus, Mumbai, India · 2023' },
          { cap: '2.5 MWh', title: '+ 1 MWp', meta: 'Noida, India · a dense city site, where bifacial modules save space' },
          { cap: '500 kWh', title: '+ 350 kWp', meta: 'Saudi Arabia · liquid-cooled for high heat' },
        ]} />
        <Reveal><p className="mt-8 text-[1.05rem] font-semibold text-blue-deep">Storen is backed by Arcedo Systems' decade of solar and electrical engineering.</p></Reveal>
      </BzSection>
      <BzRelated current="storen" />
      <Enquire />
    </>
  );
}

/* ---------------------------------------------------------------- /business-solutions/ev-charging/ */
const RANGE = [
  { kw: 60, for: 'Commercial and high-traffic sites', where: 'Workplaces, complexes, residential communities' },
  { kw: 120, for: 'Highway and rapid charging', where: 'Corridors, city stations, fleet operators' },
  { kw: 180, for: 'Premium ultra-fast charging', where: 'Liquid-cooled, CCS2 and CHAdeMO connectors, smart power management' },
  { kw: 240, for: 'Next-generation ultra-fast', where: 'Two connectors, maximum speed for highways and fleets' },
];

export function EvPage() {
  return (
    <>
      <BzHero crumbs={crumbs('Vigor EV')} logo={co('vigor-ev').logo} logoAlt="Vigor EV" title="More than" accent="a charger" image="evInfrastructure" layout="frame"
        lead="Vigor Recharge Solutions (Vigor EV) brings energy, motion and smart technology together in fast, reliable charging for highways, city hubs, workplaces and fleets."
        cta={{ label: 'Partner with Vigor EV', to: '#partner' }} cta2={{ label: 'Visit vigorecharge.com', to: 'https://vigorecharge.com' }}
        facts={[{ v: '60 to 240 kW', l: 'DC fast chargers' }, { v: 'IP54', l: 'weather-resistant' }, { v: '24/7', l: 'remote monitoring' }]} />
      <BzNav name="Vigor EV" items={[['does', 'What Vigor EV does'], ['where', 'Where Vigor EV charges'], ['range', 'DC fast charger range'], ['values', 'What Vigor EV stands for'], ['solar', 'Solar-powered charging'], ['partner', 'Partner with Vigor EV']]} />

      <BzSection id="does">
        <BzHead id="does" title="What Vigor" accent="EV does" />
        <BzAside image="insightsC">
        <BzIndex items={[
          { title: 'Designs and manufactures EV chargers', text: 'DC fast chargers built for demanding conditions.' },
          { title: 'Deploys and operates charging stations', text: 'Sites built and run by the Vigor EV team.' },
          { title: 'Technology and network solutions', text: 'Monitoring, diagnostics and network software.' },
          { title: 'Franchise and partnership models', text: 'For site owners and operators who want to offer charging.' },
        ]} />
        </BzAside>
      </BzSection>

      <BzSection id="where" tone="paper">
        <BzHead id="where" title="Where Vigor" accent="EV charges" />
        <div className="bzw-split bzw-split--rev">
          <BzPhoto image="evDestinationIllustrative" ratio="tall" />
        <ul className="bzw bzw--4 bzw--ink">
          {[
            ['Highways', 'Fast, visible charging at high-traffic locations, so drivers can stop with confidence.'],
            ['City hubs', 'Charging in urban centers, built into the places people already go.'],
            ['Fleets', 'Dependable, high-power charging for operators who need vehicles back on the road quickly.'],
            ['Destinations', 'Workplaces, commercial complexes and residential communities, where charging becomes part of the visit.'],
          ].map(([t, p], i) => <Reveal as="li" key={t} delay={i * 90} className="bzw-i"><h3>{t}</h3><p>{p}</p></Reveal>)}
        </ul>
        </div>
      </BzSection>

      <BzSection id="range">
        <BzHead id="range" title="DC fast" accent="charger range" />
        <ul className="bzpw" aria-label="Vigor EV DC fast charger range">
          {RANGE.map((r, i) => (
            <Reveal as="li" key={r.kw} delay={i * 120} className="bzpw-i" style={{ '--k': r.kw / 240, '--d': `${i * 120}ms` } as CSSProperties}>
              <span aria-hidden="true" className="bzpw-bar" />
              <p className="num bzpw-kw">{r.kw}<span>kW</span></p>
              <p className="bzpw-for">{r.for}</p>
              <p className="bzpw-where">{r.where}</p>
            </Reveal>
          ))}
        </ul>
        <Reveal><p className="bzpw-note">Across the range: real-time monitoring and remote diagnostics, multiple safety protections, IP54 enclosures and a 24/7 commercial-grade design.</p></Reveal>
      </BzSection>

      <BzSection id="values" tone="blue" bg="solarCarports">
        <BzHead id="values" title="What Vigor" accent="EV stands for" light />
        <ul className="bzw bzw--4">
          {[
            ['Sustainable energy', 'Mobility focused on clean energy.'],
            ['Fast and reliable', 'Charging designed around speed and dependability.'],
            ['Safe and smart', 'Safety and intelligent energy flow at the core of every charger.'],
            ['Built for tomorrow', 'A platform designed to grow with electric mobility.'],
          ].map(([t, p], i) => <Reveal as="li" key={t} delay={i * 90} className="bzw-i"><h3>{t}</h3><p>{p}</p></Reveal>)}
        </ul>
      </BzSection>

      <BzBand id="solar" image="projectEv">
        <h2 id="solar-t" className="bz-h2">Solar-powered <span className="text-sun">charging</span></h2>
        <p className="mt-5">Our solar carports turn parking into a power plant and charge vehicles with clean energy. One example is the 400 kWp solar PV and EV charging dock at Capgemini's Mumbai campus (2025).</p>
      </BzBand>

      <BzSection id="partner">
        <Reveal className="bzpartner">
          <div>
            <h2 id="partner-t" className="bz-h2">Partner with <span className="text-sun">Vigor EV</span></h2>
            <p>For charging projects, partnerships, locations, technology collaborations and franchise inquiries, email <a href="mailto:franchise@vigorecharge.com" className="font-semibold text-blue-deep underline decoration-sun underline-offset-4">franchise@vigorecharge.com</a>.</p>
          </div>
          <BzCta to="mailto:franchise@vigorecharge.com">franchise@vigorecharge.com</BzCta>
        </Reveal>
      </BzSection>
      <BzRelated current="vigor-ev" />
      <Enquire />
    </>
  );
}

/* ---------------------------------------------------------------- /business-solutions/recycling/ */
const PV = [['Si', 'Silicon'], ['Cu', 'Copper'], ['Ag', 'Silver']];
const LI = [['Li', 'Lithium'], ['Ni', 'Nickel'], ['Co', 'Cobalt'], ['Cu', 'Copper']];
const COLLECT = 'mailto:info@arcedo.net?subject=EcoLoop%20collection';

export function RecyclingPage() {
  return (
    <>
      <BzHero crumbs={crumbs('EcoLoop')} logo={co('ecoloop').logo} logoAlt="EcoLoop" title="Closing the loop on solar" accent="and battery waste" image="ecoloopIllustrative" layout="bleed" caption="Illustrative image"
        lead="EcoLoop E-Waste Management collects end-of-life solar modules and lithium-ion batteries, processes them safely and returns the recovered materials to industry. It is circular economy in practice."
        cta={{ label: 'Arrange a collection', to: COLLECT }} />
      <BzNav name="EcoLoop" items={[['why', 'Why it matters'], ['recycle', 'What we recycle'], ['how', 'How it works']]} />

      <BzSection id="why">
        <div className="bzsplit">
          <BzHead id="why" title="Why it" accent="matters" />
          <Reveal><p className="bz-statement">End-of-life panels and batteries are growing in volume, and they contain both valuable and <span className="text-sun">hazardous materials</span>. Recycling them recovers the value and keeps the hazards out of landfill.</p></Reveal>
        </div>
      </BzSection>

      <BzSection id="recycle" tone="paper">
        <BzHead id="recycle" title="What we" accent="recycle" />
        <div className="bzrec">
          {[
            { t: 'Solar PV modules', p: 'Safe dismantling, separation of glass, aluminum frames and cells, and recovery of silicon, copper and silver.', els: PV, img: 'financing' as AssetKey },
            { t: 'Lithium-ion batteries', p: 'Safe collection, discharge and transport, sorting by chemistry (LFP and NMC), and recovery of lithium, nickel, cobalt and copper.', els: LI, img: 'insightsB' as AssetKey },
          ].map((c, i) => (
            <Reveal key={c.t} delay={i * 120} className="bzrec-col">
              <figure className="bzrec-ph"><img src={assets[c.img].src} alt={assets[c.img].alt} loading="lazy" decoding="async" /></figure>
              <h3>{c.t}</h3>
              <p>{c.p}</p>
              <ul className="bzrec-els" aria-label={`Materials recovered from ${c.t.toLowerCase()}`}>
                {c.els.map(([s, n]) => <li key={s} className="bzel"><i>{n}</i></li>)}
              </ul>
            </Reveal>
          ))}
        </div>
      </BzSection>

      <BzSection id="how" tone="blue" bg="technicianSunset">
        <BzHead id="how" title="How it" accent="works" light aside={<BzCta to={COLLECT}>Arrange a collection</BzCta>} />
        <BzRail light items={[
          { title: 'Collect', text: 'We pick up panels and batteries from your site.' },
          { title: 'Process safely', text: 'Dismantling and discharge under controlled conditions.' },
          { title: 'Recover materials', text: 'Glass, metals and battery minerals are separated.' },
          { title: 'Reuse in industry', text: 'Recovered materials go back into manufacturing.' },
        ]} />
      </BzSection>
      <BzRelated current="ecoloop" />
      <Enquire />
    </>
  );
}
