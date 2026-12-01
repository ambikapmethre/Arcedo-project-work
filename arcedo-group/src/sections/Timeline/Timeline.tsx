import { useEffect, useMemo, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { Award, Factory, Handshake, LayoutGrid, Settings, Sun, Target, TrendingUp, Zap, type LucideIcon } from 'lucide-react';
import { RevealHeading } from '../../components/ui';
import { milestones } from '../../data/content';
import { useIsMobile, useReducedMotion } from '../../hooks';

/*
 * 05 · OUR JOURNEY (PPT V6 slides 4 + 5)
 * Desktop: the section pins and the world travels sideways. A glowing energy line rises across a
 * solar-panel floor, from pedestal to pedestal (slide 4); each pedestal carries a glass pillar card with its
 * year badge and the achievement logos (slide 5, and the slide comment "highlight key achievements, add logos").
 * When the line arrives a pedestal lights, its stem grows and the card rises in. The journey ends on the
 * 2028 podium: the next milestone, marked as a target.
 * Phones and reduced motion: a vertical rail with the same cards, revealed as they enter.
 */

/* icon or logo per achievement (logos cropped from slide 4; no Infosys logo, by client decision) */
type Mark = { icon?: LucideIcon; logo?: string; flag?: 'uae'; title?: string; text?: string };
const MARKS: Record<string, Mark> = {
  'Company founded with a vision to build a cleaner and brighter tomorrow': { icon: LayoutGrid, title: 'Company founded', text: 'Started with a vision to build a cleaner and brighter tomorrow.' },
  'Best Rooftop Solar EPC': { icon: Sun },
  'Consultants of the Year, Silicon India': { logo: '/journey/silicon-india.webp' },
  'Recognised as an Infosys Valuable Enterprise Partner': { icon: Handshake },
  'EPC Company of the Year (Commercial)': { icon: Settings },
  'Top Solar Contractor in India': { icon: Award },
  'CII Certified Rooftop Solar Vendor (National)': { logo: '/empanelment/cii.webp' },
  'BESS Excellence Award, Solar Quarter': { logo: '/journey/solar-quarter.webp' },
  'Entered the C&I developer model': { icon: Factory },
  'Global expansion: UAE office': { flag: 'uae' },
  'New milestone as a solar developer': { icon: Zap },
  '5 MWp: accelerating growth': { icon: TrendingUp },
  'Developer portfolio target': { icon: Target },
};

const PAST = milestones.filter((m) => m.year !== '2028');
const GOAL = milestones.find((m) => m.year === '2028');

/* track geometry (px across, % up) */
const X0 = 96, SLOT = 336, FIN = 860;
const nodeX = (i: number) => X0 + 230 + i * SLOT;
const nodeB = (i: number) => 11 + i * 4.9;                 // pedestal height above the floor line, % of stage
const FX = nodeX(PAST.length - 1) + SLOT / 2 + FIN / 2 + 30; // finale centre
const TRACK_W = FX + FIN / 2 + 40;
const FIN_B = 40;                                          // where the line lands on the podium, %

function UaeFlag() {
  return (
    <svg viewBox="0 0 24 16" className="h-[15px] w-[22px] overflow-hidden rounded-[2px]" aria-hidden="true">
      <rect width="24" height="16" fill="#fff" /><rect width="24" height="5.33" fill="#00732f" /><rect y="10.67" width="24" height="5.33" fill="#000" /><rect width="6.5" height="16" fill="#ff0000" />
    </svg>
  );
}

function Badge({ mark }: { mark: Mark }) {
  const I = mark.icon;
  return (
    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white shadow-[0_6px_16px_-6px_rgba(2,98,166,.5),0_0_0_3px_rgba(153,192,249,.25)]">
      {mark.logo ? <img src={mark.logo} alt="" className="max-h-[26px] max-w-[32px] object-contain" />
        : mark.flag ? <UaeFlag />
        : I ? <I className="h-[20px] w-[20px] text-blue" strokeWidth={2} /> : null}
    </span>
  );
}

function Items({ m, on }: { m: (typeof milestones)[number]; on: boolean }) {
  return (
    <ul className="space-y-3">
      {m.items.map((t, k) => {
        const mark = MARKS[t] ?? { icon: Award };
        return (
          <li key={t} className="flex items-center gap-3 text-left transition-all duration-700 ease-out"
            style={{ opacity: on ? 1 : 0, transform: on ? 'none' : 'translateY(10px)', transitionDelay: on ? `${220 + k * 110}ms` : '0ms' }}>
            <Badge mark={mark} />
            <span className="text-[0.92rem] leading-snug text-white/90">
              {mark.title ? <><b className="block font-semibold text-white">{mark.title}</b><span className="mt-0.5 block text-[0.84rem] text-white/75">{mark.text}</span></> : t}
            </span>
          </li>
        );
      })}
    </ul>
  );
}

function YearPill({ year, on, future }: { year: string; on: boolean; future?: boolean }) {
  return (
    <span className={`num inline-block rounded-full border-2 px-5 py-1 text-[1.65rem] font-bold leading-tight tracking-[-0.02em] transition-all duration-700 ${on ? 'border-[#99c0f9] bg-[#0262a6] text-sun shadow-[0_0_0_6px_rgba(153,192,249,.14),0_0_28px_rgba(153,192,249,.45)]' : 'border-white/25 bg-[#0262a6]/70 text-white/45'} ${future ? 'border-dashed' : ''}`}>
      {year}
    </span>
  );
}

/* a glowing pedestal disc (slide 4) */
function Pedestal({ on }: { on: boolean }) {
  return (
    <div aria-hidden="true" className="absolute left-1/2 top-0 h-[46px] w-[150px] -translate-x-1/2 -translate-y-1/2">
      <div className={`absolute inset-x-0 bottom-0 h-[34px] rounded-[50%] bg-[linear-gradient(180deg,#0262a6,#0262a6)] transition-shadow duration-700 ${on ? 'shadow-[0_0_0_2px_rgba(254,151,50,.85),0_10px_40px_rgba(254,151,50,.35)]' : 'shadow-[0_0_0_1px_rgba(255,255,255,.18)]'}`} />
      <div className={`absolute inset-x-[6px] top-0 h-[34px] rounded-[50%] border-2 transition-all duration-700 ${on ? 'border-[#99c0f9] bg-[radial-gradient(ellipse,#bfe6ff_0%,#2e8fe0_45%,#0a3d72_100%)] shadow-[0_0_30px_rgba(153,192,249,.8)]' : 'border-white/20 bg-[radial-gradient(ellipse,#0262a6,#0262a6)]'}`} />
      {on && <div className="absolute inset-x-[6px] top-0 h-[34px] rounded-[50%] border-2 border-[#99c0f9] jrn-ripple" />}
    </div>
  );
}

/* procedural skyline (decorative) */
function Skyline({ seed, h, fill }: { seed: number; h: number; fill: string }) {
  const rects = useMemo(() => {
    let s = seed; const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
    const out: { x: number; w: number; h: number }[] = [];
    for (let x = 0; x < 3000;) { const w = 18 + r() * 46; out.push({ x, w, h: 12 + Math.pow(r(), 2.2) * h }); x += w + r() * 10; }
    return out;
  }, [seed, h]);
  return (
    <svg viewBox={`0 0 3000 ${h + 20}`} preserveAspectRatio="none" className="h-full w-full" aria-hidden="true">
      {rects.map((b, k) => <rect key={k} x={b.x} y={h + 20 - b.h} width={b.w} height={b.h} fill={fill} />)}
    </svg>
  );
}

export function Timeline() {
  const reduced = useReducedMotion();
  const mobile = useIsMobile();
  const horizontal = !reduced && !mobile;
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const line = useRef<SVGPathElement>(null);
  const glow = useRef<SVGPathElement>(null);
  const head = useRef<HTMLDivElement>(null);
  const city = useRef<HTMLDivElement>(null);
  const floor = useRef<HTMLDivElement>(null);
  const dawn = useRef<HTMLDivElement>(null);
  const [reached, setReached] = useState(horizontal ? -1 : PAST.length);

  /* the energy line: from the left edge, through every pedestal, onto the podium (viewBox y: 0 top … 1000 floor) */
  const d = useMemo(() => {
    const pts: [number, number][] = [[nodeX(0) - 200, 1000 - 60], ...PAST.map((_, i) => [nodeX(i), 1000 - nodeB(i) * 10] as [number, number]), [FX, 1000 - FIN_B * 10]];
    return pts.reduce((acc, [x, y], i) => {
      if (!i) return `M${x} ${y}`;
      const [px, py] = pts[i - 1], mx = (x - px) / 2;
      return `${acc} C ${px + mx} ${py} ${x - mx} ${y} ${x} ${y}`;
    }, '');
  }, []);

  useEffect(() => {
    if (!horizontal) { setReached(PAST.length); return; }
    const sec = section.current, tr = track.current, ln = line.current, gl = glow.current, hd = head.current;
    if (!sec || !tr || !ln || !gl || !hd) return;
    const len = ln.getTotalLength();
    // path length at which the line reaches each pedestal (x is monotonic along the path)
    const at = (x: number) => { let lo = 0, hi = len; for (let k = 0; k < 24; k++) { const mid = (lo + hi) / 2; if (ln.getPointAtLength(mid).x < x) lo = mid; else hi = mid; } return lo; };
    const marks = [0, ...PAST.slice(1).map((_, i) => at(nodeX(i + 1))), len - 4];   // 2016 is lit from the start
    [ln, gl].forEach((p) => { p.style.strokeDasharray = `${len} ${len}`; p.style.strokeDashoffset = `${len}`; });
    let last = -2;
    const draw = (p: number) => {
      const L = p * len;
      ln.style.strokeDashoffset = gl.style.strokeDashoffset = `${len - L}`;
      const pt = ln.getPointAtLength(Math.max(0.01, L));
      hd.style.transform = `translate(${pt.x}px, ${(pt.y / 1000) * tr.clientHeight}px)`;
      const r = marks.filter((m) => m <= L + 2).length - 1;
      if (r !== last) { last = r; setReached(r); }
    };
    const dist = () => Math.max(0, TRACK_W - window.innerWidth);
    const prog = { p: 0 };
    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: sec, start: 'top top', end: () => `+=${dist() * 1.15 + window.innerHeight * 0.6}`, pin: true, scrub: 0.7, invalidateOnRefresh: true },
    });
    tl.to(prog, { p: 1, duration: 1, onUpdate: () => draw(prog.p) }, 0)
      .fromTo(tr, { x: 0 }, { x: () => -dist(), duration: 1 }, 0)
      .fromTo(city.current, { xPercent: 0 }, { xPercent: -14, duration: 1 }, 0)
      .fromTo(floor.current, { backgroundPositionX: '0px' }, { backgroundPositionX: () => `${-dist() * 0.9}px`, duration: 1 }, 0)
      .fromTo(dawn.current, { opacity: 0.25 }, { opacity: 1, duration: 1 }, 0)
      .to({}, { duration: 0.18 });   // hold on the podium
    draw(0);
    return () => { tl.scrollTrigger?.kill(); tl.kill(); };
  }, [horizontal]);

  const yearNow = reached >= PAST.length ? GOAL?.year ?? '' : reached >= 0 ? PAST[reached].year : PAST[0].year;
  const finale = reached >= PAST.length;

  if (!horizontal) return <JourneyVertical reduced={reduced} />;

  return (
    <section id="journey" ref={section} aria-labelledby="tl-title" className="relative h-[100svh] overflow-hidden text-white"
      style={{ background: 'linear-gradient(180deg, #0262a6 0%, #0262a6 26%, #1d75b9 44%, #1d75b9 53.5%, #0262a6 54%, #0262a6 100%)' }}>
      {/* dawn glow on the horizon, brightening as the story moves forward */}
      <div ref={dawn} aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-[22%] h-[34%] bg-[radial-gradient(ellipse_60%_70%_at_80%_100%,rgba(254,151,50,.55),rgba(254,151,50,.12)_45%,transparent_70%)]" />
      {/* skyline at the horizon (parallax) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-[40%] h-[14%] overflow-hidden opacity-90">
        <div ref={city} className="absolute inset-y-0 left-0 w-[170%]">
          <div className="absolute inset-0 opacity-50"><Skyline seed={7} h={150} fill="#1d75b9" /></div>
          <div className="absolute inset-x-0 bottom-0 h-[70%]"><Skyline seed={23} h={90} fill="#0262a6" /></div>
        </div>
      </div>
      {/* solar-panel floor in perspective, sliding with the journey */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-[46%] overflow-hidden [perspective:640px]">
        <div ref={floor} className="absolute -inset-x-[60%] bottom-0 h-[180%] origin-bottom [transform:rotateX(62deg)] [mask-image:linear-gradient(to_top,black_30%,transparent_95%)]"
          style={{ backgroundImage: 'linear-gradient(90deg, rgba(153,192,249,.32) 2px, transparent 2px), linear-gradient(rgba(153,192,249,.32) 2px, transparent 2px), linear-gradient(180deg, #0262a6, #0262a6)', backgroundSize: '86px 58px, 86px 58px, 100% 100%' }} />
        <div className="absolute inset-x-0 top-0 h-px bg-[linear-gradient(90deg,transparent,rgba(254,151,50,.7),transparent)]" />
      </div>

      {/* year ticker (fixed in the stage) */}
      <div aria-hidden="true" className="pointer-events-none absolute right-[var(--gutter)] top-[calc(var(--header-h)+28px)] z-20 text-right">
        <p className="label text-[0.6rem] text-white/60">{finale ? 'Next milestone' : 'Year'}</p>
        <p key={yearNow} className="num jrn-tick mt-1 text-[3.4rem] font-bold leading-none tracking-[-0.04em] text-transparent [-webkit-text-stroke:1.5px_rgba(255,255,255,.75)]">{yearNow}</p>
        <div className="mt-3 flex justify-end gap-1.5">
          {[...PAST, ...(GOAL ? [GOAL] : [])].map((m, i) => (
            <span key={m.year} className={`h-1.5 rounded-full transition-all duration-500 ${i <= reached ? 'w-6 bg-sun' : 'w-1.5 bg-white/30'}`} />
          ))}
        </div>
      </div>

      {/* the travelling world */}
      <div className="absolute inset-x-0 bottom-0 top-[var(--header-h)]">
        <div ref={track} className="relative h-full will-change-transform" style={{ width: TRACK_W }}>
          <div className="absolute top-[clamp(20px,4vh,44px)]" style={{ left: X0 }}>
            <RevealHeading id="tl-title" className="h2 uppercase" lines={['Our journey.', 'Our growth.', <span className="text-sun">Our future.</span>]} />
          </div>

          <svg viewBox={`0 0 ${TRACK_W} 1000`} preserveAspectRatio="none" className="absolute inset-0 h-full" style={{ width: TRACK_W }} aria-hidden="true">
            <path d={d} fill="none" stroke="rgba(255,255,255,.18)" strokeWidth="2" strokeDasharray="6 9" vectorEffect="non-scaling-stroke" />
            <path ref={glow} d={d} fill="none" stroke="rgba(254,151,50,.45)" strokeWidth="12" strokeLinecap="round" vectorEffect="non-scaling-stroke" style={{ filter: 'blur(6px)' }} />
            <path ref={line} d={d} fill="none" stroke="#fe9732" strokeWidth="3" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
          </svg>
          {/* the energy head */}
          <div ref={head} aria-hidden="true" className="pointer-events-none absolute left-0 top-0 z-10">
            <span className="absolute -left-[9px] -top-[9px] block h-[18px] w-[18px] rounded-full bg-white shadow-[0_0_0_5px_rgba(254,151,50,.55),0_0_34px_10px_rgba(254,151,50,.65)]" />
          </div>

          <ol>
            {PAST.map((m, i) => {
              const on = i <= reached;
              return (
                <li key={m.year} className="absolute" style={{ left: nodeX(i), bottom: `${nodeB(i)}%` }}>
                  <Pedestal on={on} />
                  {/* stem */}
                  <span aria-hidden="true" className="absolute bottom-[10px] left-0 block h-[58px] w-[2px] -translate-x-1/2 origin-bottom bg-[linear-gradient(to_top,#99c0f9,rgba(153,192,249,.1))] transition-transform duration-700 ease-out" style={{ transform: `translateX(-50%) scaleY(${on ? 1 : 0})` }} />
                  {/* pillar card */}
                  <div className="absolute bottom-[68px] left-0 w-[284px] -translate-x-1/2">
                    <div className="relative rounded-[22px] border border-white/15 bg-[linear-gradient(180deg,rgba(2,98,166,.82),rgba(2,98,166,.42))] px-5 pb-6 pt-10 shadow-[0_30px_60px_-30px_rgba(2,98,166,.6)] backdrop-blur-[6px] transition-all duration-700 ease-out"
                      style={{ opacity: on ? 1 : 0.28, transform: on ? 'none' : 'translateY(26px) scale(.97)' }}>
                      <div className="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap"><YearPill year={m.year} on={on} future={m.future} /></div>
                      {m.future && <p className="label mb-3 text-center text-[0.58rem] text-sun">Target · in progress</p>}
                      <Items m={m} on={on} />
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>

          {GOAL && <Finale on={finale} />}
        </div>
      </div>
    </section>
  );
}

/* the 2028 podium (slides 4 + 5) */
function Finale({ on }: { on: boolean }) {
  return (
    <div className="absolute inset-y-0 text-center" style={{ left: FX - FIN / 2, width: FIN }}>
      {/* anchor = where the energy line lands (centre of the top ring) */}
      <div className="absolute left-1/2" style={{ bottom: `${FIN_B}%` }}>
        {/* podium rings, largest at the back */}
        {[{ w: 600, h: 80, t: 14, c: '#0262a6' }, { w: 460, h: 62, t: -4, c: '#0b79bf' }, { w: 320, h: 44, t: -22, c: '#1d75b9' }].map((r, k) => (
          <div key={r.w} aria-hidden="true" className={`absolute -translate-x-1/2 rounded-[50%] border-2 transition-all duration-1000 ${on ? 'border-[#fe9732] shadow-[0_0_40px_rgba(254,151,50,.45)]' : 'border-white/15'}`}
            style={{ width: r.w, height: r.h, top: r.t, background: `linear-gradient(180deg, ${r.c}, #0262a6)`, transitionDelay: `${k * 120}ms` }} />
        ))}
        <div aria-hidden="true" className={`absolute -translate-x-1/2 rounded-[50%] transition-opacity duration-1000 ${on ? 'opacity-100' : 'opacity-0'}`} style={{ width: 260, height: 34, top: -17, background: 'radial-gradient(ellipse, rgba(254,151,50,.95), rgba(254,151,50,.35) 55%, transparent 75%)' }} />
        {/* the milestone */}
        <div className="absolute bottom-[36px] flex w-[760px] -translate-x-1/2 flex-col items-center transition-all duration-1000 ease-out" style={{ opacity: on ? 1 : 0.22, transform: `translateX(-50%) ${on ? '' : 'translateY(30px) scale(.94)'}` }}>
          <p className="label text-[0.72rem] text-sun">Our next milestone</p>
          <p className="mt-2 text-[1.35rem] font-medium">Developer portfolio</p>
          <p className={`num jrn-gold mt-1 font-extrabold leading-[0.9] tracking-[-0.05em] ${on ? 'jrn-gold-on' : ''}`} style={{ fontSize: 'clamp(6rem, 3rem + 6.5vw, 10rem)' }}>{GOAL!.year}</p>
          <p className="label mt-3 rounded-full border border-sun/60 px-3 py-1 text-[0.58rem] text-sun">Target · not yet achieved</p>
        </div>
        {/* the ambition, on the podium base */}
        <p className="absolute top-[112px] flex -translate-x-1/2 items-center gap-4 whitespace-nowrap rounded-full border border-white/25 bg-[#0262a6]/85 px-6 py-3 text-[0.95rem] font-semibold shadow-[0_20px_40px_-20px_rgba(2,98,166,.7)] backdrop-blur transition-opacity duration-700" style={{ opacity: on ? 1 : 0.3, transitionDelay: on ? '350ms' : '0ms' }}>
          <span>IPO ambition: public listing in India</span><span aria-hidden="true" className="h-5 w-px bg-white/30" /><span>100 MWp developer portfolio</span>
        </p>
        {on && <div aria-hidden="true" className="pointer-events-none absolute">{Array.from({ length: 14 }).map((_, k) => <span key={k} className="jrn-spark" style={{ left: -150 + ((k * 47) % 300), top: -10, animationDelay: `${(k * 0.29) % 3}s` }} />)}</div>}
      </div>
    </div>
  );
}

/* phones and reduced motion: a vertical rail */
function JourneyVertical({ reduced }: { reduced: boolean }) {
  const list = useRef<HTMLOListElement>(null);
  const rail = useRef<HTMLSpanElement>(null);
  const [seen, setSeen] = useState<Set<number>>(() => new Set(reduced ? milestones.map((_, i) => i) : []));

  useEffect(() => {
    const el = list.current;
    if (!el || reduced) return;
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { const i = Number((e.target as HTMLElement).dataset.i); setSeen((s) => new Set(s).add(i)); }
    }), { rootMargin: '0px 0px -18% 0px' });
    el.querySelectorAll('[data-i]').forEach((n) => io.observe(n));
    const t = gsap.fromTo(rail.current, { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: el, start: 'top 75%', end: 'bottom 70%', scrub: true } });
    return () => { io.disconnect(); t.scrollTrigger?.kill(); t.kill(); };
  }, [reduced]);

  const all = milestones;
  return (
    <section id="journey" aria-labelledby="tl-title" className="relative overflow-hidden py-[clamp(88px,11vw,160px)] text-white" style={{ background: 'linear-gradient(180deg, #0262a6 0%, #0262a6 60%, #0b79bf 100%)' }}>
      <div className="wrap">
        <RevealHeading id="tl-title" className="h2 uppercase" lines={['Our journey.', 'Our growth.', <span className="text-sun">Our future.</span>]} />
        <ol ref={list} className="relative mt-14 pl-9">
          <span aria-hidden="true" className="absolute bottom-0 left-[11px] top-0 w-[2px] bg-white/15" />
          <span ref={rail} aria-hidden="true" className="absolute bottom-0 left-[11px] top-0 w-[2px] origin-top bg-[linear-gradient(#fe9732,#fe9732)] shadow-[0_0_12px_rgba(254,151,50,.7)]" />
          {all.map((m, i) => {
            const on = seen.has(i), goal = m.year === '2028';
            return (
              <li key={m.year} data-i={i} className="relative pb-9 last:pb-0">
                <span aria-hidden="true" className={`absolute -left-[33px] top-4 block h-[18px] w-[18px] rounded-full border-2 transition-all duration-500 ${on ? 'border-[#fe9732] bg-sun shadow-[0_0_0_6px_rgba(254,151,50,.2)]' : 'border-white/30 bg-[#0262a6]'}`} />
                <div className={`rounded-[20px] border p-5 transition-all duration-700 ease-out ${goal ? 'border-sun/50 bg-[linear-gradient(160deg,rgba(254,151,50,.18),rgba(2,98,166,.6))]' : 'border-white/15 bg-[rgba(2,98,166,.6)]'}`}
                  style={{ opacity: on ? 1 : 0, transform: on ? 'none' : 'translateY(24px)' }}>
                  <div className="flex flex-wrap items-center gap-3">
                    {goal ? <p className="num jrn-gold jrn-gold-on text-[3.2rem] font-extrabold leading-none tracking-[-0.04em]">{m.year}</p> : <YearPill year={m.year} on future={m.future} />}
                    {m.future && <span className="label rounded-full border border-sun/60 px-2.5 py-1 text-[0.56rem] text-sun">{goal ? 'Target · not yet achieved' : 'Target · in progress'}</span>}
                  </div>
                  {goal && <p className="label mt-3 text-[0.62rem] text-sun">Our next milestone · Developer portfolio</p>}
                  <div className="mt-4">
                    {goal ? <ul className="space-y-1.5 text-[0.95rem] text-white/90">{m.items.map((t) => <li key={t}>{t}</li>)}</ul> : <Items m={m} on={on} />}
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

