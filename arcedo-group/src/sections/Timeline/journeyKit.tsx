import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type RefObject } from 'react';
import { useInView, useReducedMotion } from '../../hooks';
import { JOURNEY, NOW_INDEX, photoOf, summaryOf } from './journeyData';

/* shared state of the journey: the chosen year, the direction of travel, keyboard and entrance */
export function useJourney() {
  const reduced = useReducedMotion();
  const [active, setActive] = useState(0);
  const [prev, setPrev] = useState(-1);
  const [root, inView] = useInView<HTMLElement>('-18% 0px');
  const [entered, setEntered] = useState(reduced);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  useEffect(() => { if (inView) setEntered(true); }, [inView]);

  const go = (i: number, focus = false) => {
    const n = Math.max(0, Math.min(JOURNEY.length - 1, i));
    if (n !== active) { setPrev(active); setActive(n); }
    if (focus) requestAnimationFrame(() => tabs.current[n]?.focus());
  };
  const onKey = (e: KeyboardEvent) => {
    const map: Record<string, number> = { ArrowRight: active + 1, ArrowLeft: active - 1, Home: 0, End: JOURNEY.length - 1 };
    if (e.key in map) { e.preventDefault(); go(map[e.key], true); }
  };
  return { reduced, active, prev, dir: active >= prev ? 1 : -1, go, onKey, tabs, root, entered, inView, y: JOURNEY[active] };
}

/* Autoplay: the journey moves on by itself, one year every `ms`, looping back to the start after the last year.
 * It runs only while the section is on screen and the tab is visible; it waits while a keyboard user is inside the
 * section or the pointer is over it (so anyone can stop it to read, WCAG 2.2.2). Choosing a year by hand restarts the count.
 * Reduced motion: off. */
export const AUTO_MS = 5500;
export function useAutoplay(root: RefObject<HTMLElement>, count: number, active: number, go: (i: number) => void, inView: boolean, reduced: boolean, ms = AUTO_MS) {
  const [stopped, setStopped] = useState(reduced);
  const [focusIn, setFocusIn] = useState(false);
  const [hover, setHover] = useState(false);
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const on = () => setVisible(document.visibilityState === 'visible');
    document.addEventListener('visibilitychange', on);
    return () => document.removeEventListener('visibilitychange', on);
  }, []);
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    // only keyboard focus pauses (a mouse click also focuses the button, and should not stop the journey)
    const fin = () => setFocusIn(el.matches(':focus-within') && !!el.querySelector(':focus-visible'));
    const fout = (e: FocusEvent) => { if (!el.contains(e.relatedTarget as Node)) setFocusIn(false); };
    const hin = () => setHover(true), hout = () => setHover(false);
    el.addEventListener('focusin', fin);
    el.addEventListener('focusout', fout);
    el.addEventListener('pointerenter', hin);
    el.addEventListener('pointerleave', hout);
    return () => {
      el.removeEventListener('focusin', fin); el.removeEventListener('focusout', fout);
      el.removeEventListener('pointerenter', hin); el.removeEventListener('pointerleave', hout);
    };
  }, [root]);
  const running = !stopped && inView && visible && !focusIn && !hover;
  useEffect(() => {
    if (!running) return;
    const t = window.setTimeout(() => go((active + 1) % count), ms);
    return () => window.clearTimeout(t);
  }, [running, active, count, ms]); // eslint-disable-line react-hooks/exhaustive-deps
  return { running, stopped, toggle: () => setStopped((v) => !v), ms };
}

/* play / pause, with a ring that fills while the current year is on show */
export function AutoToggle({ a, k, dark }: { a: ReturnType<typeof useAutoplay>; k: number; dark: boolean }) {
  return (
    <button type="button" onClick={a.toggle} aria-pressed={!a.stopped} aria-label={a.stopped ? 'Play the journey' : 'Pause the journey'}
      title={a.stopped ? 'Play' : 'Pause'} className={`jr-btn jr-auto ${dark ? 'jr-btn--dark' : 'jr-btn--light'}`}>
      <svg viewBox="0 0 46 46" aria-hidden="true" className="absolute inset-0 h-full w-full -rotate-90">
        {!a.stopped && <circle key={k} cx="23" cy="23" r="21.5" fill="none" stroke="#FE9732" strokeWidth="2.5" strokeLinecap="round" pathLength={1}
          className="jr-auto-ring" style={{ animationDuration: `${a.ms}ms`, animationPlayState: a.running ? 'running' : 'paused' } as CSSProperties} />}
      </svg>
      {a.stopped
        ? <svg viewBox="0 0 16 16" aria-hidden="true" className="relative ml-0.5 h-3.5 w-3.5" fill="currentColor"><path d="M4 2.5v11l9.5-5.5z" /></svg>
        : <svg viewBox="0 0 16 16" aria-hidden="true" className="relative h-3.5 w-3.5" fill="currentColor"><rect x="3.5" y="2.5" width="3" height="11" rx="1" /><rect x="9.5" y="2.5" width="3" height="11" rx="1" /></svg>}
    </button>
  );
}

/* the backdrop leans toward the pointer (sets --mx / --my on the element, −1…1) */
export function usePointerDepth(ref: RefObject<HTMLElement>, off: boolean) {
  useEffect(() => {
    const s = ref.current;
    if (!s || off || !window.matchMedia('(pointer: fine)').matches) return;
    let raf = 0;
    const move = (e: PointerEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = s.getBoundingClientRect();
        s.style.setProperty('--mx', (((e.clientX - r.left) / r.width) * 2 - 1).toFixed(3));
        s.style.setProperty('--my', (((e.clientY - r.top) / r.height) * 2 - 1).toFixed(3));
      });
    };
    s.addEventListener('pointermove', move);
    return () => { s.removeEventListener('pointermove', move); cancelAnimationFrame(raf); };
  }, [ref, off]);
}

export const two = (n: number) => String(n).padStart(2, '0');

/* the year, rolling digit by digit */
export function Odometer({ value, className = '' }: { value: string; className?: string }) {
  return (
    <span className={`inline-flex leading-none ${className}`}>
      <span className="sr-only">{value}</span>
      {value.split('').map((d, k) => (
        <span key={k} aria-hidden="true" className="block h-[1em] overflow-hidden">
          <span className="jr-roll flex flex-col items-center [font-variant-numeric:tabular-nums]" style={{ transform: `translateY(${-Number(d)}em)`, transitionDelay: `${k * 70}ms` }}>
            {Array.from({ length: 10 }, (_, n) => <span key={n} className="block h-[1em]">{n}</span>)}
          </span>
        </span>
      ))}
    </span>
  );
}

/* text that rises word by word out of a mask */
export function MaskText({ text, className = '', delay = 0 }: { text: string; className?: string; delay?: number }) {
  return (
    <span className={className}>
      {text.split(' ').map((w, i) => (
        <span key={i} className="inline-block overflow-hidden pb-[0.12em] align-top">
          <span className="jr-mask inline-block" style={{ '--w': i, '--d0': `${delay}ms` } as CSSProperties}>{w}&nbsp;</span>
        </span>
      ))}
    </span>
  );
}

/* where each year sits on the growth curve (viewBox 0–1000 × 0–100): left to right, climbing faster toward 2028 */
/* the rail's height follows the window height on desktop (so the whole section fits one screen); 190px on phones */
const RAIL_CSS = 'var(--jr-rail-h, 190px)';
const GX = (i: number) => 3 + (i / (JOURNEY.length - 1)) * 94;
const GY = (i: number) => 90 - Math.pow(i / (JOURNEY.length - 1), 1.45) * 74;
const P = JOURNEY.map((_, i) => [GX(i) * 10, GY(i)] as const);
/* smooth curve through the years (Catmull-Rom as cubic Béziers), cut to any range of years */
const SEG = P.slice(0, -1).map((p1, i) => {
  const p0 = P[Math.max(0, i - 1)], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)];
  const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6], c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
  return `C${c1[0].toFixed(1)},${c1[1].toFixed(2)} ${c2[0].toFixed(1)},${c2[1].toFixed(2)} ${p2[0].toFixed(1)},${p2[1].toFixed(2)}`;
});
const curve = (a: number, b: number) => `M${P[a][0].toFixed(1)},${P[a][1].toFixed(2)} ${SEG.slice(a, b).join(' ')}`;
const area = (a: number, b: number) => `${curve(a, b)} L${P[b][0].toFixed(1)},100 L${P[a][0].toFixed(1)},100 Z`;

/*
 * The 13 years on one rising line, every year visible and clickable (arrow keys too).
 * Solid up to today, dashed toward the targets, charged in orange up to the chosen year.
 * Milestone years carry a larger node; target years a dashed one. Hover shows a preview of the year.
 */
export function GrowthRail({ j }: { j: ReturnType<typeof useJourney> }) {
  const { active, go, onKey, tabs } = j;
  const [hover, setHover] = useState(-1);
  const wrap = useRef<HTMLDivElement>(null);
  // phones: the rail scrolls sideways; keep the chosen year in view
  useEffect(() => {
    const w = wrap.current, b = tabs.current[active];
    if (!w || !b || w.scrollWidth <= w.clientWidth) return;
    const x = b.getBoundingClientRect().left - w.getBoundingClientRect().left + w.scrollLeft;
    w.scrollTo({ left: x - w.clientWidth / 2 + b.offsetWidth / 2, behavior: 'smooth' });
  }, [active, tabs]);
  const last = JOURNEY.length - 1;
  return (
    <div ref={wrap} className="jr-rail-wrap relative max-lg:-mx-[var(--gutter)] max-lg:overflow-x-auto max-lg:px-[var(--gutter)] max-lg:[scrollbar-width:none]" onKeyDown={onKey}>
      <div className="relative max-lg:min-w-[820px]" style={{ height: RAIL_CSS }}>
        <svg aria-hidden="true" viewBox="0 0 1000 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible">
          <defs>
            <linearGradient id="jr-grow" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#FE9732" stopOpacity=".55" />
              <stop offset="1" stopColor="#FE9732" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d={area(0, last)} fill="rgba(255,255,255,.07)" />
          {active > 0 && <path key={active} d={area(0, active)} fill="url(#jr-grow)" className="jr-area" />}
          <line x1={P[0][0]} x2={P[last][0]} y1="100" y2="100" stroke="rgba(255,255,255,.3)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
          <path d={curve(0, NOW_INDEX)} fill="none" stroke="rgba(255,255,255,.5)" strokeWidth="2" vectorEffect="non-scaling-stroke" strokeLinecap="round" />
          <path d={curve(NOW_INDEX, last)} fill="none" stroke="rgba(255,255,255,.65)" strokeWidth="1.5" strokeDasharray="5 6" vectorEffect="non-scaling-stroke" />
          {active > 0 && <path d={curve(0, active)} fill="none" stroke="#FE9732" strokeWidth="3" vectorEffect="non-scaling-stroke" strokeLinecap="round" className="jc-path" />}
        </svg>
        <ol role="tablist" aria-label="Our journey, 2016 to 2028" className="absolute inset-0">
          {JOURNEY.map((yy, i) => {
            const on = i === active, next = yy.state === 'next', big = !!yy.headline;
            return (
              <li key={yy.year} className="jr-yr absolute h-0 w-0" style={{ left: `${GX(i)}%`, top: `${GY(i)}%`, '--i': i } as CSSProperties}>
                <span aria-hidden="true" className={`absolute left-0 top-0 w-px -translate-x-1/2 transition-colors duration-500 ${i <= active ? 'bg-[linear-gradient(180deg,rgba(254,151,50,.9),rgba(254,151,50,.15))]' : next ? '[background:repeating-linear-gradient(180deg,rgba(255,255,255,.45)_0_3px,transparent_3px_7px)]' : 'bg-white/25'}`}
                  style={{ height: `calc(${RAIL_CSS} * ${((100 - GY(i)) / 100).toFixed(4)})` }} />
                <button ref={(el) => { tabs.current[i] = el; }} type="button" role="tab" aria-selected={on} tabIndex={on ? 0 : -1}
                  aria-label={summaryOf(yy) ? `${yy.year}: ${summaryOf(yy)}` : yy.year}
                  onClick={() => go(i)} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(-1)}
                  className="group absolute left-0 top-0 grid h-12 w-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-sun">
                  {on && <span aria-hidden="true" className="jr-halo absolute h-8 w-8 rounded-full border border-sun" />}
                  <span aria-hidden="true" className={`absolute rounded-full transition-all duration-500 ease-out
                    ${on ? 'h-[16px] w-[16px] bg-sun shadow-[0_0_0_4px_rgba(254,151,50,.25),0_0_22px_4px_rgba(254,151,50,.55)]'
                      : next ? 'h-[12px] w-[12px] border-[1.5px] border-dashed border-sun bg-black/30 group-hover:scale-125'
                      : big ? `h-[12px] w-[12px] border-2 ${i < active ? 'border-sun bg-sun' : 'border-white bg-black/30'} group-hover:scale-125`
                      : `h-[8px] w-[8px] ${i < active ? 'bg-sun' : 'bg-white/75'} group-hover:scale-150`}`} />
                  {on && <span aria-hidden="true" className="absolute h-[6px] w-[6px] rounded-full bg-white" />}
                  <span className={`num absolute bottom-[calc(100%-6px)] left-1/2 -translate-x-1/2 whitespace-nowrap font-bold transition-all duration-300
                    ${on ? 'rounded-full bg-sun px-3 py-1 text-[0.88rem] text-white shadow-[0_8px_20px_-8px_rgba(254,151,50,.9)]'
                      : next ? 'rounded-full border border-dashed border-white/55 px-2 py-0.5 text-[0.8rem] text-white/85 group-hover:text-white'
                      : 'text-[0.8rem] text-white/75 group-hover:text-white xl:text-[0.86rem]'}`}>{yy.year}</span>
                </button>
                {/* hover preview */}
                {!on && (
                  <span aria-hidden="true" className={`jr-tip pointer-events-none absolute bottom-[34px] z-30 hidden w-[250px] overflow-hidden rounded-[14px] bg-white text-left shadow-[0_24px_50px_-18px_rgba(0,0,0,.45)] lg:block
                    ${i < 2 ? '-left-6' : i > last - 2 ? '-right-6' : 'left-0 -translate-x-1/2'}`} data-show={hover === i || undefined}>
                    <span className="relative block h-[92px] overflow-hidden">
                      <img src={photoOf(yy).src} alt="" loading="lazy" className="h-full w-full object-cover" />
                      <span className="num absolute bottom-2 left-3 rounded-full bg-black/45 px-2 py-0.5 text-[0.8rem] font-bold text-white backdrop-blur">{yy.year}</span>
                    </span>
                    <span className="block px-3.5 pb-3 pt-2.5">
                      {yy.headline && <span className="block text-[0.8rem] font-medium leading-snug text-blue-deep">{yy.headline}</span>}
                      {yy.spotlight && <span className={`block text-[0.72rem] font-semibold leading-snug text-sun-deep ${yy.headline ? 'mt-1.5' : ''}`}>{yy.spotlight.what} · {yy.spotlight.client}</span>}
                    </span>
                  </span>
                )}
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}

export function Chevron({ dir }: { dir: 1 | -1 }) {
  return <svg viewBox="0 0 16 16" aria-hidden="true" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={dir > 0 ? 'M6 3l5 5-5 5' : 'M10 3L5 8l5 5'} /></svg>;
}
