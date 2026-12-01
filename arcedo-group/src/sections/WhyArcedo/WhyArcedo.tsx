import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CurveCrest } from '../../components/motion/CurveCrest';
import { useMediaQuery, useReducedMotion, useReveal } from '../../hooks';
import { Check, ClipboardCheck, DraftingCompass, Gauge, type LucideIcon } from 'lucide-react';

const STAGE_ICON: Record<string, LucideIcon> = { design: DraftingCompass, build: ClipboardCheck, operate: Gauge };
import { stages, stats } from '../../data/content';
import { assets } from '../../data/assets';

/*
 * 07 · THE ARCEDO ADVANTAGE (reference: Trustly, Details f415e0df…)
 * A row of three tall cards, one per stage. The middle card opens at full row width on the Capgemini campus
 * aerial (side cards pushed outside the clipped edges); when the row scrolls in it contracts to a third
 * (700 ms, outQuad), captions fade up (300 ms after a 300 ms delay), then a survey frame draws over the
 * photo (900 ms, easeIn). Leaving the trigger reverses it so it can replay. The O&M figure counts up once.
 * Heading characters rise from their word masks. Below 992px: a horizontal row of 2:3 cards, no expansion.
 */
const GAP = 20;
const om = stats[2]; // 110 MW+ O&M portfolio

function SplitHeading({ lines, reduced }: { lines: { text: string; accent?: boolean }[]; reduced: boolean }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || reduced) return;
    const chars = el.querySelectorAll('[data-ch]');
    const tl = gsap.timeline({ paused: true }).from(chars, { yPercent: 120, duration: 1, ease: 'power4.out', stagger: { amount: 0.4 } });
    const st = ScrollTrigger.create({ trigger: el, start: 'top 80%', onEnter: () => tl.play(), onLeaveBack: () => tl.pause(0) });
    return () => { st.kill(); tl.kill(); };
  }, [reduced]);
  return (
    <h2 ref={ref} id="adv-title" className="h2 mx-auto max-w-[20ch] text-center uppercase">
      {lines.map((l, li) => (
        <span key={li} className={`block ${l.accent ? 'text-sun' : ''}`}>
          {l.text.split(' ').map((w, wi) => (
            <span key={wi} className="inline-block overflow-hidden pb-[0.08em] align-top">
              {[...w].map((c, ci) => <span key={ci} data-ch className="inline-block">{c}</span>)}
              {wi < l.text.split(' ').length - 1 && <span className="inline-block">&nbsp;</span>}
            </span>
          ))}
        </span>
      ))}
    </h2>
  );
}

export function WhyArcedo() {
  const reduced = useReducedMotion();
  const desktop = useMediaQuery('(min-width: 992px)');
  const animate = desktop && !reduced;
  const row = useRef<HTMLDivElement>(null);
  const mid = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLDivElement>(null);
  const numRef = useRef<HTMLSpanElement>(null);
  const [count, setCount] = useState(reduced ? om.value : 10);
  const [design, deliver, operate] = stages;
  const lists = useReveal<HTMLDivElement>({ threshold: 0.15 });

  /* entrance / exit: contract the middle card, reveal captions, draw the survey frame */
  useEffect(() => {
    const r = row.current, m = mid.current, t = trigger.current;
    if (!animate || !r || !m || !t) return;
    const caps = r.querySelectorAll('[data-cap]');
    const frame = m.querySelectorAll('[data-frame]');
    const finalW = () => (r.clientWidth - GAP * 2) / 3;
    let open = false, tl: gsap.core.Timeline | null = null;
    gsap.set(m, { width: r.clientWidth });
    gsap.set(caps, { autoAlpha: 0, yPercent: 10 });
    gsap.set(frame, { strokeDashoffset: 1 });

    const enter = () => {
      if (open) return; open = true; tl?.kill();
      tl = gsap.timeline()
        .to(m, { width: finalW(), duration: 0.7, ease: 'power1.out' })
        .to(caps, { autoAlpha: 1, yPercent: 0, duration: 0.3 }, 0.3)
        .to(frame, { strokeDashoffset: 0, duration: 0.9, ease: 'power1.in', stagger: 0.06 }, 0.7);
    };
    const exit = () => {
      if (!open) return; open = false; tl?.kill();
      tl = gsap.timeline()
        .to(caps, { autoAlpha: 0, yPercent: 10, duration: 0.3 })
        .to(frame, { strokeDashoffset: 1, duration: 0.5 }, 0)
        .to(m, { width: r.clientWidth, duration: 0.7, ease: 'power1.out' }, 0.3);
    };
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? enter() : exit()), { threshold: 0 });
    io.observe(t);
    const onResize = () => gsap.set(m, { width: open ? finalW() : r.clientWidth });
    window.addEventListener('resize', onResize);
    return () => { io.disconnect(); window.removeEventListener('resize', onResize); tl?.kill(); gsap.set([m, ...caps, ...frame], { clearProps: 'all' }); };
  }, [animate]);

  /* O&M counter: once, when the figure's top reaches 63% of the viewport */
  useEffect(() => {
    const el = numRef.current;
    if (!el || reduced) { setCount(om.value); return; }
    let raf = 0;
    const st = ScrollTrigger.create({
      trigger: el, start: 'top 63%', once: true,
      onEnter: () => {
        const t0 = performance.now();
        const tick = (now: number) => {
          const k = Math.min((now - t0) / 1500, 1);
          setCount(Math.floor(10 + (om.value - 10) * k));
          if (k < 1) raf = requestAnimationFrame(tick); else setCount(om.value);
        };
        raf = requestAnimationFrame(tick);
      },
    });
    return () => { st.kill(); cancelAnimationFrame(raf); };
  }, [reduced]);

  const card = 'relative shrink-0 overflow-hidden rounded-[24px]';
  const size = desktop ? 'h-[clamp(460px,64vh,600px)]' : 'h-auto w-[20rem] aspect-[2/3]';
  const sideW = desktop ? { width: `calc((100% - ${GAP * 2}px) / 3)`, minWidth: `calc((100% - ${GAP * 2}px) / 3)` } : undefined;

  return (
    <section id="advantage" aria-labelledby="adv-title" className="brand-backdrop-light relative overflow-hidden py-[clamp(88px,11vw,170px)]">
      <CurveCrest color="var(--paper)" />
      <div className="wrap">
        <SplitHeading reduced={reduced} lines={[{ text: 'Engineering confidence' }, { text: 'at every stage.', accent: true }]} />

        <div className="relative mt-[clamp(40px,5vw,64px)]">
          <div ref={row} className={`flex gap-5 ${desktop ? 'justify-center' : '-mx-[var(--gutter)] snap-x snap-mandatory overflow-x-auto px-[var(--gutter)] pb-2 [scrollbar-width:none]'}`}>
            {/* 01 · Design */}
            <article className={`${card} ${size} snap-start bg-[#e8f1f8] text-ink`} style={sideW}>
              <div data-cap className="relative z-10 p-7">
                <p className="text-[0.95rem] font-medium text-[var(--sun-text)]">{design.label.replace(/^\d+\s/, '')}</p>
                <h3 className="mt-3 text-[clamp(1.25rem,1rem+0.6vw,1.6rem)] font-semibold leading-snug tracking-[-0.01em]">{design.title}</h3>
                <p className="mt-2 max-w-[34ch] text-[0.92rem] leading-relaxed text-ink-soft">{design.text}</p>
              </div>
              <img src={assets[design.image].src} alt={assets[design.image].alt} loading="lazy" className="absolute inset-x-0 bottom-0 h-[52%] w-full object-cover [mask-image:linear-gradient(to_bottom,transparent,black_28%)]" />
            </article>

            {/* 02 · Deliver: opens full width */}
            <article ref={mid} className={`${card} ${size} snap-start bg-navy text-white`} style={desktop ? { width: '100%' } : undefined}>
              <img src={assets.heroAerial.src} alt={assets.heroAerial.alt} loading="lazy" className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition: '50% 55%' }} />
              <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(2,98,166,.15)_0%,rgba(2,98,166,.1)_45%,rgba(2,98,166,.85)_100%)]" />
              {/* survey frame, drawn after the card settles */}
              <svg aria-hidden="true" viewBox="0 0 100 150" preserveAspectRatio="none" className="pointer-events-none absolute inset-[22px] h-[calc(100%-44px)] w-[calc(100%-44px)]">
                {['M0 14 V0 H14', 'M86 0 H100 V14', 'M100 136 V150 H86', 'M14 150 H0 V136'].map((d) => (
                  <path key={d} data-frame d={d} pathLength={1} strokeDasharray="1 1" fill="none" stroke="#fe9732" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
                ))}
                <path data-frame d="M50 66 V84 M41 75 H59" pathLength={1} strokeDasharray="1 1" fill="none" stroke="rgba(255,255,255,.75)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
              </svg>
              <div data-cap className="absolute inset-x-0 bottom-0 p-7">
                <p className="text-[0.95rem] font-medium text-sun">{deliver.label.replace(/^\d+\s/, '')}</p>
                <h3 className="mt-2 text-[clamp(1.25rem,1rem+0.6vw,1.6rem)] font-semibold leading-snug">{deliver.title}</h3>
                <p className="mt-2 max-w-[34ch] text-[0.92rem] leading-relaxed text-white/80">{deliver.text}</p>
                <p className="mt-4 text-[0.72rem] text-white/55">Capgemini campus, Mumbai · an Arcedo Systems project</p>
              </div>
            </article>

            {/* 03 · Operate: the O&M figure */}
            <article className={`${card} ${size} snap-start bg-[#0262a6] text-white`} style={sideW}>
              <img src={assets[operate.image].src} alt={assets[operate.image].alt} loading="lazy" className="absolute inset-x-0 bottom-0 h-[50%] w-full object-cover opacity-90 [mask-image:linear-gradient(to_bottom,transparent,black_35%)]" />
              <div data-cap className="relative z-10 p-7">
                <p className="text-[0.95rem] font-medium text-sun">{operate.label.replace(/^\d+\s/, '')}</p>
                <p className="num mt-3 font-bold leading-none tracking-[-0.04em]" style={{ fontSize: 'clamp(3rem, 2rem + 2.6vw, 4.6rem)' }} aria-label={`${om.value} ${om.suffix} ${om.label}`}>
                  <span ref={numRef} aria-hidden="true">{count}</span><span aria-hidden="true" className="ml-1 text-[0.45em] font-semibold text-sun">{om.suffix}</span>
                </p>
                <p className="mt-2 text-[1.05rem] font-medium">{om.label}: {om.context.toLowerCase()}</p>
                <p className="mt-3 max-w-[34ch] text-[0.92rem] leading-relaxed text-white/70">{operate.text}</p>
              </div>
            </article>
          </div>
          {/* entry trigger: starts 70% down the row, one row tall */}
          {animate && <div ref={trigger} aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-[70%] h-full" />}
        </div>

        {/* what each stage covers */}
        {/* value-proposition cards (PPT slide 13): blue title strip, orange-badged points, dashed frame */}
        <div ref={lists} className="mt-12 grid gap-5 md:grid-cols-3">
          {stages.map((s, si) => {
            const Icon = STAGE_ICON[s.id] ?? Check;
            return (
              <div key={s.id} className="group relative overflow-hidden rounded-[22px] bg-white shadow-[0_24px_50px_-34px_rgba(2,98,166,.55)] transition-transform duration-500 hover:-translate-y-1" style={{ '--r': '22px' } as React.CSSProperties}>
                <span aria-hidden="true" className="dash-frame dash-frame--blue" style={{ transitionDelay: `${250 + si * 150}ms` }} />
                <div className="flex items-center gap-3 bg-blue px-6 py-4 text-white">
                  <span className="ppt-badge h-10 w-10" style={{ '--d': `${200 + si * 150}ms` } as React.CSSProperties} aria-hidden="true"><Icon size={19} strokeWidth={1.9} /></span>
                  <p className="text-[1.02rem] font-semibold leading-tight">{s.title}</p>
                </div>
                <ul className="space-y-3 px-6 pb-7 pt-5">
                  {s.points.map((p, pi) => (
                    <li key={p} className="flex gap-3 text-[0.92rem] leading-snug text-ink">
                      <span aria-hidden="true" className="ppt-badge mt-[1px] h-5 w-5" style={{ '--d': `${400 + si * 150 + pi * 80}ms` } as React.CSSProperties}><Check size={11} strokeWidth={3} /></span>
                      {p}
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
