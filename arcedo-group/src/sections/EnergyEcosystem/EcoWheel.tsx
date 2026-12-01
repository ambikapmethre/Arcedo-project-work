import { useEffect, useRef, useState, type ReactNode } from 'react';
import { gsap } from 'gsap';
import { companies } from '../../data/companies';
import { ecosystemTaglines } from '../../data/content';
import { assets } from '../../data/assets';

/*
 * Ecosystem wheel, adapted from the Delta Cafés sensory wheel (Details aa10510b…):
 *  • outlined doughnut sectors (cutout 55%) around a centred identity;
 *  • entrance once in view: each sector sweeps open and its radii grow from 60% to 100%
 *    (800ms, quartic ease-out, 80ms stagger); logos fade/scale 0.6 → 1 (0.6s, 0.3s + i·0.05s);
 *    the centre resolves from opacity 0 / scale 0.9 (1.75s power4.inOut, 0.75s delay);
 *  • hover/active: the sector fills pale, gains a soft shadow, its logo scales to 1.1;
 *  • a dark callout with a tail follows the pointer (position lerp 0.2, tilt from horizontal lag ±10°).
 * Adapted for Arcedo: six equal sectors (companies are not percentages), logos stay upright so the
 * names are legible, and the PPT's three group taglines run around the outer ring.
 */
const C = 500, R = 430, r = 0.55 * 430, GAP = 2.6;
/* clockwise from lower-left, mirroring the PPT's left-to-right order around the arc */
const ANGLES = [150, 210, 270, 330, 30, 90];
const rad = (d: number) => (d * Math.PI) / 180;
const pt = (a: number, rr: number) => `${(C + rr * Math.cos(rad(a))).toFixed(2)} ${(C + rr * Math.sin(rad(a))).toFixed(2)}`;
function sector(i: number, sweep = 1, grow = 1) {
  const a0 = ANGLES[i] - 30 + GAP / 2;
  const a1 = a0 + (60 - GAP) * sweep;
  const ro = R * (0.6 + 0.4 * grow), ri = r * (0.6 + 0.4 * grow);
  const large = a1 - a0 > 180 ? 1 : 0;
  return `M ${pt(a0, ro)} A ${ro} ${ro} 0 ${large} 1 ${pt(a1, ro)} L ${pt(a1, ri)} A ${ri} ${ri} 0 ${large} 0 ${pt(a0, ri)} Z`;
}
const arcPath = (from: number, to: number, rr: number) => `M ${pt(from, rr)} A ${rr} ${rr} 0 0 1 ${pt(to, rr)}`;

type Props = {
  active: number | null;        // selected company index, null = overview
  all: boolean;                 // complete-ecosystem state
  onPick: (i: number) => void;
  reduced: boolean;
  centre?: ReactNode;           // replaces the default centre (logo + state label)
};

export function EcoWheel({ active, all, onPick, reduced, centre: centreContent }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const paths = useRef<(SVGPathElement | null)[]>([]);
  const logos = useRef<(HTMLDivElement | null)[]>([]);
  const centre = useRef<HTMLDivElement>(null);
  const pop = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState<number | null>(null);
  const [entered, setEntered] = useState(reduced);

  /* entrance (once) */
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    if (reduced) { setEntered(true); return; }
    const state = companies.map(() => ({ s: 0, g: 0 }));
    const draw = () => state.forEach((st, i) => paths.current[i]?.setAttribute('d', sector(i, Math.max(0.001, st.s), st.g)));
    draw();
    gsap.set(logos.current, { autoAlpha: 0, scale: 0.6 });
    gsap.set(centre.current, { autoAlpha: 0, scale: 0.9 });
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      state.forEach((st, i) => gsap.to(st, { s: 1, g: 1, duration: 0.8, ease: 'power4.out', delay: i * 0.08, onUpdate: draw }));
      gsap.to(logos.current, { autoAlpha: 1, scale: 1, duration: 0.6, ease: 'power3.out', delay: (i) => 0.3 + i * 0.05 });
      gsap.to(centre.current, { autoAlpha: 1, scale: 1, duration: 1.75, delay: 0.75, ease: 'power4.inOut', onComplete: () => setEntered(true) });
    }, { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, [reduced]);

  /* pointer-following callout */
  useEffect(() => {
    const el = root.current, p = pop.current;
    if (!el || !p || reduced) return;
    let tx = 0, ty = 0, x = 0, y = 0, rot = 0, raf = 0, on = false;
    const move = (e: PointerEvent) => {
      const b = el.getBoundingClientRect();
      tx = e.clientX - b.left - p.offsetWidth / 2; ty = e.clientY - b.top - p.offsetHeight - 36;
      if (!on) { x = tx; y = ty; on = true; }
    };
    const loop = () => {
      const px = x;
      x += (tx - x) * 0.2; y += (ty - y) * 0.2;
      rot += (Math.max(-10, Math.min(10, (x - px) * 0.6)) - rot) * 0.25;
      p.style.transform = `translate3d(${x}px,${y}px,0) rotate(${rot}deg)`;
      raf = requestAnimationFrame(loop);
    };
    el.addEventListener('pointermove', move);
    raf = requestAnimationFrame(loop);
    return () => { el.removeEventListener('pointermove', move); cancelAnimationFrame(raf); };
  }, [reduced]);

  const lit = (i: number) => all || hover === i || (hover === null && active === i);
  const shown = hover ?? active;

  return (
    <div ref={root} className="relative aspect-square w-full select-none" onPointerLeave={() => setHover(null)}>
      <svg viewBox="0 0 1000 1000" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden="true">
        <defs>
          <filter id="ecoShadow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="16" stdDeviation="18" floodColor="#0262a6" floodOpacity="0.16" />
          </filter>
          {[[125, 235], [245, 355], [5, 115]].map(([a, b], k) => <path key={k} id={`ecoTag${k}`} d={arcPath(a, b, R + 34)} fill="none" />)}
        </defs>
        {/* faint guide rings */}
        <circle cx={C} cy={C} r={R + 14} fill="none" stroke="rgba(2,98,166,.10)" strokeWidth="1" />
        <circle cx={C} cy={C} r={r - 14} fill="none" stroke="rgba(2,98,166,.10)" strokeWidth="1" strokeDasharray="3 6" />
        {companies.map((c, i) => (
          <path
            key={c.id} ref={(el) => { paths.current[i] = el; }} d={sector(i)}
            filter={lit(i) ? 'url(#ecoShadow)' : undefined}
            className="cursor-pointer transition-[fill,stroke] duration-[220ms] ease-out"
            fill={lit(i) ? (all && hover !== i && active !== i ? 'rgba(255,255,255,.75)' : '#e8f1f8') : 'rgba(255,255,255,0)'}
            stroke={lit(i) ? 'rgba(255,255,255,.9)' : 'rgba(2,98,166,.28)'} strokeWidth={lit(i) ? 2 : 1}
            onPointerEnter={() => setHover(i)}
            onClick={() => onPick(i)}
          />
        ))}
        {ecosystemTaglines.map((t, k) => (
          <text key={k} className="fill-[var(--ink-soft)] text-[17px] font-medium uppercase tracking-[0.16em]">
            <textPath href={`#ecoTag${k}`} startOffset="50%" textAnchor="middle">{t}</textPath>
          </text>
        ))}
      </svg>

      {/* logos: upright, at each sector's centroid */}
      {companies.map((c, i) => {
        const a = rad(ANGLES[i]), m = ((R + r) / 2 / 1000) * 100;
        return (
          <div key={c.id} ref={(el) => { logos.current[i] = el; }} className="pointer-events-none absolute w-[20%]"
            style={{ left: `${50 + m * Math.cos(a)}%`, top: `${50 + m * Math.sin(a)}%`, translate: '-50% -50%' }}>
            <img src={c.logo} alt="" className="mx-auto max-h-[78px] w-auto max-w-full object-contain transition-transform duration-300" style={{ transform: `scale(${lit(i) && !all ? 1.1 : 1})` }} />
            {c.status === 'planned' && <span className="mx-auto mt-1 block w-fit rounded-full border border-[var(--sun-text)] px-2 py-0.5 text-[0.58rem] font-semibold uppercase tracking-[0.12em] text-[var(--sun-text)]">Planned</span>}
          </div>
        );
      })}

      {/* centre identity */}
      <div ref={centre} className={`pointer-events-none absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center text-center ${centreContent ? 'w-[46%]' : 'w-[38%]'}`}>
        {centreContent ?? <img src={assets.logo.src} alt="Arcedo" className="w-[72%]" />}
        <p key={String(shown) + all} className={`label text-ink-soft animate-[panelIn_.5s_var(--ease)_both] ${centreContent ? 'mt-4' : 'mt-[8%]'}`}>
          {all ? '6 companies · 1 ecosystem' : shown === null ? 'Arcedo Group' : companies[shown].stage}
        </p>
      </div>

      {/* pointer callout */}
      {!reduced && (
        <div ref={pop} aria-hidden="true" className={`pointer-events-none absolute left-0 top-0 z-10 transition-opacity duration-300 ${hover !== null && entered ? 'opacity-100' : 'opacity-0'}`}>
          <div className="rounded-xl bg-navy/85 px-5 py-3 text-center text-white backdrop-blur-md">
            <p className="whitespace-nowrap text-[0.95rem] font-semibold">{hover !== null ? companies[hover].name : ''}</p>
            <p className="whitespace-nowrap text-xs text-white/70">{hover !== null ? companies[hover].role : ''}</p>
          </div>
          <svg width="30" height="12" viewBox="0 0 45 18" className="mx-auto -mt-px block fill-navy/85"><path d="M44.818 0a6 6 0 0 0-4.243 1.758L26.651 15.682a6 6 0 0 1-8.484 0L4.243 1.758A6 6 0 0 0 0 0z" /></svg>
        </div>
      )}
    </div>
  );
}
