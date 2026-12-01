import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CurveCrest } from '../../components/motion/CurveCrest';
import { useMediaQuery, useReducedMotion } from '../../hooks';
import { assets } from '../../data/assets';
import { fanCompanies, fanGroups, fanStates, systemsSolutions } from '../../data/ecosystemOverview';
import { useScrollTo } from '../../components/motion/SmoothScroll';
import { COMPANY_EVT, onEvt } from '../../utils/events';
import { BatteryCharging, House, IndianRupee, PlugZap, Recycle, Sun, type LucideIcon } from 'lucide-react';

/*
 * SECTION 01 · THE ENERGY ECOSYSTEM OVERVIEW
 * The PPT's half-wheel (slides 3, 9, 11, 18) as one scroll-driven story:
 *   overview → businesses & homes → Arcedo Systems solutions → tomorrow & storage → mobility & circularity → all
 * The wheel turns so the group in focus rises to the top, upright, under its headline; the others dim.
 * The Arcedo Systems state recedes the rings and fans five solution petals out of the core with callouts.
 * Desktop: pinned, scrubbed, snapping to states. Phones / reduced motion: same wheel, tap the steps.
 */

/* ---------- geometry (SVG units) ---------- */
const W = 1200, H = 640, CX = 600, CY = 620;
const R = { core: 118, ring: 150, photo: 322, logo: 420, band: 515 };
const rad = (d: number) => (d * Math.PI) / 180;
const P = (a: number, r: number) => [CX + r * Math.cos(rad(a)), CY + r * Math.sin(rad(a))] as const;
const f = (n: number) => n.toFixed(2);
function wedge(a0: number, a1: number, r0: number, r1: number) {
  const [x0, y0] = P(a0, r1), [x1, y1] = P(a1, r1), [x2, y2] = P(a1, r0), [x3, y3] = P(a0, r0);
  const lg = a1 - a0 > 180 ? 1 : 0;
  return `M${f(x0)} ${f(y0)} A${r1} ${r1} 0 ${lg} 1 ${f(x1)} ${f(y1)} L${f(x2)} ${f(y2)} A${r0} ${r0} 0 ${lg} 0 ${f(x3)} ${f(y3)} Z`;
}
function bbox(a0: number, a1: number, r0: number, r1: number) {
  const pts = [P(a0, r0), P(a0, r1), P(a1, r0), P(a1, r1), P((a0 + a1) / 2, r1)];
  for (let a = Math.ceil(a0 / 90) * 90; a < a1; a += 90) pts.push(P(a, r1));
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  return { x: Math.min(...xs), y: Math.min(...ys), w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys) };
}
const arc = (a0: number, a1: number, r: number) => { const [x0, y0] = P(a0, r), [x1, y1] = P(a1, r); return `M${f(x0)} ${f(y0)} A${r} ${r} 0 0 1 ${f(x1)} ${f(y1)}`; };
const SEG = 180 / fanCompanies.length;                      // 30° per company
const segA = (i: number) => [180 + i * SEG, 180 + (i + 1) * SEG] as const;
const POP = 16;                                             // focused segments lift outward by this much (no rotation)
const PETAL_A = [207, 238.5, 270, 301.5, 333];              // slide-9 petals
/* "Closing the loop": one energy loop around the whole group, with a stage node per company */
const LOOP_R = 572, LOOP_Y = CY + 14;
const LOOP_PATH = `M${CX - LOOP_R} ${CY} A${LOOP_R} ${LOOP_R} 0 0 1 ${CX + LOOP_R} ${CY} L${CX + LOOP_R} ${LOOP_Y} L${CX - LOOP_R} ${LOOP_Y} Z`;
const LOOP_LEN = Math.PI * LOOP_R + 2 * (LOOP_Y - CY) + 2 * LOOP_R;
const LOOP_DUR = 7;   // seconds per lap
const LOOP_NODES: { a: number; label: string; icon: LucideIcon; planned?: boolean }[] = [
  { a: 195, label: 'Generate', icon: Sun }, { a: 225, label: 'Power homes', icon: House }, { a: 255, label: 'Finance', icon: IndianRupee },
  { a: 285, label: 'Store', icon: BatteryCharging }, { a: 315, label: 'Charge', icon: PlugZap }, { a: 345, label: 'Recover', icon: Recycle, planned: true },
];
const loopFrac = (a: number) => (((a - 180) / 180) * Math.PI * LOOP_R) / LOOP_LEN;
/* a node flares when the pulse passes: keyTimes around its position on the lap */
const flare = (fr: number, lo: string, hi: string) => ({ values: `${lo};${lo};${hi};${lo};${lo}`, keyTimes: `0;${(fr - 0.025).toFixed(3)};${fr.toFixed(3)};${(fr + 0.06).toFixed(3)};1` });

/* callout card centres (bigger cards, clear of the petals and of each other) */
const CARD_W = 310, CARD_H = 104;
const CALLOUT = [{ x: 105, y: 470 }, { x: 205, y: 250 }, { x: 600, y: 96 }, { x: 995, y: 250 }, { x: 1095, y: 470 }];
/* wrap "a · b · c · d" onto lines of at most `max` characters, breaking only at the separators */
function wrapDetail(t: string, max = 30) {
  const parts = t.split(' · '), lines: string[] = [];
  let cur = '';
  parts.forEach((p) => { const next = cur ? `${cur} · ${p}` : p; if (next.length > max && cur) { lines.push(cur); cur = p; } else cur = next; });
  if (cur) lines.push(cur);
  return lines;
}

export function EnergyEcosystem() {
  const reduced = useReducedMotion();
  const desktop = useMediaQuery('(min-width: 1024px)');
  const scrubbed = desktop && !reduced;
  const scrollTo = useScrollTo();

  const section = useRef<HTMLElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const heads = useRef<(HTMLDivElement | null)[]>([]);
  const arrow = useRef<SVGPathElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const stRef = useRef<ScrollTrigger | null>(null);
  const arrowMask = useRef<SVGPathElement>(null);
  const [active, setActive] = useState(0);
  const [built, setBuilt] = useState(reduced);

  const ids = useMemo(() => ({ clip: (k: string) => `eco-clip-${k}`, tag: (g: number, l: number) => `eco-tag-${g}-${l}` }), []);

  /* ---------- one-time build-up of the wheel when it enters (slide 3 assembling) ---------- */
  useEffect(() => {
    const el = svg.current;
    if (!el) return;
    if (reduced) { setBuilt(true); return; }
    const q = gsap.utils.selector(el);
    gsap.set(q('[data-core]'), { scale: 0, svgOrigin: `${CX} ${CY}` });
    gsap.set(q('[data-photo]'), { scale: 0.55, autoAlpha: 0, svgOrigin: `${CX} ${CY}` });
    gsap.set(q('[data-tile]'), { autoAlpha: 0 });
    gsap.set(q('[data-tagline-in]'), { autoAlpha: 0 });
    const band = q('[data-band]')[0] as unknown as SVGPathElement;
    const len = band.getTotalLength();
    gsap.set(band, { strokeDasharray: len, strokeDashoffset: len });
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      gsap.timeline({ onComplete: () => setBuilt(true) })
        .to(q('[data-core]'), { scale: 1, duration: 0.9, ease: 'back.out(1.4)' }, 0)
        .to(q('[data-photo]'), { scale: 1, autoAlpha: 1, duration: 1.1, ease: 'expo.out', stagger: 0.09 }, 0.25)
        .to(band, { strokeDashoffset: 0, duration: 1.4, ease: 'power3.inOut' }, 0.35)
        .to(q('[data-tile]'), { autoAlpha: 1, duration: 0.7, ease: 'power2.out', stagger: 0.08 }, 0.8)
        .to(q('[data-tagline-in]'), { autoAlpha: 1, duration: 0.8, ease: 'power2.out', stagger: 0.12 }, 1.2);
    }, { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, [reduced]);

  /* ---------- the story timeline: one label per state ---------- */
  useEffect(() => {
    const el = svg.current;
    if (!el) return;
    const q = gsap.utils.selector(el);
    const fan = q('[data-fan]')[0];
    const rings = q('[data-rings]')[0];
    const dims = fanCompanies.map((_, i) => q(`[data-dim="${i}"]`)[0]);
    const segs = fanCompanies.map((_, i) => q(`[data-seg="${i}"]`)[0]);
    const glows = fanCompanies.map((_, i) => q(`[data-glow="${i}"]`)[0]);
    const tags = fanGroups.map((_, g) => q(`[data-tagline="${g}"]`)[0]);
    const petals = q('[data-petal]'), callouts = q('[data-callout]');
    const coreLogo = q('[data-core-logo]')[0], coreSys = q('[data-core-sys]')[0];
    const hs = heads.current.filter(Boolean) as HTMLDivElement[];
    const ar = arrowMask.current ?? arrow.current!;
    const arLen = ar.getTotalLength();

    gsap.set(fan, { svgOrigin: `${CX} ${CY}`, rotation: 0, scale: 1 });
    gsap.set(rings, { svgOrigin: `${CX} ${CY}` });
    gsap.set(dims, { opacity: 0 });
    gsap.set(segs, { x: 0, y: 0 });
    gsap.set(glows, { autoAlpha: 0 });
    gsap.set(petals, { scale: 0, autoAlpha: 0, svgOrigin: `${CX} ${CY}` });
    gsap.set(callouts, { autoAlpha: 0, y: 12 });
    gsap.set(coreSys, { autoAlpha: 0 });
    gsap.set(hs, { autoAlpha: 0, y: 28 });
    gsap.set(hs[0], { autoAlpha: 1, y: 0 });
    gsap.set(ar, { strokeDasharray: arLen, strokeDashoffset: arLen });
    const loop = q('[data-loop]')[0], loopLine = q('[data-loop-line]')[0] as unknown as SVGPathElement, loopNodes = q('[data-loop-node]');
    gsap.set(loop, { autoAlpha: 0 });
    gsap.set(loopLine, { strokeDasharray: `${LOOP_LEN}`, strokeDashoffset: LOOP_LEN });
    gsap.set(loopNodes, { scale: 0, transformOrigin: '50% 50%' });

    const tl = gsap.timeline({ paused: true, defaults: { ease: 'power2.inOut', duration: 0.6 } });
    tl.addLabel('s0', 0);
    let t = 0;
    fanStates.forEach((st, k) => {
      if (k === 0) return;
      const at = t + 0.25;                                   // a short hold on the previous state
      const prev = hs[k - 1], next = hs[k];
      tl.to(prev, { autoAlpha: 0, y: -24, duration: 0.35, ease: 'power2.in' }, at)
        .to(next, { autoAlpha: 1, y: 0, duration: 0.45, ease: 'power3.out' }, at + 0.3);
      const focus = st.group;
      // the wheel never turns: the focused pair lifts outward in place, glows, and the rest dims
      tl.to(fan, { scale: focus !== undefined ? 1.03 : 1, duration: 0.6 }, at);
      fanCompanies.forEach((_, i) => {
        const inFocus = focus !== undefined && fanGroups[focus].companies.includes(i);
        const lit = focus === undefined ? !st.drill : inFocus;
        const mid = 180 + (i + 0.5) * SEG;
        tl.to(dims[i], { opacity: lit ? 0 : 0.66, duration: 0.5 }, at)
          .to(segs[i], { x: inFocus ? Math.cos(rad(mid)) * POP : 0, y: inFocus ? Math.sin(rad(mid)) * POP : 0, duration: 0.55, ease: 'back.out(1.6)' }, at + 0.05)
          .to(glows[i], { autoAlpha: inFocus ? 1 : 0, duration: 0.4 }, at + 0.15);
      });
      tags.forEach((g, gi) => tl.to(g, { opacity: focus === undefined ? (st.drill ? 0.15 : 1) : gi === focus ? 1 : 0.28, duration: 0.5 }, at));
      // slide-9 drill-down
      tl.to(rings, { opacity: st.drill ? 0.14 : 1, scale: st.drill ? 0.94 : 1, duration: 0.6 }, at)
        .to(petals, st.drill ? { scale: 1, autoAlpha: 1, duration: 0.5, ease: 'expo.out', stagger: 0.05 } : { scale: 0, autoAlpha: 0, duration: 0.4, stagger: 0.03 }, st.drill ? at + 0.15 : at)
        .to(callouts, st.drill ? { autoAlpha: 1, y: 0, duration: 0.3, stagger: 0.05 } : { autoAlpha: 0, y: 12, duration: 0.25 }, st.drill ? at + 0.4 : at)
        .to(coreLogo, { y: st.drill ? -14 : 0, scale: st.drill ? 0.86 : 1, svgOrigin: `${CX} 560`, duration: 0.5 }, at)
        .to(coreSys, { autoAlpha: st.drill ? 1 : 0, duration: 0.4 }, at + (st.drill ? 0.3 : 0));
      // closing the loop: the energy loop draws around the whole group, its stage nodes pop in one by one
      const showLoop = st.id === 'g3' || st.id === 'all';
      tl.to(loop, { autoAlpha: showLoop ? 1 : 0, duration: 0.35 }, at + (showLoop ? 0.2 : 0))
        .to(loopLine, { strokeDashoffset: showLoop ? 0 : LOOP_LEN, duration: showLoop ? 0.8 : 0.3, ease: 'power2.inOut' }, at + (showLoop ? 0.25 : 0))
        .to(loopNodes, showLoop ? { scale: 1, duration: 0.45, ease: 'back.out(2)', stagger: 0.07 } : { scale: 0, duration: 0.25 }, at + (showLoop ? 0.45 : 0));
      // the dashed arrow from headline to group (slides 11 & 18)
      tl.to(ar, { strokeDashoffset: arLen, duration: 0.2 }, at)
        .to(ar, { strokeDashoffset: focus !== undefined ? 0 : arLen, duration: 0.35, ease: 'power2.out' }, at + 0.55);
      t = at + 1;
      tl.addLabel(`s${k}`, t);
    });
    tl.to({}, { duration: 0.25 }); // closing hold
    tlRef.current = tl;

    let st: ScrollTrigger | undefined;
    if (scrubbed && section.current) {
      const labels = fanStates.map((_, k) => tl.labels[`s${k}`] / tl.duration());
      st = ScrollTrigger.create({
        trigger: section.current, start: 'top top', end: () => `+=${innerHeight * 0.7 * (fanStates.length - 1)}`,
        pin: true, scrub: 0.8, anticipatePin: 1, animation: tl,
        snap: { snapTo: labels, directional: false, duration: { min: 0.25, max: 0.7 }, ease: 'power1.inOut', delay: 0.08 },
        onUpdate: (self) => {
          let n = 0; labels.forEach((p, k) => { if (Math.abs(self.progress - p) < Math.abs(self.progress - labels[n])) n = k; });
          setActive((a) => (a === n ? a : n));
        },
      });
    }
    stRef.current = st ?? null;
    return () => { st?.kill(); tl.kill(); tlRef.current = null; stRef.current = null; };
  }, [scrubbed]);

  /* ---------- step navigation ---------- */
  const go = useCallback((k: number) => {
    const tl = tlRef.current;
    if (!tl) return;
    const label = `s${k}`;
    if (scrubbed && stRef.current) { const st = stRef.current; scrollTo(st.start + (tl.labels[label] / tl.duration()) * (st.end - st.start) + 2); return; }
    setActive(k);
    if (reduced) tl.seek(label); else tl.tweenTo(label, { duration: 0.9, ease: 'power2.inOut' });
  }, [scrubbed, reduced, scrollTo]);

  useEffect(() => onEvt(COMPANY_EVT, (id) => {
    const i = fanCompanies.findIndex((c) => c.id === id);
    if (i < 0) return;
    const k = fanStates.findIndex((s) => s.group !== undefined && fanGroups[s.group].companies.includes(i));
    if (!scrubbed) scrollTo('#ecosystem', -10);
    go(k);
  }), [go, scrubbed, scrollTo]);

  const state = fanStates[active];

  /* ---------- SVG ---------- */
  const fanSvg = (
    <svg ref={svg} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMax meet" className="block h-full w-full overflow-visible" role="img"
      aria-label="The Arcedo ecosystem: Arcedo Systems, Suryon, Alt+, Storen, Vigor EV and EcoLoop around the Arcedo core">
      <defs>
        {fanCompanies.map((c, i) => { const [a0, a1] = segA(i); return <clipPath key={c.id} id={ids.clip(c.id)}><path d={wedge(a0, a1, R.ring, R.photo)} /></clipPath>; })}
        {PETAL_A.map((a, k) => <clipPath key={k} id={ids.clip(`p${k}`)}><path d={wedge(a - 13, a + 13, 168, 330)} /></clipPath>)}
        {fanGroups.map((_, g) => {
          const a0 = 180 + g * 60, a1 = a0 + 60;
          return [<path key={`${g}0`} id={ids.tag(g, 0)} d={arc(a0 + 2, a1 - 2, 482)} />, <path key={`${g}1`} id={ids.tag(g, 1)} d={arc(a0 + 2, a1 - 2, 452)} />];
        })}
        <filter id="eco-glow" x="-200%" y="-200%" width="500%" height="500%"><feGaussianBlur stdDeviation="3" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
        <filter id="eco-soft" x="-10%" y="-10%" width="120%" height="120%"><feDropShadow dx="0" dy="10" stdDeviation="14" floodColor="#0262a6" floodOpacity="0.35" /></filter>
      </defs>

      <g data-fan>
        <g data-rings>
          {/* outer band with the group taglines */}
          <path data-band d={arc(180, 360, (R.logo + R.band) / 2)} fill="none" stroke="rgba(2,98,166,.55)" strokeWidth={R.band - R.logo} />
          {fanGroups.map((g, gi) => (
            <g key={gi} data-tagline={gi}><g data-tagline-in>
              {g.lines.map((l, li) => (
                <text key={li} fill={li === 1 ? '#fe9732' : '#ffffff'} fontSize="17" fontWeight={li === 1 ? 600 : 500} letterSpacing="0.3">
                  <textPath href={`#${ids.tag(gi, li)}`} startOffset="50%" textAnchor="middle">{l}</textPath>
                </text>
              ))}
            </g></g>
          ))}
          {/* company segments: photo wedge + white logo tile */}
          {fanCompanies.map((c, i) => {
            const [a0, a1] = segA(i), mid = (a0 + a1) / 2, b = bbox(a0, a1, R.ring, R.photo);
            const [lx, ly] = P(mid, (R.photo + R.logo) / 2);
            return (
              <g key={c.id} data-seg={i}>
                <g data-photo>
                  <g clipPath={`url(#${ids.clip(c.id)})`}>
                    <image className="eco-drift" style={{ animationDelay: `${-i * 2.3}s` }} href={assets[c.image].src} x={b.x} y={b.y} width={b.w} height={b.h} preserveAspectRatio="xMidYMid slice" />
                  </g>
                  <path d={wedge(a0, a1, R.ring, R.photo)} fill="none" stroke="#fff" strokeWidth="3" />
                </g>
                <g data-tile>
                  <path d={wedge(a0, a1, R.photo, R.logo)} fill="#fff" stroke="#e8f1f8" strokeWidth="3" />
                  <image href={c.logo} x={-72} y={-27} width={144} height={54} preserveAspectRatio="xMidYMid meet" transform={`translate(${f(lx)} ${f(ly)}) rotate(${f(mid + 90)})`} />
                  {c.planned && <text transform={`translate(${f(P(mid, R.logo - 16)[0])} ${f(P(mid, R.logo - 16)[1])}) rotate(${f(mid + 90)})`} textAnchor="middle" fontSize="11" fontWeight="600" fill="#ef9033" letterSpacing="1.4">PLANNED</text>}
                </g>
                <path data-dim={i} d={wedge(a0, a1, R.ring, R.logo)} fill="#0262a6" />
                <g data-glow={i}><path className="eco-pulse" d={wedge(a0, a1, R.ring, R.logo)} fill="none" stroke="#fe9732" strokeWidth="4" strokeLinejoin="round" /></g>
              </g>
            );
          })}
          {/* dashed separators between groups (slide 3) */}
          {[240, 300].map((a) => { const [x0, y0] = P(a, R.ring), [x1, y1] = P(a, R.band + 6); return <line key={a} className="eco-flow-sep" x1={x0} y1={y0} x2={x1} y2={y1} stroke="#fff" strokeWidth="3" strokeDasharray="10 8" />; })}
          <path className="eco-flow" d={arc(180, 360, R.band + 2)} fill="none" stroke="rgba(255,255,255,.45)" strokeWidth="1.5" strokeDasharray="4 7" />
        </g>
      </g>

      {/* slide 9: Arcedo Systems solution petals + callouts (not rotated) */}
      <path d={arc(196, 344, 342)} fill="none" stroke="rgba(255,255,255,.55)" strokeWidth="1.5" strokeDasharray="5 7" data-petal />
      {systemsSolutions.map((s, k) => {
        const a = PETAL_A[k], b = bbox(a - 13, a + 13, 168, 330);
        return (
          <g key={s.n} data-petal filter="url(#eco-soft)">
            <image href={assets[s.image].src} x={b.x} y={b.y} width={b.w} height={b.h} preserveAspectRatio="xMidYMid slice" clipPath={`url(#${ids.clip(`p${k}`)})`} />
            <path d={wedge(a - 13, a + 13, 168, 330)} fill="none" stroke="#fff" strokeWidth="2.5" strokeLinejoin="round" />
          </g>
        );
      })}
      {systemsSolutions.map((s, k) => {
        const c = CALLOUT[k], [px, py] = P(PETAL_A[k], 340);
        const lines = wrapDetail(s.detail);
        const h = Math.max(CARD_H, 62 + (lines.length - 1) * 20 + 20); // grow the card for a 3rd detail line
        const bx = c.x - CARD_W / 2, by = c.y - h / 2;
        // the leader leaves the card edge that faces the petal
        const lx = k === 2 ? c.x : k < 2 ? bx + CARD_W : bx, ly = k === 2 ? by + h : c.y;
        return (
          <g key={s.n} data-callout className="max-lg:hidden">
            <line className="eco-flow-fast" x1={lx} y1={ly} x2={px} y2={py} stroke="#fff" strokeWidth="1.8" strokeDasharray="1 6" strokeLinecap="round" opacity=".85" />
            <circle cx={px} cy={py} r="4.5" fill="#fff" />
            <circle cx={lx} cy={ly} r="3.5" fill="#fe9732" />
            <rect x={bx} y={by} width={CARD_W} height={h} rx="12" fill="rgba(2,98,166,.7)" stroke="rgba(255,255,255,.25)" />
            <text x={bx + 20} y={by + 34} fontSize="18" fontWeight="600" fill="#fe9732">{s.title}</text>
            {lines.map((l, li) => <text key={li} x={bx + 20} y={by + 62 + li * 20} fontSize="13.5" fill="rgba(255,255,255,.88)">{l}</text>)}
          </g>
        );
      })}

      {/* live energy (continuous; omitted for reduced motion) */}
      {!reduced && (
        <g aria-hidden="true" pointerEvents="none">
          {[0, 1, 2].map((k) => (
            <circle key={`o${k}`} r="5.5" fill="#fe9732" opacity=".95" filter="url(#eco-glow)">
              <animateMotion dur="7s" begin={`${-k * 2.33}s`} repeatCount="indefinite" path={arc(181, 359, (R.core + R.ring) / 2)} keyPoints="0;1;0" keyTimes="0;0.5;1" calcMode="linear" />
            </circle>
          ))}
          {[200, 240, 300, 340].map((a, k) => {
            const [x0, y0] = P(a, R.ring), [x1, y1] = P(a, R.band);
            return (
              <circle key={`r${a}`} r="4" fill="#fe9732" filter="url(#eco-glow)">
                <animateMotion dur="3.2s" begin={`${-k * 0.8}s`} repeatCount="indefinite" path={`M${f(x0)} ${f(y0)} L${f(x1)} ${f(y1)}`} />
                <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.15;0.8;1" dur="3.2s" begin={`${-k * 0.8}s`} repeatCount="indefinite" />
              </circle>
            );
          })}
        </g>
      )}

      {/* closing the loop (mobility & circularity state, and the final recap) */}
      <g data-loop aria-hidden="true" pointerEvents="none">
        <path d={LOOP_PATH} fill="none" stroke="rgba(255,255,255,.16)" strokeWidth="10" />
        <path data-loop-line d={LOOP_PATH} fill="none" stroke="#fe9732" strokeWidth="2.2" strokeLinecap="round" />
        {!reduced && (
          <>
            {/* the pulse: a glowing head with a fading comet tail, one lap every LOOP_DUR seconds */}
            {[0, 1, 2, 3, 4, 5].map((k) => (
              <circle key={k} r={9 - k * 1.3} fill={k === 0 ? '#fff' : '#fe9732'} opacity={1 - k * 0.15} filter="url(#eco-glow)">
                <animateMotion dur={`${LOOP_DUR}s`} begin={`${-k * 0.07}s`} repeatCount="indefinite" path={LOOP_PATH} />
              </circle>
            ))}
          </>
        )}
        {LOOP_NODES.map((n) => {
          const [x, y] = P(n.a, LOOP_R), fr = loopFrac(n.a), Icon = n.icon;
          const lx = x, ly = y - 44; // label sits straight above its node (never runs off the sides)
          const ring = flare(fr, '26', '40'), glow = flare(fr, '0', '0.9');
          return (
            <g key={n.label} transform={`translate(${f(x)} ${f(y)})`}>
              <g data-loop-node>
                {!reduced && (
                  <circle r="26" fill="none" stroke="#fe9732" strokeWidth="2">
                    <animate attributeName="r" dur={`${LOOP_DUR}s`} repeatCount="indefinite" values={ring.values} keyTimes={ring.keyTimes} />
                    <animate attributeName="opacity" dur={`${LOOP_DUR}s`} repeatCount="indefinite" values={glow.values} keyTimes={glow.keyTimes} />
                  </circle>
                )}
                <circle r="22" fill="#fff" stroke={n.planned ? '#ef9033' : '#fe9732'} strokeWidth="2.5" strokeDasharray={n.planned ? '4 4' : undefined} />
                <Icon x={-11} y={-11} width={22} height={22} color="#1d75b9" strokeWidth={2} />
              </g>
              <text x={f(lx - x)} y={f(ly - y)} textAnchor="middle" dy="0.35em" fontSize="15" fontWeight="600" fill="#fff">{n.label}</text>
              {n.planned && <text x={0} y={42} textAnchor="middle" dy="0.35em" fontSize="10.5" fontWeight="600" fill="#fe9732" letterSpacing="1.2">PLANNED</text>}
            </g>
          );
        })}
      </g>

      {/* the Arcedo core */}
      <g data-core>
        <path d={arc(180, 360, (R.core + R.ring) / 2)} fill="none" stroke="#0b79bf" strokeWidth={R.ring - R.core} />
        <path d={arc(180, 360, (R.core + R.ring) / 2)} fill="none" stroke="rgba(255,255,255,.7)" strokeWidth="1.5" strokeDasharray="6 7" />
        <path d={`M${CX - R.core} ${CY} A${R.core} ${R.core} 0 0 1 ${CX + R.core} ${CY} Z`} fill="#fff" />
        <image data-core-logo href={assets.logo.src} x={CX - 88} y={CY - 76} width={176} height={62} preserveAspectRatio="xMidYMid meet" />
        <text data-core-sys x={CX} y={CY - 16} textAnchor="middle" fontSize="19" fontWeight="600" fill="#1d75b9">Arcedo Systems</text>
      </g>
    </svg>
  );

  /* ---------- headlines (HTML, one per state) ---------- */
  const headlines = fanStates.map((s, k) => {
    const g = s.group !== undefined ? fanGroups[s.group] : null;
    return (
      <div key={s.id} ref={(el) => { heads.current[k] = el; }} className="absolute inset-x-0 top-0 text-left lg:right-auto lg:max-w-[min(560px,40vw)]" aria-hidden={k !== active}>
        {k === 0 ? (
          <h2 id="eco-title" className="h2 uppercase text-white">{s.title[0]} <span className="block text-sun">{s.title[1]}</span></h2>
        ) : (
          <p className="h2 uppercase text-white" role="heading" aria-level={3}>{s.title[0]} <span className="block text-sun">{s.title[1]}</span></p>
        )}
        {s.text && <p className="lead mt-4 max-w-[46ch] text-white/80">{s.text}</p>}
        {g && (
          <ul className="mt-5 grid gap-1.5 border-l-2 border-sun pl-4 text-sm">
            {g.companies.map((i) => (
              <li key={i} className="text-white/85"><span className="font-semibold text-white">{fanCompanies[i].name}</span> · {fanCompanies[i].role}</li>
            ))}
          </ul>
        )}
      </div>
    );
  });

  const steps = (
    <ol className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:gap-0 lg:overflow-visible" aria-label="Ecosystem story">
      {fanStates.map((s, k) => (
        <li key={s.id} className="shrink-0">
          <button type="button" aria-current={k === active} onClick={() => go(k)}
            className={`flex items-center gap-3 text-left text-sm transition-colors duration-300 max-lg:rounded-full max-lg:border max-lg:px-3.5 max-lg:py-2 lg:py-1.5 ${k === active ? 'font-semibold text-white max-lg:border-white/70 max-lg:bg-white/10' : 'text-white/55 hover:text-white max-lg:border-white/25'}`}>
            <span className={`hidden h-px transition-all duration-500 lg:block ${k === active ? 'w-8 bg-sun' : 'w-4 bg-white/35'}`} aria-hidden="true" />
            {s.step}
          </button>
        </li>
      ))}
    </ol>
  );

  /* phones: the slide-9 callouts and company roles as readable text under the wheel */
  const detail = (
    <div className="mt-6 text-white" aria-live="polite">
      {state.drill ? (
        <ul className="grid gap-3">{systemsSolutions.map((s) => <li key={s.n} className="border-t border-white/15 pt-3"><p className="font-semibold text-[#fe9732]">{s.title}</p><p className="text-sm text-white/75">{s.detail}</p></li>)}</ul>
      ) : state.group !== undefined ? (
        <ul className="grid gap-3">{fanGroups[state.group].companies.map((i) => <li key={i} className="border-t border-white/15 pt-3"><p className="font-semibold">{fanCompanies[i].name}</p><p className="text-sm text-white/75">{fanCompanies[i].role}</p></li>)}</ul>
      ) : null}
    </div>
  );

  return (
    <section id="ecosystem" ref={section} aria-labelledby="eco-title"
      className={`relative isolate overflow-hidden text-white ${scrubbed ? 'h-[100svh] min-h-[680px]' : 'pb-16 pt-20'}`}
      style={{ background: 'linear-gradient(180deg, #0262a6 0%, #0b79bf 52%, #1d75b9 100%)' }}>
      <CurveCrest color="#0262a6" />
      {/* PPT texture: a faint solar field under the blue (slides 3, 9, 11, 18) */}
      <img src={assets.contactGoldenHour.src} alt="" aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 h-full w-full object-cover opacity-[.13] mix-blend-luminosity" />

      {scrubbed ? (
        <>
          <div className="wrap relative h-full pt-[calc(var(--header-h)+28px)]">
            <div className="relative h-[200px]">{headlines}</div>
            {/* dashed curved arrow (slides 11 & 18) */}
            <svg viewBox="0 0 120 140" className="pointer-events-none absolute left-[calc(var(--gutter)+min(420px,30vw))] top-[calc(var(--header-h)+150px)] h-[140px] w-[120px]" aria-hidden="true">
              <defs><mask id="eco-arrow-mask" maskUnits="userSpaceOnUse"><path ref={arrowMask} d="M12 10 C 72 6, 110 50, 88 128" fill="none" stroke="#fff" strokeWidth="8" /></mask></defs>
              <g mask="url(#eco-arrow-mask)">
                <path ref={arrow} d="M12 10 C 72 6, 110 50, 88 128" fill="none" stroke="#fff" strokeWidth="1.8" strokeDasharray="6 6" />
                <path d="M80 119 L88 130 L96 118" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </g>
            </svg>
            <div className="absolute right-[var(--gutter)] top-[calc(var(--header-h)+28px)] z-[2]">{steps}</div>
          </div>
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[min(66vh,58vw)]">{fanSvg}</div>
        </>
      ) : (
        <div className="wrap">
          <div className="relative min-h-[230px] sm:min-h-[190px]">{headlines}</div>
          <svg viewBox="0 0 120 120" className="hidden" aria-hidden="true"><path ref={arrow} d="M0 0 L1 1" /></svg>
          <div className="mt-2">{steps}</div>
          <div className="-mx-[var(--gutter)] mt-8 h-[min(62vw,520px)]">{fanSvg}</div>
          {detail}
        </div>
      )}
      {!built && <span className="sr-only">Loading the ecosystem graphic</span>}
    </section>
  );
}
