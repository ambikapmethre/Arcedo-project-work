import { type CSSProperties } from 'react';
import { companies } from '../../data/companies';
import { fanCompanies, fanStates } from '../../data/ecosystemOverview';
import { Link } from '../../router';

/*
 * ONE GROUP, ONE CLEAN ENERGY ECOSYSTEM (home page)
 * The group rises as the sun on the horizon; fine energy lines run from its rim to the seven businesses, which sit on
 * matching white tiles in an arc around it. Each tile shows only its logo; on hover / focus it flips to show what the business does.
 * Everything is drawn in code; the logos are the original files in public/brands and public/brand-group.webp.
 * No scroll animation: the section is simply there. Quiet ambient life only (the light rays sway, pulses of energy
 * travel out along the lines, the orbit rings drift, the sun breathes); all of it stops for reduced motion.
 * Each tile links to its business page. Hover / keyboard focus lifts it, lights its line orange and shows what it does.
 * Desktop: the whole section fits one screen; the stage scales with the window height (heading on one line to leave room).
 * Phones and tablets: the heading, the tiles in a grid of two (three on tablets), then the sun on the horizon.
 */

type Biz = { id: string; n: string; name: string; role: string; text: string; logo: string; route: string };
const ORDER_IDS = ['arcedo-systems', 'suryon', 'alt-plus', 'storen', 'vigor-ev', 'ecoloop'];
const BIZ = (id: string): Biz => {
  const f = fanCompanies.find((x) => x.id === id)!, c = companies.find((x) => x.id === id)!;
  return { id, n: String(ORDER_IDS.indexOf(id) + 1).padStart(2, '0'), name: f.name, role: f.role, text: f.text, logo: f.logo, route: c.route };
};
/* A S MENA (our UAE company) sits fifth, after Storen, as on profile slide 18; its logo is the group mark with "A S MENA SESI LLC" below */
const AS_MENA: Biz = { id: 'as-mena', n: '', name: 'A S MENA Solar Energy Systems Installation LLC', role: 'UAE', text: 'Our UAE company, in Dubai Investment Park, Dubai.', logo: '/brands/as-mena.webp', route: '/contact-us/' };
const A_IDS = ['arcedo-systems', 'suryon', 'alt-plus', 'storen', 'as-mena', 'vigor-ev', 'ecoloop'];
const BIZ_A = (id: string): Biz => (id === 'as-mena' ? AS_MENA : BIZ(id));
/* every logo carries the same visual weight: equal area, whatever its shape (width / height of the artwork) */
const RATIO: Record<string, number> = { 'arcedo-systems': 2.06, 'as-mena': 2.24, suryon: 3.45, 'alt-plus': 2.3, storen: 3.48, 'vigor-ev': 5.21, ecoloop: 1.43 };
/* marks that carry small lettering inside the artwork get a little more room, so they read at the same size */
const WEIGHT: Record<string, number> = { 'arcedo-systems': 1.16, 'as-mena': 1.16, ecoloop: 1.12 };
function logoBox(id: string, K0 = 38, MW = 82, MH = 34): CSSProperties {
  const r = RATIO[id] ?? 2, K = K0 * (WEIGHT[id] ?? 1);
  let w = K * Math.sqrt(r), h = K / Math.sqrt(r);
  if (w > MW) { w = MW; h = w / r; }
  if (h > MH) { h = MH; w = h * r; }
  return { width: `${w.toFixed(1)}cqw`, height: `${h.toFixed(1)}cqw` };
}
function Logo({ b, big = false }: { b: Biz; big?: boolean }) {
  if (!b.logo) return <span className={`eco-wordmark${big ? ' eco-wordmark--big' : ''}`}>A S MENA</span>;
  return <img src={b.logo} alt="" className="eco-tile-logo block object-contain" style={big ? logoBox(b.id, 56, 84, 40) : logoBox(b.id)} />;
}
const INTRO = fanStates[0] as { title: [string, string]; text: string };

/* stage geometry (viewBox units) */
const VB = { w: 1520, h: 606 };
const SUN = { x: 760, y: 590, r: 190 };
const HORIZON = SUN.y;
const TILE = { w: 240, h: 132 };
type Side = 'below' | 'right' | 'left';
/* seven stops on an arc around the sun, read left to right */
const ARC = { rx: 640, ry: 520 };
const ANGLES = [168, 143, 116, 90, 64, 37, 12];
const PLACES: { id: string; x: number; y: number; port: Side }[] = A_IDS.map((id, i) => {
  const t = (ANGLES[i] * Math.PI) / 180;
  const x = Math.round(SUN.x + ARC.rx * Math.cos(t)), y = Math.round(SUN.y - ARC.ry * Math.sin(t));
  return { id, x, y, port: ANGLES[i] > 125 ? 'right' : ANGLES[i] < 55 ? 'left' : 'below' };
});
const ITEMS = PLACES.map((p) => {
  const px = p.port === 'below' ? p.x : p.port === 'right' ? p.x + TILE.w / 2 : p.x - TILE.w / 2;
  const py = p.port === 'below' ? p.y + TILE.h / 2 : p.y;
  const a = Math.atan2(py - SUN.y, px - SUN.x);
  const sx = SUN.x + (SUN.r + 10) * Math.cos(a), sy = SUN.y + (SUN.r + 10) * Math.sin(a);
  return { ...p, b: BIZ_A(p.id), px, py, d: `M${sx.toFixed(1)} ${sy.toFixed(1)} L${px.toFixed(1)} ${py.toFixed(1)}` };
});
const ORDER = A_IDS.map(BIZ_A);
const pct = (v: number, of: number) => `${((v / of) * 100).toFixed(3)}%`;
/* drifting motes of light in the sky (fixed positions, so nothing shifts between renders) */
const MOTES = [[8, 72, 0], [16, 40, 3.1], [27, 58, 1.4], [38, 30, 4.6], [47, 66, 2.2], [58, 44, 5.3], [66, 24, 0.8], [74, 62, 3.8], [83, 36, 2.7], [92, 54, 4.1], [33, 78, 5.9], [70, 80, 1.9]];

export function EnergyEcosystem() {
  return (
    <section id="ecosystem" aria-labelledby="eco-title" className="eco-sun relative isolate overflow-hidden pb-[clamp(0px,1vw,8px)] text-ink lg:flex lg:min-h-[calc(100svh-var(--header-h))] lg:flex-col">
      <Section />
    </section>
  );
}

function Section() {
  return (
    <>
      {/* a dawn sky: cool brand mist at the top, warming to pure white light around the sun */}
      <div aria-hidden="true" className="absolute inset-0 -z-20 bg-[linear-gradient(180deg,#E8F1F8_0%,#F6F9FC_38%,#ffffff_70%)]" />
      <div aria-hidden="true" className="eco-dawn absolute inset-x-0 bottom-0 -z-20 h-[78%]" />
      {/* a fine architectural grid, fading out toward the edges */}
      <div aria-hidden="true" className="eco-skygrid absolute inset-0 -z-10" />
      <div aria-hidden="true" className="absolute inset-0 -z-10 overflow-hidden">
        {MOTES.map(([l, t, d], i) => <span key={i} className="eco-mote" style={{ left: `${l}%`, top: `${t}%`, '--md': `${d}s` } as CSSProperties} />)}
      </div>

      <div className="wrap relative pt-[clamp(48px,5vw,64px)] lg:my-auto lg:pt-[clamp(20px,2.6vh,36px)]">
        <div className="mx-auto max-w-[980px] text-center">
          <h2 id="eco-title" className="text-[clamp(2.1rem,1.3rem+2.6vw,3.5rem)] font-bold uppercase leading-[0.98] tracking-[-0.03em] text-blue-deep [text-wrap:balance] lg:whitespace-nowrap lg:text-[clamp(2rem,2.75vw,3.3rem)]">
            {INTRO.title[0]} <span className="eco-title-sun block lg:inline">{INTRO.title[1]}</span>
          </h2>
          <span aria-hidden="true" className="mx-auto mt-4 block h-[3px] w-14 rounded-full bg-[linear-gradient(90deg,#FE9732,#EF9033)]" />
          <p className="mx-auto mt-4 max-w-[60ch] text-[clamp(0.98rem,0.92rem+0.25vw,1.12rem)] leading-relaxed text-ink-soft">{INTRO.text}</p>
        </div>
      </div>

      <Stage />
      <Stacked />
    </>
  );
}

/* desktop: the composition */
function Stage() {
  return (
    <div className="relative mx-auto mt-[clamp(8px,1.6vh,20px)] hidden shrink-0 lg:block"
      style={{ aspectRatio: `${VB.w} / ${VB.h}`, width: `min(100% - 40px, 1640px, calc((100svh - var(--header-h) - 200px) * ${(VB.w / VB.h).toFixed(4)}))` }}>
      {/* the sky above the horizon: swaying light rays from the sun, across the full width of the screen (the sun is
          centred, so the rays stay on it) */}
      <div aria-hidden="true" className="eco-rays-clip eco-rays-pulse absolute overflow-hidden" style={{ left: 'calc(50% - 50vw)', width: '100vw', top: '-20%', height: `calc(${pct(HORIZON, VB.h)} + 20%)` }}>
        <div className="eco-rays absolute" style={{ left: '50%', top: '100%' }} />
      </div>

      <svg viewBox={`0 0 ${VB.w} ${VB.h}`} aria-hidden="true" className="absolute inset-0 h-full w-full overflow-visible">
        <defs>
          <radialGradient id="eco-corona" cx={SUN.x} cy={SUN.y} r="520" gradientUnits="userSpaceOnUse">
            <stop offset="0.38" stopColor="#FE9732" stopOpacity="0.55" />
            <stop offset="0.62" stopColor="#FE9732" stopOpacity="0.16" />
            <stop offset="1" stopColor="#FE9732" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="eco-disc" cx={SUN.x} cy={SUN.y - 80} r={SUN.r + 50} gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="0.44" stopColor="#ffffff" stopOpacity="0.97" />
            <stop offset="0.72" stopColor="#FE9732" stopOpacity="0.96" />
            <stop offset="1" stopColor="#EF9033" />
          </radialGradient>
          <linearGradient id="eco-line" gradientUnits="userSpaceOnUse" x1={SUN.x} y1={SUN.y} x2={SUN.x} y2="120">
            <stop offset="0" stopColor="#FE9732" stopOpacity="1" />
            <stop offset="1" stopColor="#FE9732" stopOpacity="0.45" />
          </linearGradient>
          <clipPath id="eco-sky"><rect x="-400" y="-400" width={VB.w + 800} height={HORIZON + 400} /></clipPath>
          {ITEMS.map((it) => <path key={it.id} id={`eco-p-${it.id}`} d={it.d} />)}
        </defs>

        <g clipPath="url(#eco-sky)">
          {/* orbit rings around the sun: a precise, technical layer */}
          <circle cx={SUN.x} cy={SUN.y} r={SUN.r + 70} fill="none" stroke="#FE9732" strokeOpacity="0.45" strokeWidth="1" />
          <circle cx={SUN.x} cy={SUN.y} r={SUN.r + 150} fill="none" stroke="#EF9033" strokeOpacity="0.4" strokeWidth="1.2" strokeDasharray="2 7" className="eco-orbit" />
          <circle cx={SUN.x} cy={SUN.y} r={SUN.r + 250} fill="none" stroke="#1D75B9" strokeOpacity="0.25" strokeWidth="1" strokeDasharray="1 10" className="eco-orbit eco-orbit--slow" />
          <circle cx={SUN.x} cy={SUN.y} r="520" fill="url(#eco-corona)" className="eco-corona" />

          {/* energy lines from the sun's rim to each business */}
          {ITEMS.map((it) => (
            <g key={it.id} className="eco-link" data-link={it.id}>
              <path d={it.d} fill="none" stroke="url(#eco-line)" strokeWidth="1.2" />
              <path d={it.d} fill="none" stroke="#FE9732" strokeWidth="2.4" strokeLinecap="round" pathLength={1} className="eco-link-hot" />
              <circle cx={it.px} cy={it.py} r="4" fill="#ffffff" stroke="#FE9732" strokeWidth="1.6" />
            </g>
          ))}
          {/* pulses of energy travelling out from the group */}
          {ITEMS.map((it, i) => (
            <g key={`p${it.id}`} className="eco-pulse" opacity={0}>
              <circle r="10" fill="#FE9732" opacity="0.28" />
              <circle r="3.4" fill="#ffffff" stroke="#FE9732" strokeWidth="1.6" />
              <animateMotion dur="3.6s" begin={`${i * 0.6}s`} repeatCount="indefinite" calcMode="spline" keyPoints="0;1" keyTimes="0;1" keySplines="0.4 0 0.6 1">
                <mpath href={`#eco-p-${it.id}`} />
              </animateMotion>
              <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.12;0.8;1" dur="3.6s" begin={`${i * 0.6}s`} repeatCount="indefinite" />
            </g>
          ))}

          {/* the sun: halo, disc and a bright rim */}
          <circle cx={SUN.x} cy={SUN.y} r={SUN.r + 22} fill="#FE9732" opacity="0.28" className="eco-halo" />
          <circle cx={SUN.x} cy={SUN.y} r={SUN.r} fill="url(#eco-disc)" />
          <circle cx={SUN.x} cy={SUN.y} r={SUN.r - 1} fill="none" stroke="#ffffff" strokeOpacity="0.7" strokeWidth="1.5" />
        </g>
      </svg>

      {/* the horizon: a fine line of light with a flare at the sun */}
      <div aria-hidden="true" className="absolute inset-x-0 h-[2px] bg-[linear-gradient(90deg,rgba(254,151,50,0),#FE9732_25%,#fff_50%,#FE9732_75%,rgba(254,151,50,0))]" style={{ top: pct(HORIZON, VB.h) }} />
      <div aria-hidden="true" className="eco-flare absolute h-[26px] w-[70%] -translate-x-1/2 -translate-y-1/2" style={{ left: '50%', top: pct(HORIZON, VB.h) }} />

      {/* the group, in the sun */}
      <div className="absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center" style={{ left: pct(SUN.x, VB.w), top: pct(SUN.y - 92, VB.h) }}>
        <img src="/brand-group.webp" alt="Arcedo Group" className="h-[clamp(50px,4.8vw,76px)] w-auto drop-shadow-[0_8px_18px_rgba(255,255,255,.8)]" />
        <span className="mt-2 flex items-center gap-3 text-[clamp(0.95rem,0.8rem+0.5vw,1.3rem)] font-semibold tracking-[0.18em] text-blue-deep">
          <span aria-hidden="true" className="h-[2px] w-9 bg-sun" />GROUP<span aria-hidden="true" className="h-[2px] w-9 bg-sun" />
        </span>
      </div>

      {/* the seven businesses */}
      <ul aria-label="Arcedo Group businesses">
        {ITEMS.map((it) => (
          <li key={it.id} className="absolute" style={{ left: pct(it.x, VB.w), top: pct(it.y, VB.h), width: pct(TILE.w, VB.w), aspectRatio: `${TILE.w} / ${TILE.h}` }}>
            <Tile b={it.b} />
          </li>
        ))}
      </ul>
    </div>
  );
}

/* logo only at rest; on hover / keyboard focus the card flips over to show what the business does */
function Tile({ b }: { b: Biz }) {
  return (
    <Link to={b.route} data-biz={b.id} aria-label={`${b.name}, ${b.role}. ${b.text}`}
      className="eco-tile group absolute inset-0 -translate-x-1/2 -translate-y-1/2 outline-none [perspective:1100px]">
      <span className="eco-flip relative block h-full w-full">
        <span className="eco-side absolute inset-0">
          <span className="eco-tile-face relative grid h-full w-full place-items-center rounded-[22px] bg-white px-[6%]" style={{ containerType: 'inline-size' } as CSSProperties}>
            <span aria-hidden="true" className="eco-tile-edge absolute inset-x-6 top-0 h-[2px] rounded-full" />
            <Logo b={b} big />
          </span>
        </span>
        <span aria-hidden="true" className="eco-side eco-side--back absolute inset-0">
          <span className="eco-tile-face eco-tile-back relative flex h-full w-full flex-col rounded-[22px] px-[8%] py-[7%] text-white" style={{ containerType: 'inline-size' } as CSSProperties}>
            <span className="flex items-center justify-between gap-2">
              <span className="whitespace-nowrap text-[clamp(0.62rem,8cqw,1rem)] font-semibold">{b.role}</span>
              <span className="grid h-[clamp(18px,11cqw,26px)] w-[clamp(18px,11cqw,26px)] shrink-0 place-items-center rounded-full bg-sun text-white"><Arrow /></span>
            </span>
            <span className="mt-[4%] line-clamp-4 text-[clamp(0.5rem,5.3cqw,0.78rem)] leading-snug text-white/90">{b.text}</span>
          </span>
        </span>
      </span>
    </Link>
  );
}

/* phones and tablets: the tiles in a grid, then the sun rising on the horizon */
function Stacked() {
  return (
    <div className="lg:hidden">
      <ul aria-label="Arcedo Group businesses" className="wrap relative z-10 mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
        {ORDER.map((b, i) => (
          <li key={b.id} className={i === ORDER.length - 1 ? 'col-span-2 w-[calc(50%-6px)] justify-self-center sm:col-span-1 sm:col-start-2 sm:w-auto sm:justify-self-stretch' : undefined}>
            <Link to={b.route} aria-label={`${b.name}, ${b.role}. ${b.text}`} style={{ containerType: 'inline-size' } as CSSProperties}
              className="eco-tile-face relative flex h-full flex-col rounded-[20px] bg-white/[0.96] p-3 transition-transform duration-300 active:scale-[0.98]">
              <span aria-hidden="true" className="eco-tile-edge absolute inset-x-5 top-0 h-[2px] rounded-full" />
              <span className="grid h-[clamp(64px,30cqw,84px)] place-items-center"><Logo b={b} /></span>
              <span className="flex items-center justify-between gap-2 border-t border-blue/10 pt-2">
                <span className="text-[0.76rem] font-semibold leading-tight text-blue-deep">{b.role}</span>
                <span aria-hidden="true" className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-blue-mist text-blue-deep"><Arrow /></span>
              </span>
            </Link>
          </li>
        ))}
      </ul>

      {/* the horizon */}
      <div className="relative isolate -mt-2 mb-4 aspect-[400/194] max-h-[320px] w-full overflow-hidden">
        <div aria-hidden="true" className="absolute inset-x-0 top-0 h-[98.2%] overflow-hidden"><div className="eco-rays eco-rays--m absolute left-1/2 top-full" /></div>
        <svg viewBox="0 0 400 194" preserveAspectRatio="xMidYMax slice" aria-hidden="true" className="absolute inset-0 h-full w-full">
          <defs>
            <radialGradient id="eco-m-disc" cx="200" cy="160" r="135" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#ffffff" /><stop offset="0.45" stopColor="#ffffff" stopOpacity="0.96" /><stop offset="0.74" stopColor="#FE9732" /><stop offset="1" stopColor="#EF9033" />
            </radialGradient>
            <radialGradient id="eco-m-corona" cx="200" cy="190" r="210" gradientUnits="userSpaceOnUse">
              <stop offset="0.42" stopColor="#FE9732" stopOpacity="0.7" /><stop offset="1" stopColor="#FE9732" stopOpacity="0" />
            </radialGradient>
            <clipPath id="eco-m-sky"><rect x="-100" y="-200" width="600" height="390" /></clipPath>
          </defs>
          <g clipPath="url(#eco-m-sky)">
            <circle cx="200" cy="190" r="150" fill="none" stroke="#FE9732" strokeOpacity=".45" />
            <circle cx="200" cy="190" r="185" fill="none" stroke="#EF9033" strokeOpacity=".4" strokeDasharray="2 6" />
            <circle cx="200" cy="190" r="210" fill="url(#eco-m-corona)" />
            <circle cx="200" cy="190" r="112" fill="url(#eco-m-disc)" />
            <circle cx="200" cy="190" r="111" fill="none" stroke="#fff" strokeOpacity=".7" strokeWidth="1.2" />
          </g>
          <line x1="0" y1="190" x2="400" y2="190" stroke="#fff" strokeOpacity=".95" />
        </svg>
        <div className="absolute bottom-[7%] left-1/2 flex -translate-x-1/2 flex-col items-center">
          <img src="/brand-group.webp" alt="Arcedo Group" className="h-[clamp(28px,8.5vw,48px)] w-auto" />
          <span className="mt-1 flex items-center gap-2 text-[clamp(0.66rem,2.6vw,0.85rem)] font-semibold tracking-[0.18em] text-blue-deep"><span aria-hidden="true" className="h-[2px] w-6 bg-sun" />GROUP<span aria-hidden="true" className="h-[2px] w-6 bg-sun" /></span>
        </div>
      </div>
    </div>
  );
}

function Arrow() {
  return <svg viewBox="0 0 16 16" aria-hidden="true" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M3 8h10M9 4l4 4-4 4" /></svg>;
}
