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
 * section, and the play/pause button stops it for good (WCAG 2.2.2). Choosing a year by hand restarts the count.
 * Reduced motion: off until the visitor presses play. */
export const AUTO_MS = 5500;
export function useAutoplay(root: RefObject<HTMLElement>, count: number, active: number, go: (i: number) => void, inView: boolean, reduced: boolean, ms = AUTO_MS) {
  const [stopped, setStopped] = useState(reduced);
  const [focusIn, setFocusIn] = useState(false);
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
    el.addEventListener('focusin', fin);
    el.addEventListener('focusout', fout);
    return () => { el.removeEventListener('focusin', fin); el.removeEventListener('focusout', fout); };
  }, [root]);
  const running = !stopped && inView && visible && !focusIn;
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

const X = (i: number) => `${((i + 0.5) / JOURNEY.length) * 100}%`;

/*
 * The 13 years on one strictly horizontal line, every year visible and clickable.
 * The line is an energy connector: established up to today with current streaming along it, charged in orange up to
 * the chosen year with a packet of light travelling to it, then dashed toward the targets.
 */
export function YearRail({ j, tone }: { j: ReturnType<typeof useJourney>; tone: 'dark' | 'light' }) {
  const { active, go, onKey, tabs } = j;
  const dark = tone === 'dark';
  const [hover, setHover] = useState(-1);
  const wrap = useRef<HTMLDivElement>(null);
  // phones: the rail scrolls sideways; keep the chosen year in view
  useEffect(() => {
    const w = wrap.current, li = tabs.current[active]?.parentElement;
    if (!w || !li || w.scrollWidth <= w.clientWidth) return;
    w.scrollTo({ left: li.offsetLeft - w.clientWidth / 2, behavior: 'smooth' });
  }, [active, tabs]);
  return (
    <div ref={wrap} className="jr-rail-wrap relative max-lg:-mx-[var(--gutter)] max-lg:overflow-x-auto max-lg:px-[var(--gutter)] max-lg:[scrollbar-width:none]" onKeyDown={onKey}>
      <div className="relative h-[92px] max-lg:min-w-[820px]">
        {/* the connector */}
        <span aria-hidden="true" className={`jr-line absolute top-[30px] h-px ${dark ? 'bg-white/25' : 'bg-blue/20'}`} style={{ left: X(0), right: `calc(100% - ${X(JOURNEY.length - 1)})` }} />
        <span aria-hidden="true" className="jr-line jr-stream absolute top-[29.5px] h-[2px] rounded-full" style={{ left: X(0), width: `calc(${X(NOW_INDEX)} - ${X(0)})` }} />
        <span aria-hidden="true" className={`jr-line absolute top-[30px] h-px ${dark ? '[background:repeating-linear-gradient(90deg,rgba(255,255,255,.55)_0_4px,transparent_4px_9px)]' : '[background:repeating-linear-gradient(90deg,rgba(29,117,185,.55)_0_4px,transparent_4px_9px)]'}`}
          style={{ left: X(NOW_INDEX), right: `calc(100% - ${X(JOURNEY.length - 1)})` }} />
        <span aria-hidden="true" className="jr-charge absolute top-[29px] h-[3px] rounded-full" style={{ left: X(0), width: `calc(${X(active)} - ${X(0)})` }}>
          {active > 0 && <span className="jr-packet absolute top-1/2 h-[7px] w-[7px] -translate-y-1/2 rounded-full bg-white" />}
        </span>

        <ol role="tablist" aria-label="Our journey, 2016 to 2028" className="absolute inset-0">
          {JOURNEY.map((yy, i) => {
            const on = i === active, next = yy.state === 'next', big = !!yy.headline;
            return (
              <li key={yy.year} className="jr-yr absolute top-0 h-full -translate-x-1/2" style={{ left: X(i), width: `${100 / JOURNEY.length}%`, '--i': i } as CSSProperties}>
                <button ref={(el) => { tabs.current[i] = el; }} type="button" role="tab" aria-selected={on} tabIndex={on ? 0 : -1}
                  aria-label={summaryOf(yy) ? `${yy.year}: ${summaryOf(yy)}` : yy.year}
                  onClick={() => go(i)} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(-1)}
                  className="group absolute inset-0 flex flex-col items-center rounded-[10px] outline-none focus-visible:ring-2 focus-visible:ring-sun">
                  {/* node */}
                  <span className="relative mt-[30px] grid h-0 w-0 place-items-center">
                    {on && <span className="jr-halo absolute h-8 w-8 rounded-full border border-sun" />}
                    <span className={`absolute rounded-full transition-all duration-500 ease-out
                      ${on ? 'h-[16px] w-[16px] bg-sun shadow-[0_0_0_4px_rgba(254,151,50,.25)]'
                        : next ? `h-[11px] w-[11px] border-[1.5px] border-dashed border-sun ${dark ? 'bg-black/30' : 'bg-white'} group-hover:scale-125`
                        : big ? `h-[11px] w-[11px] border-2 ${i < active ? 'border-sun bg-sun' : dark ? 'border-white bg-black/30' : 'border-blue bg-white'} group-hover:scale-125`
                        : `h-[7px] w-[7px] ${i < active ? 'bg-sun' : dark ? 'bg-white/70' : 'bg-blue/50'} group-hover:scale-150`}`} />
                    {on && <span className="absolute h-[6px] w-[6px] rounded-full bg-white" />}
                  </span>
                  {/* year */}
                  <span className={`num mt-[22px] text-[0.8rem] font-semibold tracking-[0.02em] transition-colors duration-300 xl:text-[0.9rem]
                    ${on ? 'text-sun' : next ? 'text-sun/80' : dark ? 'text-white/70 group-hover:text-white' : 'text-blue-deep/55 group-hover:text-blue-deep'}`}>{yy.year}</span>
                  <span className={`mt-1.5 h-[2px] rounded-full bg-sun transition-all duration-500 ${on ? 'w-5 opacity-100' : 'w-0 opacity-0'}`} />
                </button>
                {/* hover preview */}
                {!on && (
                  <span aria-hidden="true" className={`jr-tip pointer-events-none absolute bottom-[calc(100%-14px)] z-30 hidden w-[250px] overflow-hidden rounded-[14px] bg-white text-left shadow-[0_24px_50px_-18px_rgba(0,0,0,.45)] lg:block
                    ${i < 2 ? 'left-0' : i > JOURNEY.length - 3 ? 'right-0' : 'left-1/2 -translate-x-1/2'}`} data-show={hover === i || undefined}>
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
