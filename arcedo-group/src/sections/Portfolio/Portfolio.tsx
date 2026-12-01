import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import { List, Search } from 'lucide-react';
import { useReducedMotion } from '../../hooks';
import { useScrollTo } from '../../components/motion/SmoothScroll';
import { assets } from '../../data/assets';
import { credentials, type CredCat } from '../../data/credentials';

/*
 * PROJECT CREDENTIALS · portrait ring (pattern and motion from the Skydive home hero, Details.so 0b0dc960…, as requested)
 *  entrance  once the photos have loaded: the heading sharpens in (opacity 0→1, y 26→0, blur 10→0, 1650ms,
 *            cubic-bezier(.22,1,.36,1), 300ms delay); 1150ms later the cards arrive one by one (44ms stagger, 950ms each,
 *            back-ease c=1.1: scale 0.55→1, radius 0.86→1, angle offset −0.55 rad→0, opacity min(1, 2.5p)); then the
 *            supporting rows rise (620ms).
 *  orbit     angle = 2πi/N − π/2 + 0.085·t; radius × (1 + 0.035·sin1.35t + 0.01·sin0.45t); cards never rotate.
 *  pointer   within 640px a card grows to 1 + 0.2·smoothstep(1 − d/640), easing 14% per frame; the nearest card
 *            within 88px lifts above the rest and shows its project caption.
 *  scroll    300vh sticky stage: the heading fades over 0–0.18 (y −36, scale 0.96); the cards scatter to the edges;
 *            the statement enters over 0.26–0.38 and reveals character by character over 0.26–0.52; the figures follow.
 * Every card is a real Arcedo project photograph. Figures come from the credentials list (PPT slides 35–51).
 * Reduced motion: a still ring and the statement in normal flow.
 */
type Card = { key: keyof typeof assets; cap: string };
const CARDS: Card[] = [
  { key: 'floatingWalkway', cap: 'Floating solar · Tuticorin' },
  { key: 'projectCapgeminiMumbai', cap: 'Campus C&I solar · Mumbai' },
  { key: 'projectInfosysCarpark', cap: 'Solar carport · Bhubaneswar' },
  { key: 'bessRoom', cap: 'Battery storage · Mumbai' },
  { key: 'projectHindware', cap: 'Industrial rooftop · Karnataka' },
  { key: 'groundMount', cap: 'Ground mount · Gadwal' },
  { key: 'projectEv', cap: 'Solar EV carport · Mumbai' },
  { key: 'operations', cap: 'Operations and maintenance' },
  { key: 'residentialRooftop', cap: 'Home solar · Hyderabad' },
  { key: 'projectGreenko', cap: 'Ground mount · Telangana' },
  { key: 'monitoringRoom', cap: 'Central monitoring' },
  { key: 'floatingArray', cap: 'Floating array · Tuticorin' },
  { key: 'campusRooftops', cap: 'Campus rooftops' },
  { key: 'technicianSunset', cap: 'Rooftop plant at sunset' },
  { key: 'rooftopSunrise', cap: 'City campus rooftop' },
  { key: 'teamSiteReview', cap: 'Site review' },
];
const CATS: { id: CredCat; label: string }[] = [
  { id: 'rooftop', label: 'Rooftop' }, { id: 'ground', label: 'Ground mount' }, { id: 'carport', label: 'Carport' }, { id: 'floating', label: 'Floating' }, { id: 'storage', label: 'Storage' },
];
const LOGOS = ['capgemini', 'greenko', 'bosch', 'indian-oil', 'hindware'];
// (non-breaking spaces keep each figure with its unit)
const STATEMENT = `${credentials.length} projects, from 15 kWp rooftops to 44 MW ground-mount plants: floating solar, carports and battery storage for industry, campuses and public infrastructure.`;
const FIGS = [
  { v: String(credentials.length), u: '', l: 'project credentials' },
  { v: '44', u: 'MW', l: 'largest plant in the list' },
  { v: '24', u: 'MWp', l: 'floating solar, Tuticorin' },
  { v: '4', u: 'MWh', l: 'battery storage, Mumbai SEZ' },
];

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/* a point on the safe frame around the stage: the ring angle mapped evenly along the frame's perimeter, from top centre clockwise */
const framePoint = (ang: number, W: number, H: number, cw: number, ch: number, top: number): [number, number] => {
  const x0 = cw / 2 + 24, x1 = W - cw / 2 - 24, y0 = top + ch / 2 + 8, y1 = H - ch / 2 - 22;
  const w = x1 - x0, h = y1 - y0, L = 2 * (w + h);
  let s = ((((ang + Math.PI / 2) / (2 * Math.PI)) % 1) + 1) % 1 * L;
  const seg: [number, number, number, number, number][] = [ // [length, startX, startY, dirX, dirY]
    [w / 2, W / 2, y0, 1, 0], [h, x1, y0, 0, 1], [w, x1, y1, -1, 0], [h, x0, y1, 0, -1], [w / 2, x0, y0, 1, 0],
  ];
  for (const [len, sx, sy, dx, dy] of seg) { if (s <= len) return [sx + dx * s, sy + dy * s]; s -= len; }
  return [W / 2, y0];
};
const backOut =(x: number, c = 1.1) => 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2);
const EASE = 'cubic-bezier(.22,1,.36,1)';

/* ---------------- the full list (behind a toggle) ---------------- */
function CredentialList() {
  const [q, setQ] = useState('');
  const rows = useMemo(() => {
    const n = q.trim().toLowerCase();
    return credentials.filter((c) => !n || `${c.name} ${c.system}`.toLowerCase().includes(n)).sort((a, b) => b.kw - a.kw);
  }, [q]);
  return (
    <div className="animate-[panelIn_.6s_var(--ease)_both]">
      <label className="relative flex w-full max-w-[380px] items-center">
        <span className="sr-only">Search by client or site</span>
        <Search aria-hidden="true" size={17} className="pointer-events-none absolute left-4 text-white/70" />
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search client or site, e.g. Capgemini Talwade"
          className="h-12 w-full rounded-full border border-white/25 bg-white/10 pl-11 pr-4 text-[0.92rem] text-white outline-none transition-colors placeholder:text-white/55 focus:border-sun" />
      </label>
      <div className="mt-4 max-h-[560px] overflow-y-auto rounded-[20px] bg-white text-ink" data-lenis-prevent>
        <div className="sticky top-0 z-[1] hidden grid-cols-[minmax(0,1.6fr)_minmax(0,1.4fr)_120px_110px] gap-6 border-b border-line bg-white px-7 py-3 text-[0.78rem] font-semibold text-ink-soft md:grid">
          <span>Client / site</span><span>System</span><span>Capacity</span><span className="text-right">Since</span>
        </div>
        <ul>
          {rows.map((c) => (
            <li key={`${c.name}-${c.system}-${c.capacity}`} className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-1 border-b border-line px-5 py-3.5 last:border-b-0 md:grid-cols-[minmax(0,1.6fr)_minmax(0,1.4fr)_120px_110px] md:items-center md:gap-6 md:px-7">
              <span className="text-[0.95rem] font-semibold">{c.name}</span>
              <span className="order-3 col-span-2 text-[0.85rem] text-ink-soft md:order-none md:col-span-1">{c.system}</span>
              <span className="num order-2 text-right text-[0.95rem] font-bold text-blue md:order-none md:text-left">{c.capacity}</span>
              <span className="order-4 col-span-2 text-[0.8rem] text-ink-soft md:order-none md:col-span-1 md:text-right">{c.since || '—'}</span>
            </li>
          ))}
          {!rows.length && <li className="px-7 py-10 text-center text-ink-soft">No project matches “{q}”.</li>}
        </ul>
      </div>
    </div>
  );
}

export function Portfolio() {
  const reduced = useReducedMotion();
  const motion = !reduced;
  const scrollTo = useScrollTo();
  const stage = useRef<HTMLDivElement>(null);
  const hero = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLDivElement>(null);
  const statement = useRef<HTMLDivElement>(null);
  const figs = useRef<HTMLDivElement>(null);
  const clients = useRef<HTMLDivElement>(null);
  const cards = useRef<(HTMLDivElement | null)[]>([]);
  const chars = useRef<(HTMLSpanElement | null)[]>([]);
  const [count, setCount] = useState(16);
  const [go, setGo] = useState(!motion);
  const [support, setSupport] = useState(!motion);
  const [hovered, setHovered] = useState<number | null>(null);
  const [list, setList] = useState(false);

  const words = useMemo(() => STATEMENT.split(' '), []);
  let ci = 0;

  /* card count: 16 on wide screens, 14 below 1280px or when compact */
  useEffect(() => {
    const pick = () => { const W = innerWidth, H = innerHeight, compact = W < 640 || Math.min(W, H) < 560; setCount(W < 1280 || compact ? 14 : 16); };
    pick(); addEventListener('resize', pick); return () => removeEventListener('resize', pick);
  }, []);

  /* the engine: entrance (image-gated, in view), orbit, pointer proximity, scroll dispersal */
  useEffect(() => {
    const el = hero.current; if (!el) return;
    const N = count;
    let raf = 0, t0 = 0, cardsT0 = 0, started = false, running = false, entranceDone = !motion;
    let mx = -1e5, my = -1e5, lastMove = 0, touchT = 0;
    const prox = new Array(N).fill(1);
    let hoverIdx: number | null = null;

    const geom = () => {
      const W = el.clientWidth, H = el.clientHeight, compact = W < 640 || Math.min(W, H) < 560;
      const ch = clamp(Math.min(W, H) * (compact ? 0.15 : 0.13), compact ? 58 : 70, compact ? 84 : 132), cw = ch * 0.83;
      const top = 84; // keep the ring clear of the fixed header
      let R = compact ? Math.min(W / 2 - cw / 2 - 12, (H - top) / 2 - ch / 2 - 12) : Math.min(0.345 * Math.min(W, H) * 1.18, (H - top) / 2 - ch / 2 - 14);
      R = Math.max(R / 1.045, 110); // leave room for the breathing (up to +4.5%) so no card touches the edges
      return { W, H, ch, cw, R, compact, top };
    };
    const progress = () => {
      const s = stage.current; if (!s || !motion) return 0;
      const r = s.getBoundingClientRect(); const travel = s.offsetHeight - innerHeight;
      return travel > 0 ? clamp(-r.top / travel) : 0;
    };

    const frame = (now: number) => {
      const { W, H, ch, cw, R, compact, top } = geom();
      const t = (now - t0) / 1000;
      const pr = progress();
      if (pr > 0.001 && !entranceDone) { entranceDone = true; setGo(true); setSupport(true); }
      const breath = 1 + 0.035 * Math.sin(1.35 * t) + 0.01 * Math.sin(0.45 * t);
      const cx = W / 2, cy = top + (H - top) / 2;
      const scatter = smooth(0.06, 0.42, pr);
      const pointerLive = now - lastMove < 120 || mx > -1e4;
      let nearest = -1, nd = 1e9;
      for (let i = 0; i < N; i++) {
        const c = cards.current[i]; if (!c) continue;
        // entrance
        let e = 1;
        if (motion && !entranceDone) e = started ? clamp((now - cardsT0 - i * 44) / 950) : 0;
        const eb = e >= 1 ? 1 : backOut(e);
        const ang = (2 * Math.PI * i) / N - Math.PI / 2 + (motion ? 0.085 * t : 0) - 0.55 * (1 - eb);
        const rr = R * lerp(0.86, 1, eb) * (motion ? breath : 1);
        let x = cx + Math.cos(ang) * rr, y = cy + Math.sin(ang) * rr;
        // dispersal: each card glides out to an evenly spaced place on a frame around the stage edge (fully on screen),
        // keeping its place in the ring order, and keeps circling slowly along that frame
        if (scatter > 0) { const [fx, fy] = framePoint(ang, W, H, cw, ch, top); x = lerp(x, fx, scatter); y = lerp(y, fy, scatter); }
        const ss = 0.92;
        // pointer proximity
        const dx = mx - x, dy = my - y, d = Math.hypot(dx, dy);
        const target = pointerLive && d < 640 ? 1 + 0.2 * (() => { const k = clamp(1 - d / 640); return k * k * (3 - 2 * k); })() : 1;
        prox[i] += (target - prox[i]) * 0.14;
        if (d < 88 && d < nd) { nd = d; nearest = i; }
        const sc = lerp(0.55, 1, eb) * prox[i] * lerp(1, ss, scatter);
        c.style.width = `${cw}px`; c.style.height = `${ch}px`; c.style.borderRadius = `${ch * 0.12}px`;
        c.style.transform = `translate3d(${(x - cw / 2).toFixed(1)}px,${(y - ch / 2).toFixed(1)}px,0) scale(${sc.toFixed(4)})`;
        // small screens have no room at the edges: the cards fade as they disperse, leaving the statement clear
        c.style.opacity = String(Math.min(1, 2.5 * e) * (compact ? 1 - scatter : 1));
      }
      if (nearest !== hoverIdx) { hoverIdx = nearest === -1 ? null : nearest; setHovered(hoverIdx); }
      // heading out, statement in, figures in
      if (heading.current) {
        const h = smooth(0, 0.18, pr);
        heading.current.style.opacity = String(1 - h);
        heading.current.style.transform = `translateY(${-36 * h}px) scale(${1 - 0.04 * h})`;
        heading.current.style.visibility = h >= 1 ? 'hidden' : 'visible';
      }
      // the client row belongs to the ring view: it steps aside before the cards reach the frame
      if (clients.current) {
        const c = smooth(0.03, 0.16, pr);
        clients.current.style.opacity = String(1 - c);
        clients.current.style.transform = `translateY(${16 * c}px)`;
        clients.current.style.visibility = c >= 1 ? 'hidden' : 'visible';
      }
      if (statement.current && motion) {
        const sIn = smooth(0.26, 0.38, pr);
        statement.current.style.opacity = String(sIn);
        statement.current.style.transform = `translateY(${24 * (1 - sIn)}px)`;
        const rv = clamp((pr - 0.26) / 0.26), n = chars.current.length;
        chars.current.forEach((s, k) => { if (s) s.style.opacity = k / n < rv ? '1' : '0.16'; });
      }
      if (figs.current && motion) {
        const f = smooth(0.5, 0.6, pr);
        figs.current.style.opacity = String(f);
        figs.current.style.transform = `translateY(${20 * (1 - f)}px)`;
      }
      raf = running ? requestAnimationFrame(frame) : 0;
    };

    const start = () => {
      if (started) return; started = true;
      setGo(true);
      cardsT0 = performance.now() + 1150;
      window.setTimeout(() => { if (!entranceDone) { entranceDone = true; setSupport(true); } }, 1150 + (N - 1) * 44 + 950);
    };
    // image-gated entrance: wait for every card photo (load or error), and for the section to be on screen
    const imgs = cards.current.slice(0, N).map((c) => c?.querySelector('img')).filter(Boolean) as HTMLImageElement[];
    // (decode(), not just load: the photo must be ready to paint, or a card can flash in as an empty tile)
    const ready = (im: HTMLImageElement) => (im.decode ? im.decode().catch(() => undefined) : Promise.resolve());
    const loaded = Promise.all(imgs.map((im) => (im.complete ? ready(im) : new Promise<void>((r) => { im.onload = () => { ready(im).then(() => r()); }; im.onerror = () => r(); }))));
    let seen = false, ok = false;
    const io = new IntersectionObserver(([en]) => {
      if (en.isIntersecting) { seen = true; if (ok && motion) start(); if (!running) { running = true; raf = requestAnimationFrame(frame); } }
      else { running = false; }
    }, { threshold: 0.15 });
    io.observe(el);
    loaded.then(() => { ok = true; if (seen && motion) start(); });
    t0 = performance.now();

    const move = (e: MouseEvent) => { const r = el.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; lastMove = performance.now(); };
    const leave = () => { mx = my = -1e5; };
    const touch = (e: TouchEvent) => { const p = e.touches[0]; if (!p) return; const r = el.getBoundingClientRect(); mx = p.clientX - r.left; my = p.clientY - r.top; lastMove = performance.now(); clearTimeout(touchT); touchT = window.setTimeout(leave, 900); };
    addEventListener('mousemove', move, { passive: true }); document.addEventListener('mouseleave', leave);
    addEventListener('touchstart', touch, { passive: true }); addEventListener('touchmove', touch, { passive: true });
    if (!motion) { running = true; frame(performance.now()); running = false; }
    return () => {
      cancelAnimationFrame(raf); io.disconnect(); clearTimeout(touchT);
      removeEventListener('mousemove', move); document.removeEventListener('mouseleave', leave);
      removeEventListener('touchstart', touch); removeEventListener('touchmove', touch);
    };
  }, [count, motion]);

  const openList = () => { setList(true); requestAnimationFrame(() => scrollTo('#pf-list', -90)); };

  return (
    <section id="portfolio" aria-labelledby="pf-title" className="relative bg-[#0262a6] text-white">
      <div ref={stage} className={motion ? 'relative h-[300vh]' : 'relative'}>
        <div ref={hero} className={`${motion ? 'sticky top-0 h-[100vh]' : 'relative h-[100vh]'} isolate min-h-[520px] overflow-hidden`}>
          {/* stage light, brand blues only */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_50%_55%_at_50%_50%,rgba(11,121,191,.9),rgba(2,98,166,1)_75%)]" />

          {/* the ring: real project photographs */}
          {CARDS.slice(0, count).map((c, i) => {
            const a = assets[c.key];
            return (
              <div key={c.key} ref={(el) => { cards.current[i] = el; }} data-hovered={hovered === i}
                className="group absolute left-0 top-0 z-10 overflow-hidden bg-[#0b79bf] opacity-0 shadow-[0_14px_30px_-14px_rgba(1,40,70,.6)] transition-shadow duration-300 ease-[cubic-bezier(.4,0,.2,1)] will-change-transform data-[hovered=true]:z-20 data-[hovered=true]:shadow-[0_26px_50px_-16px_rgba(1,40,70,.85)]"
                style={{ width: 100, height: 120 }}>
                <img src={a.src} alt={a.alt} decoding="async" className="absolute inset-0 h-full w-full object-cover" />
                <span aria-hidden="true" className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-white/20" style={{ borderRadius: 'inherit' }} />
                <span className="pointer-events-none absolute inset-x-1 bottom-1 translate-y-2 rounded-[6px] bg-[#0262a6]/85 px-1.5 py-1 text-center text-[9px] font-medium leading-tight text-white opacity-0 backdrop-blur-sm transition-[opacity,transform] duration-300 group-data-[hovered=true]:translate-y-0 group-data-[hovered=true]:opacity-100">{c.cap}</span>
              </div>
            );
          })}

          {/* centred heading + call to action */}
          <div ref={heading} className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center px-6 pt-[84px]">
            <div className="text-center" style={{ opacity: go ? 1 : 0, transform: go ? 'none' : 'translateY(26px)', filter: go ? 'blur(0)' : 'blur(10px)', transition: `opacity 1650ms ${EASE} 300ms, transform 1650ms ${EASE} 300ms, filter 1650ms ${EASE} 300ms` }}>
              <h2 id="pf-title" className="text-[clamp(2rem,1rem+3vw,3.6rem)] font-medium leading-[1.06] tracking-[-0.035em] max-[820px]:text-[32px]">
                Every project,<br /><span className="text-sun">on the record.</span>
              </h2>
              <button type="button" onClick={openList} className="pointer-events-auto mt-6 inline-flex h-11 items-center rounded-full bg-white px-6 text-[0.95rem] font-medium text-ink transition-colors duration-300 hover:bg-sun hover:text-white focus-visible:bg-sun focus-visible:text-white">
                View all {credentials.length} projects
              </button>
              {/* supporting row: system types (under the button, as in the reference) */}
              <div className="mt-4 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[0.78rem] text-white/70 max-[820px]:hidden" style={{ opacity: support ? 1 : 0, transform: support ? 'none' : 'translateY(10px)', transition: `opacity 620ms ${EASE}, transform 620ms ${EASE}` }}>
                {CATS.map((c) => <span key={c.id}>{c.label} <span className="font-semibold text-white">{credentials.filter((x) => x.cats.includes(c.id)).length}</span></span>)}
              </div>
            </div>
          </div>

          {/* supporting row: clients (bottom right on desktop, centred footer on smaller screens) */}
          {/* (outer element follows the scroll; the inner one carries the entrance transition) */}
          <div ref={clients} className="absolute bottom-5 right-6 z-30 max-[820px]:bottom-10 max-[820px]:left-0 max-[820px]:right-0">
            <div className="flex items-center gap-4 text-[0.78rem] text-white/65 max-[820px]:justify-center" style={{ opacity: support ? 1 : 0, transform: support ? undefined : 'translateY(10px)', transition: `opacity 620ms ${EASE}, transform 620ms ${EASE}` }}>
              <span className="whitespace-nowrap max-[480px]:hidden">Trusted by</span>
              {LOGOS.map((l) => <span key={l} className="grid h-8 place-items-center rounded-[8px] bg-white px-2.5 max-[820px]:h-7 max-[820px]:px-2"><img src={`/logos/${l}.webp`} alt={l.replace('-', ' ')} className="h-4 w-auto max-w-[58px] object-contain max-[820px]:h-3.5 max-[820px]:max-w-[44px]" /></span>)}
            </div>
          </div>

          {/* the statement that replaces the heading as the ring disperses */}
          {motion && (
            <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center px-6 pt-[84px]">
              {/* (narrower than the frame of cards on desktop and tablet; phones fade the cards instead) */}
              <div className="w-full max-w-[min(900px,calc(100%-250px))] text-center max-[639px]:max-w-full">
                <div ref={statement} className="opacity-0">
                  <p className="mx-auto max-w-[820px] text-balance text-[clamp(1.4rem,0.95rem+1.45vw,2.35rem)] font-normal leading-[1.22] tracking-[-0.025em]" aria-label={STATEMENT}>
                    {words.map((w, wi) => (
                      <Fragment key={wi}>
                        <span aria-hidden="true" className="inline-block whitespace-nowrap">
                          {w.split('').map((ch) => { const k = ci++; return <span key={k} ref={(el) => { chars.current[k] = el; }} style={{ opacity: 0.16, transition: 'opacity .25s linear' }}>{ch}</span>; })}
                        </span>
                        {wi < words.length - 1 ? ' ' : ''}
                      </Fragment>
                    ))}
                  </p>
                </div>
                <div ref={figs} className="pointer-events-auto mx-auto mt-[clamp(28px,5vh,48px)] grid max-w-[860px] grid-cols-2 gap-x-8 gap-y-6 opacity-0 md:grid-cols-4">
                  {FIGS.map((f) => (
                    <div key={f.l} className="border-t border-white/25 pt-4 text-left">
                      <p className="num whitespace-nowrap text-[clamp(1.7rem,1.1rem+1.4vw,2.5rem)] font-light leading-none tracking-[-0.04em]">{f.v}{f.u && <span className="ml-1.5 text-[0.42em] font-normal tracking-normal text-sun">{f.u}</span>}</p>
                      <p className="mt-2.5 text-[0.8rem] leading-snug text-white/70 xl:whitespace-nowrap">{f.l}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* reduced motion: the statement and figures in normal flow */}
      {!motion && (
        <div className="wrap pb-16 text-center">
          <p className="mx-auto max-w-[880px] text-[clamp(1.4rem,1rem+1.6vw,2.4rem)] font-medium leading-snug">{STATEMENT}</p>
        </div>
      )}

      {/* the full record */}
      <div id="pf-list" className="wrap pb-[clamp(64px,8vw,120px)]">
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/20 pt-8">
          <p className="text-[0.85rem] text-white/70">Names, capacities and dates as listed in the Arcedo company profile.</p>
          <button type="button" aria-expanded={list} onClick={() => setList((v) => !v)}
            className="inline-flex h-12 items-center gap-2.5 rounded-full bg-white px-6 text-[0.9rem] font-semibold text-ink transition-colors hover:bg-sun hover:text-white">
            <List size={17} aria-hidden="true" />{list ? 'Hide the list' : `View all ${credentials.length} as a list`}
          </button>
        </div>
        {list && <div className="mt-6"><CredentialList /></div>}
      </div>
    </section>
  );
}

