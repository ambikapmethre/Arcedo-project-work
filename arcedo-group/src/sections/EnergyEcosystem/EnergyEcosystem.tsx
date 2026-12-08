import { useEffect, useRef, useState, type CSSProperties, useId } from 'react';
import { companies } from '../../data/companies';
import { fanCompanies, fanStates } from '../../data/ecosystemOverview';
import { Link } from '../../router';

/*
 * ONE GROUP, ONE CLEAN ENERGY ECOSYSTEM (home page)
 * The group rises as the sun on the horizon; fine energy lines run from its rim to the six businesses, which sit on
 * matching frosted-glass tiles in an arc around it, over a solar field that reflects the sun.
 * Everything is drawn in code; the logos are the original files in public/brands and public/brand-group.webp.
 * No scroll animation: the section is simply there. Quiet ambient life only (the light rays sway, pulses of energy
 * travel out along the lines, the orbit rings drift, the sun breathes); all of it stops for reduced motion.
 * Each tile links to its business page. Hover / keyboard focus lifts it, lights its line orange and shows what it does.
 * Phones and tablets: the heading, the tiles in a grid of two (three on tablets), then the sun on the horizon.
 */

type Biz = { id: string; n: string; name: string; role: string; text: string; logo: string; route: string };
const ORDER_IDS = ['arcedo-systems', 'suryon', 'alt-plus', 'storen', 'vigor-ev', 'ecoloop'];
const BIZ = (id: string): Biz => {
  const f = fanCompanies.find((x) => x.id === id)!, c = companies.find((x) => x.id === id)!;
  return { id, n: String(ORDER_IDS.indexOf(id) + 1).padStart(2, '0'), name: f.name, role: f.role, text: f.text, logo: f.logo, route: c.route };
};
const INTRO = fanStates[0] as { title: [string, string]; text: string; line: string };
const LINE = INTRO.line.split('. ').map((s) => s.replace(/\.$/, ''));

/* stage geometry (viewBox units) */
const VB = { w: 1440, h: 800 };
const SUN = { x: 720, y: 690, r: 228 };
const HORIZON = SUN.y;
const TILE = { w: 250, h: 140 };
type Side = 'below' | 'right' | 'left';
const PLACES: { id: string; x: number; y: number; port: Side }[] = [
  /* 01 → 06 read left to right along the arc */
  { id: 'arcedo-systems', x: 215, y: 525, port: 'right' },
  { id: 'suryon', x: 300, y: 335, port: 'right' },
  { id: 'alt-plus', x: 545, y: 175, port: 'below' },
  { id: 'storen', x: 895, y: 175, port: 'below' },
  { id: 'vigor-ev', x: 1140, y: 335, port: 'left' },
  { id: 'ecoloop', x: 1225, y: 525, port: 'left' },
];
const ITEMS = PLACES.map((p) => {
  const px = p.port === 'below' ? p.x : p.port === 'right' ? p.x + TILE.w / 2 : p.x - TILE.w / 2;
  const py = p.port === 'below' ? p.y + TILE.h / 2 : p.y;
  const a = Math.atan2(py - SUN.y, px - SUN.x);
  const sx = SUN.x + (SUN.r + 10) * Math.cos(a), sy = SUN.y + (SUN.r + 10) * Math.sin(a);
  return { ...p, b: BIZ(p.id), px, py, d: `M${sx.toFixed(1)} ${sy.toFixed(1)} L${px.toFixed(1)} ${py.toFixed(1)}` };
});
const ORDER = ORDER_IDS.map(BIZ);
const pct = (v: number, of: number) => `${((v / of) * 100).toFixed(3)}%`;
/* drifting motes of light in the sky (fixed positions, so nothing shifts between renders) */
const MOTES = [[8, 72, 0], [16, 40, 3.1], [27, 58, 1.4], [38, 30, 4.6], [47, 66, 2.2], [58, 44, 5.3], [66, 24, 0.8], [74, 62, 3.8], [83, 36, 2.7], [92, 54, 4.1], [33, 78, 5.9], [70, 80, 1.9]];

type Variant = 'a' | 'b';
const readVariant = (): Variant => (typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('eco') === 'b' ? 'b' : 'a');

export function EnergyEcosystem() {
  const [v, setV] = useState<Variant>(readVariant);
  useEffect(() => {
    const u = new URL(window.location.href);
    if (v === 'b') u.searchParams.set('eco', 'b'); else u.searchParams.delete('eco');
    window.history.replaceState(window.history.state, '', u.pathname + u.search + u.hash);
  }, [v]);
  return (
    <section id="ecosystem" aria-labelledby="eco-title" className={`eco-sun relative isolate overflow-hidden ${v === 'b' ? 'ecb text-white' : 'text-ink'}`}>
      <Switcher v={v} set={setV} />
      {v === 'a' ? <OptionA /> : <OptionB />}
    </section>
  );
}

/* review switch: Option A (current) / Option B (sunrise) */
function Switcher({ v, set }: { v: Variant; set: (v: Variant) => void }) {
  return (
    <div role="radiogroup" aria-label="Design option" className={`relative z-30 mx-auto mt-[clamp(88px,7vw,104px)] flex w-max gap-1 rounded-full p-1 text-[0.72rem] font-semibold uppercase tracking-[0.14em] shadow-[0_10px_30px_-14px_rgba(2,98,166,.5)] ${v === 'b' ? 'bg-white/10 ring-1 ring-white/25 backdrop-blur' : 'bg-white ring-1 ring-blue/10'}`}>
      {(['a', 'b'] as const).map((k) => (
        <button key={k} type="button" role="radio" aria-checked={v === k} onClick={() => set(k)}
          className={`rounded-full px-4 py-1.5 transition-colors ${v === k ? 'bg-[linear-gradient(135deg,#FE9732,#EF9033)] text-white' : v === 'b' ? 'text-white/80 hover:text-white' : 'text-blue-deep hover:text-sun-deep'}`}>
          Option {k.toUpperCase()}
        </button>
      ))}
    </div>
  );
}

function OptionA() {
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

      <div className="wrap relative pt-[clamp(24px,3vw,44px)]">
        <div className="mx-auto max-w-[980px] text-center">
          <h2 id="eco-title" className="text-[clamp(2.3rem,1.3rem+3.6vw,4.9rem)] font-bold uppercase leading-[0.98] tracking-[-0.03em] text-blue-deep [text-wrap:balance]">
            {INTRO.title[0]} <span className="eco-title-sun block">{INTRO.title[1]}</span>
          </h2>
          <span aria-hidden="true" className="mx-auto mt-7 block h-[3px] w-16 rounded-full bg-[linear-gradient(90deg,#FE9732,#EF9033)]" />
          <p className="mx-auto mt-6 max-w-[54ch] text-[clamp(1rem,0.92rem+0.35vw,1.2rem)] leading-relaxed text-ink-soft">{INTRO.text}</p>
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
    <div className="relative mx-auto mt-[clamp(8px,1.5vw,28px)] hidden w-full max-w-[1640px] lg:block" style={{ aspectRatio: `${VB.w} / ${VB.h}` }}>
      {/* the sky above the horizon: swaying light rays from the sun */}
      <div aria-hidden="true" className="eco-rays-clip eco-rays-pulse absolute inset-x-0 overflow-hidden" style={{ top: '-20%', height: `calc(${pct(HORIZON, VB.h)} + 20%)` }}>
        <div className="eco-rays absolute" style={{ left: pct(SUN.x, VB.w), top: '100%' }} />
      </div>

      <svg viewBox={`0 0 ${VB.w} ${VB.h}`} aria-hidden="true" className="absolute inset-0 h-full w-full overflow-visible">
        <defs>
          <radialGradient id="eco-corona" cx={SUN.x} cy={SUN.y} r="560" gradientUnits="userSpaceOnUse">
            <stop offset="0.38" stopColor="#FE9732" stopOpacity="0.85" />
            <stop offset="0.62" stopColor="#FE9732" stopOpacity="0.28" />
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
          <circle cx={SUN.x} cy={SUN.y} r="560" fill="url(#eco-corona)" className="eco-corona" />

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

      {/* the solar field below the horizon, reflecting the sun */}
      <div aria-hidden="true" className="eco-field absolute inset-x-0 bottom-0" style={{ top: pct(HORIZON, VB.h) }}><div /><span className="eco-reflect" /></div>

      {/* the group, in the sun */}
      <div className="absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center" style={{ left: pct(SUN.x, VB.w), top: pct(SUN.y - 92, VB.h) }}>
        <img src="/brand-group.webp" alt="Arcedo Group" className="h-[clamp(50px,4.8vw,76px)] w-auto drop-shadow-[0_8px_18px_rgba(255,255,255,.8)]" />
        <span className="mt-2 flex items-center gap-3 text-[clamp(0.95rem,0.8rem+0.5vw,1.3rem)] font-semibold tracking-[0.18em] text-blue-deep">
          <span aria-hidden="true" className="h-[2px] w-9 bg-sun" />GROUP<span aria-hidden="true" className="h-[2px] w-9 bg-sun" />
        </span>
      </div>

      {/* the eco-line, on the field */}
      <ul className="absolute inset-x-0 bottom-[4.5%] flex flex-wrap items-center justify-center gap-x-6 gap-y-2 px-6">
        {LINE.map((l, i) => (
          <li key={l} className="flex items-center gap-6 text-[clamp(0.8rem,0.68rem+0.35vw,1rem)] font-semibold text-white">
            {i > 0 && <span aria-hidden="true" className="h-1.5 w-1.5 rotate-45 bg-sun" />}{l}.
          </li>
        ))}
      </ul>

      {/* the six businesses */}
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

function Tile({ b }: { b: Biz }) {
  return (
    <Link to={b.route} data-biz={b.id} aria-label={`${b.name}, ${b.role}. ${b.text}`}
      className="eco-tile group absolute inset-0 -translate-x-1/2 -translate-y-1/2 outline-none">
      <span className="eco-tile-face relative flex h-full w-full flex-col rounded-[22px] bg-white/[0.93] px-[clamp(12px,1.1vw,18px)] pb-[clamp(9px,0.8vw,13px)] pt-[clamp(8px,0.7vw,11px)] backdrop-blur-xl">
        <span aria-hidden="true" className="eco-tile-edge absolute inset-x-6 top-0 h-[2px] rounded-full" />
        <span className="flex items-center justify-between">
          <span className="num text-[0.62rem] font-semibold tracking-[0.16em] text-ink-soft/80">{b.n}</span>
          <span aria-hidden="true" className="eco-tile-dot h-[6px] w-[6px] rounded-full bg-sun" />
        </span>
        <span className="grid flex-1 place-items-center"><img src={b.logo} alt="" className="eco-tile-logo max-h-[clamp(32px,3.4vw,54px)] w-auto max-w-[86%] object-contain" /></span>
        <span className="flex items-center justify-between gap-2 border-t border-blue/10 pt-[clamp(6px,0.55vw,9px)]">
          <span className="truncate text-[clamp(0.72rem,0.6rem+0.3vw,0.9rem)] font-semibold text-blue-deep">{b.role}</span>
          <span aria-hidden="true" className="eco-tile-go grid h-[clamp(20px,1.7vw,26px)] w-[clamp(20px,1.7vw,26px)] shrink-0 place-items-center rounded-full bg-blue-mist text-blue-deep"><Arrow /></span>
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
        {ORDER.map((b) => (
          <li key={b.id}>
            <Link to={b.route} aria-label={`${b.name}, ${b.role}. ${b.text}`}
              className="eco-tile-face relative flex h-full flex-col rounded-[20px] bg-white/[0.93] p-3 transition-transform duration-300 active:scale-[0.98]">
              <span aria-hidden="true" className="eco-tile-edge absolute inset-x-5 top-0 h-[2px] rounded-full" />
              <span className="flex items-center justify-between">
                <span className="num text-[0.6rem] font-semibold tracking-[0.14em] text-ink-soft/80">{b.n}</span>
                <span aria-hidden="true" className="h-[5px] w-[5px] rounded-full bg-sun" />
              </span>
              <span className="grid h-16 place-items-center"><img src={b.logo} alt="" className="max-h-11 w-auto max-w-[88%] object-contain" /></span>
              <span className="flex items-center justify-between gap-2 border-t border-blue/10 pt-2">
                <span className="text-[0.76rem] font-semibold leading-tight text-blue-deep">{b.role}</span>
                <span aria-hidden="true" className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-blue-mist text-blue-deep"><Arrow /></span>
              </span>
            </Link>
          </li>
        ))}
      </ul>

      {/* the horizon */}
      <div className="relative isolate -mt-6 h-[clamp(320px,66vw,440px)] overflow-hidden">
        <div aria-hidden="true" className="absolute inset-x-0 top-0 h-[86.4%] overflow-hidden"><div className="eco-rays eco-rays--m absolute left-1/2 top-full" /></div>
        <svg viewBox="0 0 400 220" preserveAspectRatio="xMidYMax slice" aria-hidden="true" className="absolute inset-0 h-full w-full">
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
        <div aria-hidden="true" className="eco-field absolute inset-x-0 bottom-0 top-[86.4%]"><div /><span className="eco-reflect" /></div>
        <div className="absolute left-1/2 top-[62%] flex -translate-x-1/2 -translate-y-1/2 flex-col items-center">
          <img src="/brand-group.webp" alt="Arcedo Group" className="h-11 w-auto sm:h-14" />
          <span className="mt-1 flex items-center gap-2 text-[0.85rem] font-semibold tracking-[0.18em] text-blue-deep"><span aria-hidden="true" className="h-[2px] w-6 bg-sun" />GROUP<span aria-hidden="true" className="h-[2px] w-6 bg-sun" /></span>
        </div>
      </div>
      <ul className="flex flex-col items-center gap-1.5 bg-blue-deep px-6 pb-14 pt-4 text-center">
        {LINE.map((l) => <li key={l} className="text-[0.88rem] font-semibold text-white">{l}.</li>)}
      </ul>
    </div>
  );
}

function Arrow() {
  return <svg viewBox="0 0 16 16" aria-hidden="true" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M3 8h10M9 4l4 4-4 4" /></svg>;
}

/* ───────────────────────── OPTION B: the sunrise ─────────────────────────
 * Arcedo Group is the sun rising over a field of solar panels; its rays fan out to the six businesses, which sit on
 * the morning sky (logo, a short orange rule, the role), as in the client's reference image. Drawn in code (no photo).
 * · Hover or focus a business: it lifts, a ray of orange light runs to it from the sun, and a small card under it
 *   says what it does. Each business links to its page.
 * · Motion: on first view the sun rises, the rays open and the businesses fade in, once. Reduced motion: none.
 * Phones: the six as cards (below). Every word is from the home page ecosystem block in Arcedo Group.html.
 */
const B_IDS = ORDER_IDS;
const B_RATIO: Record<string, number> = { ecoloop: 1.42, 'vigor-ev': 5.21, 'arcedo-systems': 2.01, suryon: 3.22, 'alt-plus': 2.22, storen: 3.32 };
/* logo box in container units (cqw of the stage), equal visual area for wide and square marks */
function sunLogo(id: string, K = 92, MW = 210, MH = 92): CSSProperties {
  const r = B_RATIO[id] ?? 2;
  let w = K * Math.sqrt(r), h = K / Math.sqrt(r);
  if (w > MW) { w = MW; h = w / r; }
  if (h > MH) { h = MH; w = h * r; }
  return { width: `${(w / 14).toFixed(2)}cqw`, height: `${(h / 14).toFixed(2)}cqw` };
}
/* scene is 1000 x 500; the sun's centre sits below the horizon; the stage shows the lower VH units */
const SX = 500, SY = 476, SR = 172, HZ = 438, VH = 500, VTOP = 500 - VH;
const SPOTS: Record<string, [number, number]> = {
  ecoloop: [136, 318], 'vigor-ev': [200, 194], 'arcedo-systems': [386, 118],
  suryon: [614, 114], 'alt-plus': [800, 190], storen: [864, 314],
};
const RAYS = [90, 124, 149, 56, 31, 168, 12, 107, 73];
const ray = (deg: number, half: number, len = 780) => {
  const r = (d: number) => (d * Math.PI) / 180;
  const p = (d: number) => `${(SX + len * Math.cos(r(d))).toFixed(1)},${(SY - len * Math.sin(r(d))).toFixed(1)}`;
  return `${SX},${SY} ${p(deg - half)} ${p(deg + half)}`;
};
/* soft cumulus on the horizon: white tops, warm undersides */
const CLOUD = [[0, 0, 62, 17], [-46, 7, 42, 13], [50, 6, 50, 14], [12, -12, 36, 16], [-18, -8, 26, 12]];
function Cloud({ x, y, s, u }: { x: number; y: number; s: number; u: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} filter={`url(#${u}sr-blur1)`}>
      {CLOUD.map(([cx, cy, rx, ry], i) => <ellipse key={i} cx={cx} cy={cy} rx={rx} ry={ry} fill={`url(#${u}sr-cloud)`} />)}
    </g>
  );
}

/* the drawn sunrise; `beams` draws a ray of orange light to the business in focus */
function SunScene({ beam, top = VTOP }: { beam?: string | null; top?: number }) {
  const u = useId().replace(/:/g, '');
  const list = B_IDS.map(BIZ);
  const rows = [0, 0.09, 0.2, 0.34, 0.52, 0.74, 1].map((t) => HZ + (500 - HZ) * t);
  return (
    <svg viewBox={`0 ${top} 1000 ${500 - top}`} preserveAspectRatio="xMidYMax slice" aria-hidden="true" className="sr-svg absolute inset-0 h-full w-full">
      <defs>
        <linearGradient id={`${u}sr-sky`} gradientUnits="userSpaceOnUse" x1="0" y1={VTOP} x2="0" y2={HZ}>
          <stop offset="0" stopColor="#1D75B9" /><stop offset=".08" stopColor="#1D75B9" /><stop offset=".3" stopColor="#99C0F9" /><stop offset="1" stopColor="#99C0F9" />
        </linearGradient>
        <linearGradient id={`${u}sr-haze`} gradientUnits="userSpaceOnUse" x1="0" y1={VTOP} x2="0" y2={HZ}>
          <stop offset=".16" stopColor="#fff" stopOpacity="0" /><stop offset=".42" stopColor="#fff" stopOpacity=".6" /><stop offset="1" stopColor="#fff" stopOpacity=".78" />
        </linearGradient>
        <radialGradient id={`${u}sr-glow`} cx={SX} cy={SY} r="600" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#fff" /><stop offset=".27" stopColor="#fff" stopOpacity=".96" /><stop offset=".38" stopColor="#FE9732" stopOpacity=".78" />
          <stop offset=".58" stopColor="#FE9732" stopOpacity=".3" /><stop offset=".86" stopColor="#FE9732" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${u}sr-ray`} cx={SX} cy={SY} r="640" gradientUnits="userSpaceOnUse">
          <stop offset=".26" stopColor="#fff" /><stop offset=".42" stopColor="#FE9732" stopOpacity=".35" /><stop offset=".85" stopColor="#FE9732" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${u}sr-sun`} cx="50%" cy="26%" r="78%">
          <stop offset="0" stopColor="#fff" /><stop offset=".4" stopColor="#fff" stopOpacity=".94" /><stop offset=".66" stopColor="#FE9732" stopOpacity=".92" /><stop offset="1" stopColor="#EF9033" />
        </radialGradient>
        <linearGradient id={`${u}sr-cloud`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".95" /><stop offset=".55" stopColor="#fff" stopOpacity=".75" /><stop offset="1" stopColor="#FE9732" stopOpacity=".85" />
        </linearGradient>
        <linearGradient id={`${u}sr-floor`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1D75B9" /><stop offset=".4" stopColor="#0B79BF" /><stop offset="1" stopColor="#0262A6" />
        </linearGradient>
        <radialGradient id={`${u}sr-shine`} cx={SX} cy={HZ} r="260" gradientTransform={`matrix(1 0 0 .2 0 ${HZ * 0.8})`} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#fff" stopOpacity=".95" /><stop offset=".3" stopColor="#FE9732" stopOpacity=".75" /><stop offset="1" stopColor="#FE9732" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${u}sr-fade`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0262A6" stopOpacity="0" /><stop offset="1" stopColor="#0262A6" /></linearGradient>
        <filter id={`${u}sr-soft`} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="6" /></filter>
        <filter id={`${u}sr-blur1`} x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="1.6" /></filter>
      </defs>
      <rect y="0" width="1000" height="500" fill={`url(#${u}sr-sky)`} />
      <rect y="0" width="1000" height="500" fill={`url(#${u}sr-haze)`} />
      <rect y="0" width="1000" height="500" fill={`url(#${u}sr-glow)`} className="sr-glow" />
      <g className="sr-rays">
        {RAYS.map((d, i) => <polygon key={d} points={ray(d, i > 4 ? 1.4 : 2.2)} fill={`url(#${u}sr-ray)`} opacity={i > 4 ? 0.3 : 0.5} filter={`url(#${u}sr-soft)`} />)}
        {RAYS.slice(0, 5).map((d) => <polygon key={`c${d}`} points={ray(d, 0.28)} fill={`url(#${u}sr-ray)`} />)}
      </g>
      {list.map((c) => {
        const [x, y] = SPOTS[c.id];
        const L = Math.hypot(x - SX, y - SY), k = (SR + 10) / L, e = 1 - 78 / L;
        return <line key={c.id} x1={SX + (x - SX) * k} y1={SY + (y - SY) * k} x2={SX + (x - SX) * e} y2={SY + (y - SY) * e}
          stroke="#FE9732" strokeWidth="2.6" strokeLinecap="round" className={`sr-beam ${beam === c.id ? 'is-on' : ''}`} pathLength={1} />;
      })}
      <circle cx={SX} cy={SY} r={SR + 30} fill="#fff" opacity=".45" filter={`url(#${u}sr-soft)`} className="sr-sunwrap" />
      <circle cx={SX} cy={SY} r={SR} fill={`url(#${u}sr-sun)`} className="sr-sunwrap" />
      <Cloud u={u} x={70} y={428} s={1.5} /><Cloud u={u} x={220} y={433} s={0.75} /><Cloud u={u} x={938} y={426} s={1.6} /><Cloud u={u} x={790} y={433} s={0.8} />
      {/* the solar field: panel rows in perspective, the sun reflected on them */}
      <rect x="0" y={HZ} width="1000" height={500 - HZ} fill={`url(#${u}sr-floor)`} />
      {rows.slice(0, -1).map((y0, i) => i % 2 === 1 && <rect key={y0} x="0" y={y0} width="1000" height={rows[i + 1] - y0} fill="#0262A6" opacity=".35" />)}
      <rect x="0" y={HZ} width="1000" height={500 - HZ} fill={`url(#${u}sr-shine)`} />
      <g stroke="#fff" strokeOpacity=".32" strokeWidth=".7">
        {Array.from({ length: 31 }, (_, i) => i - 15).map((k) => <line key={k} x1={SX + k * 22} y1={HZ} x2={SX + k * 120} y2="500" />)}
        {rows.slice(1, -1).map((y) => <line key={y} x1="0" y1={y} x2="1000" y2={y} />)}
      </g>
      <rect x="0" y={HZ + 26} width="1000" height={500 - HZ - 26} fill={`url(#${u}sr-fade)`} />
      <line x1="0" y1={HZ} x2="1000" y2={HZ} stroke="#fff" strokeOpacity=".85" strokeWidth="1.3" />
    </svg>
  );
}

function OptionB() {
  const [hover, setHover] = useState<string | null>(null);
  const [inRef, seen] = useSeen<HTMLDivElement>();
  const list = B_IDS.map(BIZ);
  return (
    <>
      <div aria-hidden="true" className="absolute inset-0 -z-20 bg-[linear-gradient(180deg,#0262A6_0%,#1D75B9_32%,#1D75B9_100%)]" />

      <div ref={inRef} data-seen={seen || undefined} className="ecb2 sr">
        {/* heading, centred over the sunrise */}
        <div className="wrap relative z-[2] flex flex-col items-center pt-[clamp(20px,2.2vw,36px)] text-center">
          <h2 id="eco-title" className="text-[clamp(2rem,1.2rem+2.4vw,3.6rem)] font-bold uppercase leading-[1] tracking-[-0.03em] text-white">
            <span className="block overflow-hidden pb-[0.05em]"><span className="ecb2-line block">{INTRO.title[0]}</span></span>
            <span className="block overflow-hidden pb-[0.05em]"><span className="ecb2-line block text-sun" style={{ '--l': 1 } as CSSProperties}>{INTRO.title[1]}</span></span>
          </h2>
          <p className="ecb2-up mt-4 max-w-[58ch] text-[clamp(0.98rem,0.9rem+0.3vw,1.1rem)] leading-relaxed text-white/85">{INTRO.text}</p>
        </div>

        {/* the sunrise (tablet and desktop) */}
        <div className="sr-stage relative -mt-[3vw] hidden aspect-[2/1] w-full md:block" style={{ containerType: 'inline-size' } as CSSProperties}>
          <SunScene beam={hover} />
          <div className="sr-sunwrap pointer-events-none absolute left-1/2 top-[75.6%] w-[18cqw] -translate-x-1/2 -translate-y-1/2">
            <img src="/brand-group.webp" alt="Arcedo Group" className="w-full" />
          </div>
          <ul aria-label="Arcedo Group businesses">
            {list.map((c, i) => {
              const [x, y] = SPOTS[c.id];
              const on = hover === c.id;
              return (
                <li key={c.id} className="sr-biz absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${x / 10}%`, top: `${((y - VTOP) / VH) * 100}%`, '--i': i } as CSSProperties}>
                  <Link to={c.route} aria-label={`${c.name}, ${c.role}`} className={`sr-link ${on ? 'is-on' : ''}`}
                    onMouseEnter={() => setHover(c.id)} onMouseLeave={() => setHover(null)} onFocus={() => setHover(c.id)} onBlur={() => setHover(null)}>
                    <span className="relative flex h-[6.4cqw] items-end"><img src={c.logo} alt="" className="sr-logo object-contain" style={sunLogo(c.id)} /></span>
                    <span aria-hidden="true" className="sr-rule" />
                    <span className="sr-role">{c.role}</span>
                  </Link>
                  <p aria-hidden="true" className={`sr-tip ${on ? 'is-on' : ''}`}>{c.text}</p>
                </li>
              );
            })}
          </ul>
        </div>

        {/* phones: a small sunrise, then the six as cards */}
        <div className="relative -mt-6 aspect-[2/1] w-full md:hidden">
          <SunScene top={0} />
          <img src="/brand-group.webp" alt="" aria-hidden="true" className="absolute left-1/2 top-[75.6%] w-[26%] -translate-x-1/2 -translate-y-1/2" />
        </div>
        <SunStacked />
      </div>
    </>
  );
}

/* entrance runs once, the first time the section is on screen */
function useSeen<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect(); } }, { rootMargin: '-20% 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return [ref, seen] as const;
}

/* phones and tablets: the six businesses as cards with their own line */
function SunStacked() {
  return (
    <div className="md:hidden">
      <ul aria-label="Arcedo Group businesses" className="wrap grid gap-3 pb-12 pt-2">
        {B_IDS.map(BIZ).map((b) => (
          <li key={b.id}>
            <Link to={b.route} className="flex h-full items-center gap-4 rounded-[20px] bg-white p-4 shadow-[0_18px_36px_-24px_rgba(0,0,0,.55)] transition-transform duration-300 active:scale-[0.98]">
              <span className="grid h-16 w-24 shrink-0 place-items-center"><img src={b.logo} alt="" className="max-h-12 w-auto max-w-full object-contain" /></span>
              <span className="min-w-0 flex-1">
                <span className="block text-[0.92rem] font-semibold text-blue-deep"><span className="num mr-1.5 text-sun-deep">{b.n}</span>{b.role}</span>
                <span className="mt-1 block text-[0.8rem] leading-snug text-blue-deep/70">{b.text}</span>
              </span>
              <span aria-hidden="true" className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-sun text-white"><Arrow /></span>
            </Link>
          </li>
        ))}
      </ul>
          </div>
  );
}
