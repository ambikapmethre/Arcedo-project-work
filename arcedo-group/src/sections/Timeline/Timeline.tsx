import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { milestones } from '../../data/content';
import { useInView, useReducedMotion } from '../../hooks';
import { Link } from '../../router';
import { JOURNEY, photoOf, type JourneyYear } from './journeyData';
import { AutoToggle, Chevron, MaskText, Odometer, two, useAutoplay, useJourney, usePointerDepth, YearRail } from './journeyKit';

/*
 * OUR JOURNEY. OUR GROWTH. OUR FUTURE. (home page)
 * Two designs under review, switched in the section (?journey=b):
 *  A · Cinematic: each year's photograph fills the section in its natural colours, with dark gradients only where text
 *      sits; the year, its milestone and its project (from the draft's projects table); the 13-year connector below.
 *  Every word shown comes from Arcedo Group.html (heading, lead, milestones, projects table rows).
 *  B · Editorial: a light, typographic layout; the year and its record on the left, the photograph framed on the right,
 *      the same connector across the foot.
 *  C · Growth line (?journey=c): the milestone years only, over a full-bleed photograph washed in brand blue; a large
 *      year, its milestone and project, and a rising line of years at the foot (solid up to today, dashed to the targets).
 * All: every year on one line, each clickable (and arrow keys); the years also move on by themselves every 5.5 s while
 * the section is on screen (play / pause button beside the arrows; see useAutoplay); entrance reveals once in view;
 * the year rolls, the text rises out of a mask, photographs cross-fade with a little depth. Reduced motion: all still.
 */

type Variant = 'a' | 'b' | 'c';
const readVariant = (): Variant => {
  const q = typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('journey') : null;
  return q === 'b' || q === 'c' ? q : 'a';
};
const TOTAL = two(JOURNEY.length);

export function Timeline() {
  const [v, setV] = useState<Variant>(readVariant);
  useEffect(() => {
    const u = new URL(window.location.href);
    if (v !== 'a') u.searchParams.set('journey', v); else u.searchParams.delete('journey');
    window.history.replaceState(window.history.state, '', u.pathname + u.search + u.hash);
  }, [v]);
  if (v === 'c') return <Growth switcher={<Switcher v={v} set={setV} dark />} />;
  return v === 'a' ? <Cinematic switcher={<Switcher v={v} set={setV} dark />} /> : <Editorial switcher={<Switcher v={v} set={setV} />} />;
}

function Switcher({ v, set, dark = false }: { v: Variant; set: (v: Variant) => void; dark?: boolean }) {
  return (
    <div role="radiogroup" aria-label="Design option" className={`relative z-30 mx-auto flex w-max gap-1 rounded-full p-1 text-[0.72rem] font-semibold uppercase tracking-[0.14em] ${dark ? 'bg-black/30 ring-1 ring-white/20 backdrop-blur-md' : 'bg-white shadow-[0_10px_30px_-14px_rgba(2,98,166,.5)] ring-1 ring-blue/10'}`}>
      {(['a', 'b', 'c'] as const).map((k) => (
        <button key={k} type="button" role="radio" aria-checked={v === k} onClick={() => set(k)}
          className={`rounded-full px-4 py-1.5 transition-colors ${v === k ? 'bg-[linear-gradient(135deg,#FE9732,#EF9033)] text-white' : dark ? 'text-white/80 hover:text-white' : 'text-blue-deep hover:text-sun-deep'}`}>
          Option {k.toUpperCase()}
        </button>
      ))}
    </div>
  );
}

function Heading({ dark }: { dark: boolean }) {
  return (
    <>
      <p aria-hidden="true" className={`jr-up mb-5 flex items-center gap-3 text-[0.7rem] font-semibold uppercase tracking-[0.26em] ${dark ? 'text-white/70' : 'text-ink-soft'}`}>
        <span className="num text-sun">2016</span><span className="h-px w-10 bg-[linear-gradient(90deg,#FE9732,rgba(153,192,249,.6))]" /><span className="num">2028</span>
      </p>
      <h2 id="tl-title" className={`font-bold uppercase leading-[1.02] tracking-[-0.025em] ${dark ? 'text-white' : 'text-blue-deep'}`}>
        <span className="block overflow-hidden pb-[0.06em]">
          <span className="jr-line-in block" style={{ '--l': 0 } as React.CSSProperties}>Our <span className="text-sun">journey</span></span>
        </span>
      </h2>
    </>
  );
}

function Arrows({ j, dark }: { j: ReturnType<typeof useJourney>; dark: boolean }) {
  const auto = useAutoplay(j.root, JOURNEY.length, j.active, j.go, j.inView, j.reduced);
  return (
    <div className="flex items-center gap-5">
      <span aria-hidden="true" className={`num flex items-baseline gap-1.5 font-semibold ${dark ? 'text-white/55' : 'text-ink-soft'}`}>
        <span className={`relative block h-[1.5rem] overflow-hidden text-[1.5rem] leading-none ${dark ? 'text-white' : 'text-blue-deep'}`}><span key={j.active} className="jr-count block">{two(j.active + 1)}</span></span>
        <span className="text-[0.82rem]">/ {TOTAL}</span>
      </span>
      <div className="flex gap-2">
        <AutoToggle a={auto} k={j.active} dark={dark} />
        <button type="button" aria-label="Previous year" disabled={j.active === 0} onClick={() => j.go(j.active - 1)} className={`jr-btn ${dark ? 'jr-btn--dark' : 'jr-btn--light'}`}><Chevron dir={-1} /></button>
        <button type="button" aria-label="Next year" disabled={j.active === JOURNEY.length - 1} onClick={() => j.go(j.active + 1)} className={`jr-btn ${dark ? 'jr-btn--dark' : 'jr-btn--light'}`}><Chevron dir={1} /></button>
      </div>
    </div>
  );
}

/* one row of the draft's projects table, as written: capacity and type, client, location, year */
function Spot({ y, dark }: { y: JourneyYear; dark: boolean }) {
  const s = y.spotlight;
  if (!s) return null;
  return (
    <div key={`s${y.year}`} className={`jr-fade-in relative ${dark ? 'rounded-[18px] bg-black/35 p-5 pl-6 ring-1 ring-white/15 backdrop-blur-xl' : 'border-l-2 border-sun pl-5'}`}>
      {dark && <span aria-hidden="true" className="absolute inset-y-5 left-0 w-[2px] rounded-full bg-sun" />}
      <p className={`text-[1.02rem] font-semibold leading-snug ${dark ? 'text-white' : 'text-blue-deep'}`}>{s.what}</p>
      <p className={`mt-1.5 text-[0.86rem] font-medium ${dark ? 'text-white/85' : 'text-blue-deep/85'}`}>{s.client}</p>
      <p className={`mt-1 text-[0.8rem] ${dark ? 'text-white/60' : 'text-ink-soft'}`}>{s.location}<span aria-hidden="true" className="mx-2 text-sun">·</span>{s.year}</p>
    </div>
  );
}

/* ═════════════════════════════ A · CINEMATIC ═════════════════════════════ */
function Cinematic({ switcher }: { switcher: React.ReactNode }) {
  const j = useJourney();
  const { y, active, prev, root, entered, reduced } = j;
  usePointerDepth(root, reduced);
  return (
    <section id="journey" ref={root} aria-labelledby="tl-title" data-in={entered || undefined}
      className="jr jr-a relative isolate flex min-h-[clamp(720px,calc(100vh-76px),920px)] flex-col overflow-hidden bg-[#0262A6] text-white">
      {/* the photographs, natural colour */}
      <div aria-hidden="true" className="jr-par absolute -inset-[2.5%] -z-20">
        {JOURNEY.map((yy, i) => (
          <img key={yy.year} src={photoOf(yy).src} alt="" loading={i < 2 ? 'eager' : 'lazy'} decoding="async"
            className={`jr-photo absolute inset-0 h-full w-full object-cover ${i === active ? 'is-on' : i === prev ? 'is-prev' : ''}`} />
        ))}
      </div>
      {/* dark gradients only where text sits */}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(0,0,0,.66)_0%,rgba(0,0,0,.42)_32%,rgba(0,0,0,.08)_60%,rgba(0,0,0,0)_75%)] max-lg:bg-[linear-gradient(180deg,rgba(0,0,0,.55),rgba(0,0,0,.35)_50%,rgba(0,0,0,.6))]" />
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 -z-10 h-[42%] bg-[linear-gradient(0deg,rgba(0,0,0,.82)_0%,rgba(0,0,0,.45)_45%,rgba(0,0,0,0))]" />
      <div aria-hidden="true" className="absolute inset-x-0 top-0 -z-10 h-40 bg-[linear-gradient(180deg,rgba(0,0,0,.4),rgba(0,0,0,0))]" />

      <div className="wrap relative flex flex-1 flex-col pb-[clamp(20px,2.4vw,34px)] pt-6">
        {switcher}
        <div className="mt-[clamp(20px,3vw,44px)] flex flex-wrap items-end justify-between gap-6">
          <div>
            <div className="text-[clamp(2.2rem,1.3rem+2.6vw,3.9rem)]"><Heading dark /></div>
            <p className="jr-up mt-4 max-w-[46ch] text-[clamp(0.98rem,0.9rem+0.3vw,1.12rem)] leading-relaxed text-white/85">From one engineering team in Hyderabad to a clean energy group working across five countries.</p>
          </div>
          <div className="jr-up"><Arrows j={j} dark /></div>
        </div>

        <div className="mt-[clamp(28px,5vh,64px)] grid flex-1 items-end gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
          {/* the chosen year */}
          <div className="jr-story max-w-[640px] self-center" aria-live="polite">
            <Odometer value={y.year} className={`num mt-4 font-bold tracking-[-0.045em] [font-size:clamp(3.6rem,2.4rem+3.4vw,6.2rem)] ${y.state === 'next' ? 'text-sun' : 'text-white'}`} />
            <span aria-hidden="true" key={`r${y.year}`} className="jr-rule mt-4 block h-[2px] w-12 bg-sun" />
            <p key={y.year} className="mt-4 max-w-[30ch] text-[clamp(1.2rem,0.95rem+0.85vw,1.85rem)] font-medium leading-[1.25] tracking-[-0.01em]">
              <MaskText text={y.headline ?? ''} />
            </p>
            <Link to="/know-us/" className="group mt-7 inline-flex items-center gap-3 text-[0.92rem] font-semibold text-white">
              <span className="grid h-10 w-10 place-items-center rounded-full bg-sun text-white transition-transform duration-500 group-hover:translate-x-1"><Chevron dir={1} /></span>
              <span className="link-u">Read our story</span>
            </Link>
          </div>
          {/* the spotlight and what the photograph shows */}
          <div className="jr-up flex flex-col gap-3 self-end max-lg:max-w-[420px]">
            <Spot y={y} dark />
          </div>
        </div>

        <div className="jr-up mt-[clamp(20px,3vh,36px)]"><YearRail j={j} tone="dark" /></div>
      </div>
    </section>
  );
}

/* ═════════════════════════════ B · EDITORIAL ═════════════════════════════ */
function Editorial({ switcher }: { switcher: React.ReactNode }) {
  const j = useJourney();
  const { y, active, prev, dir, root, entered, reduced } = j;
  usePointerDepth(root, reduced);
  return (
    <section id="journey" ref={root} aria-labelledby="tl-title" data-in={entered || undefined} data-dir={dir > 0 ? 'f' : 'b'}
      className="jr jr-b relative isolate overflow-hidden bg-white text-blue-deep">
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 -z-10 h-[46%] bg-[linear-gradient(180deg,#ffffff,#F3F8FD)]" />
      <div className="wrap relative pb-[clamp(24px,2.6vw,40px)] pt-6">
        {switcher}
        {/* heading row */}
        <div className="mt-[clamp(24px,3vw,44px)] grid items-end gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-[clamp(28px,4vw,72px)]">
          <div className="text-[clamp(2.4rem,1.4rem+2.8vw,4.2rem)]"><Heading dark={false} /></div>
          <div className="jr-up flex flex-wrap items-end justify-between gap-5">
            <p className="max-w-[40ch] text-[clamp(0.98rem,0.9rem+0.3vw,1.12rem)] leading-relaxed text-ink-soft">From one engineering team in Hyderabad to a clean energy group working across five countries.</p>
            <Arrows j={j} dark={false} />
          </div>
        </div>

        <div className="mt-[clamp(24px,3vw,44px)] grid gap-[clamp(28px,4vw,72px)] lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          {/* left: the record */}
          <div className="jr-story border-t border-blue/15 pt-6" aria-live="polite">
            <div className="mt-3 flex items-end gap-4">
              <Odometer value={y.year} className={`num font-bold tracking-[-0.05em] [font-size:clamp(3.6rem,2.3rem+3.4vw,6rem)] ${y.state === 'next' ? 'text-sun' : 'text-blue-deep'}`} />
            </div>
            <span aria-hidden="true" key={`r${y.year}`} className="jr-rule mt-4 block h-[2px] w-12 bg-sun" />
            <p key={y.year} className="mt-4 max-w-[32ch] text-[clamp(1.12rem,0.95rem+0.65vw,1.55rem)] font-medium leading-[1.3] tracking-[-0.01em]">
              <MaskText text={y.headline ?? ''} />
            </p>
            <div className="mt-6"><Spot y={y} dark={false} /></div>
          </div>

          {/* right: the photograph, framed */}
          <figure className="jr-up relative m-0 aspect-[16/10] overflow-hidden rounded-[26px] bg-blue-mist shadow-[0_50px_90px_-50px_rgba(2,98,166,.55)] lg:aspect-auto lg:h-[clamp(340px,44vh,470px)]">
            <div aria-hidden="true" className="jr-par absolute -inset-[3%]">
              {JOURNEY.map((yy, i) => (
                <img key={yy.year} src={photoOf(yy).src} alt="" loading={i < 2 ? 'eager' : 'lazy'} decoding="async"
                  className={`jr-photo absolute inset-0 h-full w-full object-cover ${i === active ? 'is-on is-wipe' : i === prev ? 'is-prev' : ''}`} />
              ))}
            </div>
            <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/3 bg-[linear-gradient(0deg,rgba(0,0,0,.5),rgba(0,0,0,0))]" />
            <span aria-hidden="true" className="num absolute left-6 top-5 text-[0.78rem] font-semibold tracking-[0.2em] text-white/90 [text-shadow:0_1px_8px_rgba(0,0,0,.5)]">{two(active + 1)} — {TOTAL}</span>
          </figure>
        </div>

        <div className="jr-up mt-[clamp(28px,3.5vw,52px)]"><YearRail j={j} tone="light" /></div>
      </div>
    </section>
  );
}

/* ═════════════════════════════ C · GROWTH LINE ═════════════════════════════ */
/* the milestone years only (as in the draft's home journey), each with its photograph and any project of that year */
const STOPS = milestones.map((m) => {
  const j = JOURNEY.find((x) => x.year === m.year)!;
  const [lead, rest] = m.items[0].includes(': ') ? m.items[0].split(': ') : [null, m.items[0]];
  return { year: m.year, future: !!m.future, title: lead ?? m.items[0], point: lead ? rest.charAt(0).toUpperCase() + rest.slice(1).replace(/\.$/, '') : null, j };
});
const NOW_STOP = STOPS.reduce((n, s, i) => (s.future ? n : i), 0);
/* where each year sits on the rising line (percent of the rail box) */
const PX = (i: number) => 4 + (i / (STOPS.length - 1)) * 92;
const PY = (i: number) => 84 - (i / (STOPS.length - 1)) * 46;

function Growth({ switcher }: { switcher: React.ReactNode }) {
  const reduced = useReducedMotion();
  const [active, setActive] = useState(0);
  const [prev, setPrev] = useState(-1);
  const [root, inView] = useInView<HTMLElement>('-18% 0px');
  const [entered, setEntered] = useState(reduced);
  useEffect(() => { if (inView) setEntered(true); }, [inView]);
  const go = (i: number, focus = false) => {
    const n = Math.max(0, Math.min(STOPS.length - 1, i));
    if (n !== active) { setPrev(active); setActive(n); }
    if (focus) requestAnimationFrame(() => document.getElementById(`jc-tab-${n}`)?.focus());
  };
  const auto = useAutoplay(root, STOPS.length, active, go, inView, reduced);
  // phones: the line of years scrolls sideways; keep the chosen year in view
  const rail = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const w = rail.current, b = document.getElementById(`jc-tab-${active}`);
    if (!w || !b || w.scrollWidth <= w.clientWidth) return;
    const x = b.getBoundingClientRect().left - w.getBoundingClientRect().left + w.scrollLeft;
    w.scrollTo({ left: x - w.clientWidth / 2 + b.offsetWidth / 2, behavior: 'smooth' });
  }, [active]);
  const onKey = (e: KeyboardEvent) => {
    const map: Record<string, number> = { ArrowRight: active + 1, ArrowLeft: active - 1, Home: 0, End: STOPS.length - 1 };
    if (e.key in map) { e.preventDefault(); go(map[e.key], true); }
  };
  const st = STOPS[active];
  const sp = st.j.spotlight;
  const line = STOPS.map((_, i) => `${PX(i) * 10},${PY(i)}`);

  return (
    <section id="journey" ref={root} aria-labelledby="tl-title" data-in={entered || undefined}
      className="jr jr-c relative isolate flex min-h-[clamp(700px,calc(100vh-76px),900px)] flex-col overflow-hidden bg-[#0B79BF] text-white">
      {/* the year's photograph, toned into the brand blue; it changes with the year */}
      <div aria-hidden="true" className="jr-par absolute -inset-[2.5%] -z-20">
        {STOPS.map((s, i) => (
          <img key={s.year} src={photoOf(s.j).src} alt="" loading={i < 2 ? 'eager' : 'lazy'} decoding="async"
            className={`jr-photo jc-photo absolute inset-0 h-full w-full object-cover ${i === active ? 'is-on' : i === prev ? 'is-prev' : ''}`} />
        ))}
      </div>
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(2,98,166,.94)_0%,rgba(2,98,166,.8)_42%,rgba(11,121,191,.45)_100%)] max-lg:bg-[rgba(2,98,166,.84)]" />
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 -z-10 h-[40%] bg-[linear-gradient(0deg,rgba(2,98,166,.95),rgba(2,98,166,0))]" />

      <div className="wrap relative flex flex-1 flex-col pb-[clamp(16px,2vw,28px)] pt-6">
        {switcher}
        <div className="mt-[clamp(20px,3vw,44px)] flex flex-wrap items-end justify-between gap-6">
          <h2 id="tl-title" className="text-[clamp(2rem,1.2rem+2.4vw,3.6rem)] font-bold uppercase leading-[1.02] tracking-[-0.025em]">
            <span className="block overflow-hidden pb-[0.06em]"><span className="jr-line-in block" style={{ '--l': 0 } as CSSProperties}>Our journey. Our growth.</span></span>
            <span className="block overflow-hidden pb-[0.06em]"><span className="jr-line-in block text-sun" style={{ '--l': 1 } as CSSProperties}>Our future.</span></span>
          </h2>
          <div className="jr-up flex items-center gap-4">
            <span className="text-[0.86rem] font-medium text-white/80 max-sm:hidden">Select a year to explore</span>
            <AutoToggle a={auto} k={active} dark />
            <button type="button" aria-label="Previous year" disabled={active === 0} onClick={() => go(active - 1)} className="jr-btn jr-btn--dark"><Chevron dir={-1} /></button>
            <button type="button" aria-label="Next year" disabled={active === STOPS.length - 1} onClick={() => go(active + 1)} className="jr-btn jr-btn--dark"><Chevron dir={1} /></button>
          </div>
        </div>

        {/* the chosen year */}
        <div className="jr-story flex flex-1 flex-col justify-center py-[clamp(24px,4vh,48px)]" aria-live="polite">
          <div key={st.year} className="max-w-[620px]">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
              <p className="jc-year num font-bold leading-[.9] tracking-[-0.05em] [font-size:clamp(4.2rem,2.6rem+5vw,8rem)]">{st.year}</p>
              {st.future && <span className="jc-fade rounded-full px-3.5 py-1 text-[0.78rem] font-semibold text-sun ring-1 ring-sun/70">Target · not yet achieved</span>}
            </div>
            <p className="jc-fade mt-4 max-w-[30ch] text-[clamp(1.25rem,0.95rem+1vw,2rem)] font-semibold leading-[1.22] tracking-[-0.01em]" style={{ '--k': 1 } as CSSProperties}>{st.title}</p>
            <span aria-hidden="true" className="jr-rule mt-5 block h-[2px] w-12 bg-sun" />
            {(st.point || sp) && (
              <ul className="mt-5 grid gap-2.5 text-[0.98rem] text-white/90">
                {st.point && <li className="jc-fade flex gap-3" style={{ '--k': 2 } as CSSProperties}><span aria-hidden="true" className="mt-[0.55em] h-2 w-2 shrink-0 rounded-full bg-sun" />{st.point}</li>}
                {sp && <li className="jc-fade flex gap-3" style={{ '--k': 3 } as CSSProperties}><span aria-hidden="true" className="mt-[0.55em] h-2 w-2 shrink-0 rounded-full bg-sun" /><span>{sp.what} · {sp.client}<span className="text-white/60"> · {sp.location}</span></span></li>}
              </ul>
            )}
          </div>
        </div>

        {/* the rising line of years */}
        <div ref={rail} className="jr-up relative -mx-[var(--gutter)] overflow-x-auto px-[var(--gutter)] pt-3 [scrollbar-width:none]" onKeyDown={onKey}>
          <div className="relative h-[150px] min-w-[760px]">
            <svg aria-hidden="true" viewBox="0 0 1000 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible">
              <polyline points={line.slice(0, NOW_STOP + 1).join(' ')} fill="none" stroke="#FE9732" strokeWidth="2.5" vectorEffect="non-scaling-stroke" strokeLinecap="round" strokeLinejoin="round" className="jc-path" />
              <polyline points={line.slice(NOW_STOP).join(' ')} fill="none" stroke="rgba(255,255,255,.6)" strokeWidth="1.5" strokeDasharray="5 6" vectorEffect="non-scaling-stroke" />
            </svg>
            <ol role="tablist" aria-label="Our journey, milestone years" className="absolute inset-0">
              {STOPS.map((s, i) => {
                const on = i === active;
                return (
                  <li key={s.year} className="jr-yr absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${PX(i)}%`, top: `${PY(i)}%`, '--i': i } as CSSProperties}>
                    <button id={`jc-tab-${i}`} type="button" role="tab" aria-selected={on} tabIndex={on ? 0 : -1} aria-label={`${s.year}: ${s.title}${s.point ? ' ' + s.point : ''}`}
                      onClick={() => go(i)} className="group relative grid h-12 w-16 place-items-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-sun">
                      <span className={`jc-node ${on ? 'is-on' : ''} ${s.future ? 'is-next' : i <= active ? 'is-past' : ''}`} />
                      {on && <span aria-hidden="true" className="absolute h-3 w-3 rounded-full bg-white shadow-[0_0_14px_4px_rgba(254,151,50,.7)]" />}
                      <span className={`num absolute bottom-[calc(100%-2px)] left-1/2 -translate-x-1/2 whitespace-nowrap font-bold transition-all duration-300
                        ${on ? 'rounded-full bg-sun px-3 py-1 text-[0.9rem] text-white shadow-[0_8px_20px_-8px_rgba(254,151,50,.9)]'
                          : s.future ? 'rounded-full border border-dashed border-white/55 px-2.5 py-0.5 text-[0.86rem] text-white/85 group-hover:text-white' : 'text-[0.86rem] text-white/80 group-hover:text-white'}`}>{s.year}</span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
