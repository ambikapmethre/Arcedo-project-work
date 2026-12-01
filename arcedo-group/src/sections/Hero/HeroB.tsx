import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from 'react';
import { gsap } from 'gsap';
import { useIsMobile, useReducedMotion } from '../../hooks';
import { useScrollTo } from '../../components/motion/SmoothScroll';
import { HeroAmbient } from './HeroAmbient';

/*
 * HERO · OPTION B: "Three worlds, one system" (cinematic corporate)
 * Three scenes of the Arcedo ecosystem in one light: solar, storage, EV charging.
 *  load    the first scene opens like a curtain from a horizontal slit; the headline rises line by line.
 *  scroll  (pinned, scrubbed, reversible) each next scene wipes in from the right behind a thin seam of light;
 *          the incoming image glides in, the outgoing one recedes and dims. A restrained caption names the company,
 *          the service and one line; a key figure counts up on the right.
 *  ambient every scene breathes with a very slow zoom; on desktop it drifts a few pixels against the cursor.
 *  chrome  hairline progress segments (click to jump), "Scroll to explore", "Skip intro". Nothing else.
 * Copy: headline and lead from the Arcedo Group MD; captions and figures from the company profile.
 * The images are rendered illustrations, not photographs of Arcedo projects; the alt text says so.
 * Reduced motion: the first scene as a still, graded, with the headline.
 */
type Scene = { id: string; label: string; company: string; service: string; line: string; fig: number; unit: string; figNote: string; pos: string; posMob: string; alt: string };
const SCENES: Scene[] = [
  { id: 'solar', label: 'Solar', company: 'Arcedo Systems', service: 'Solar EPC', line: 'Rooftop, ground-mount, carport and floating plants, designed, built and maintained in-house.', fig: 44, unit: 'MW', figNote: 'largest plant in our project credentials', pos: '40% 50%', posMob: '30% 50%', alt: 'Illustration: solar arrays on a garden terrace beside a modern home, a city skyline at sunrise' },
  { id: 'storage', label: 'Storage', company: 'Storen', service: 'Battery energy storage', line: 'Storage that keeps businesses and infrastructure running, from 261 kWh cabinets to 20 MWh systems.', fig: 20, unit: 'MWh', figNote: 'battery systems, from 261 kWh cabinets', pos: '58% 50%', posMob: '48% 50%', alt: 'Illustration: battery energy storage containers beside a solar array and a glass building at sunrise' },
  { id: 'ev', label: 'EV charging', company: 'Vigor EV', service: 'EV charging infrastructure', line: 'Solar carports and DC fast charging for highways, cities, commercial spaces and fleets.', fig: 240, unit: 'kW', figNote: 'DC fast chargers, from 60 kW', pos: '58% 50%', posMob: '56% 50%', alt: 'Illustration: an electric car charging outside a modern home, a city skyline at sunset' },
];
const STOPS = [0.15, 0.55, 0.95];
const HIDDEN = 'inset(0% 0% 0% 100%)', FULL = 'inset(0% 0% 0% 0%)';
const src = (id: string) => ({ src: `/hero/scenes/${id}.webp`, srcSet: `/hero/scenes/${id}-1000.webp 1000w, /hero/scenes/${id}.webp 1672w` });
const Arrow = ({ className = 'h-4 w-4' }: { className?: string }) => (
  <svg aria-hidden="true" viewBox="0 0 16 16" className={className}><path d="M2 8h11M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
);

export function HeroB() {
  const reduced = useReducedMotion();
  const mobile = useIsMobile();
  const motion = !reduced;
  const scrollTo = useScrollTo();

  const section = useRef<HTMLElement>(null);
  const copy = useRef<HTMLDivElement>(null);
  const layers = useRef<(HTMLDivElement | null)[]>([]);
  const intros = useRef<(HTMLDivElement | null)[]>([]);
  const drifts = useRef<(HTMLDivElement | null)[]>([]);
  const imgs = useRef<(HTMLImageElement | null)[]>([]);
  const shades = useRef<(HTMLDivElement | null)[]>([]);
  const caps = useRef<(HTMLDivElement | null)[]>([]);
  const figs = useRef<(HTMLDivElement | null)[]>([]);
  const nums = useRef<(HTMLSpanElement | null)[]>([]);
  const fills = useRef<(HTMLSpanElement | null)[]>([]);
  const seam = useRef<HTMLDivElement>(null);
  const chrome = useRef<HTMLDivElement>(null);
  const st = useRef({ start: 0, end: 0 });
  const [ready, setReady] = useState(!motion);
  const [active, setActive] = useState(0);

  /* load: curtain opens from a slit, then the type rises */
  useEffect(() => {
    if (!motion) return;
    const t = window.setTimeout(() => setReady(true), 650);
    const tl = gsap.timeline();
    tl.fromTo(layers.current[0], { clipPath: 'inset(49.5% 0% 49.5% 0%)' }, { clipPath: FULL, duration: 1.7, ease: 'expo.inOut' }, 0.1)
      .fromTo(intros.current[0], { scale: 1.22 }, { scale: 1, duration: 2.6, ease: 'expo.out' }, 0.1)
      .fromTo(chrome.current, { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 1, ease: 'power3.out' }, 1.5);
    return () => { window.clearTimeout(t); tl.kill(); };
  }, [motion]);

  /* scroll: wipe from scene to scene */
  useEffect(() => {
    if (!motion || !section.current) return;
    const [, l1, l2] = layers.current, [i0, i1, i2] = imgs.current, [s0, s1] = shades.current;
    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: section.current, start: 'top top', end: mobile ? '+=280%' : '+=340%', pin: true, scrub: 1, anticipatePin: 1,
        onRefresh: (s) => { st.current = { start: s.start, end: s.end }; },
        onUpdate: (s) => {
          const p = s.progress;
          fills.current.forEach((f, i) => { if (f) f.style.transform = `scaleX(${gsap.utils.clamp(0, 1, (p - i / 3) * 3)})`; });
          setActive(p < 0.41 ? 0 : p < 0.8 ? 1 : 2);
        },
      },
    });
    const capIn = (i: number, at: number) => {
      const c = caps.current[i], f = figs.current[i], n = nums.current[i], parts = c?.querySelectorAll('[data-p]');
      const o = { v: 0 };
      tl.set([c, f], { autoAlpha: 1 }, at)
        .fromTo(parts!, { autoAlpha: 0, y: 34 }, { autoAlpha: 1, y: 0, duration: 0.07, stagger: 0.014, ease: 'power3.out' }, at)
        .fromTo(f, { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 0.07, ease: 'power3.out' }, at + 0.02)
        .fromTo(o, { v: 0 }, { v: SCENES[i].fig, duration: 0.045, ease: 'power2.out', onUpdate: () => { if (n) n.textContent = String(Math.round(o.v)); } }, at + 0.01);
    };
    const capOut = (i: number, at: number) => {
      const c = caps.current[i], f = figs.current[i];
      tl.to(c!.querySelectorAll('[data-p]'), { autoAlpha: 0, y: -24, duration: 0.04, stagger: 0.006, ease: 'power2.in' }, at)
        .to(f, { opacity: 0, y: -20, duration: 0.04, ease: 'power2.in' }, at)
        .set([c, f], { autoAlpha: 0 }, at + 0.05);
    };
    const wipe = (lIn: HTMLElement | null, iIn: HTMLElement | null, iOut: HTMLElement | null, sOut: HTMLElement | null, at: number, dur: number) => {
      const io = 'power3.inOut';
      tl.fromTo(lIn, { clipPath: HIDDEN }, { clipPath: FULL, duration: dur, ease: io }, at)
        .fromTo(iIn, { xPercent: 14, scale: 1.14 }, { xPercent: 0, scale: 1.04, duration: dur, ease: io }, at)
        .fromTo(iOut, { xPercent: 0, scale: 1.04 }, { xPercent: -9, scale: 1.1, duration: dur, ease: io }, at)
        .fromTo(sOut, { opacity: 0 }, { opacity: 0.6, duration: dur, ease: io }, at)
        .fromTo(seam.current, { left: '100%' }, { left: '0%', duration: dur, ease: io }, at)
        .fromTo(seam.current, { autoAlpha: 0 }, { autoAlpha: 1, duration: dur * 0.15 }, at)
        .to(seam.current, { autoAlpha: 0, duration: dur * 0.2 }, at + dur * 0.8);
    };
    // (the wrapper, not the lines: the lines carry CSS reveal transitions that would lag a scrubbed tween)
    tl.to(copy.current, { autoAlpha: 0, y: -48, duration: 0.07, ease: 'power2.in' }, 0.01);
    capIn(0, 0.08);
    capOut(0, 0.26);
    wipe(l1, i1, i0, s0, 0.27, 0.25);
    capIn(1, 0.48);
    capOut(1, 0.65);
    wipe(l2, i2, i1, s1, 0.66, 0.24);
    capIn(2, 0.86);
    tl.to({}, { duration: 0.04 }, 0.96);
    return () => { tl.scrollTrigger?.kill(); tl.kill(); };
  }, [motion, mobile]);

  /* pointer drift (desktop) */
  useEffect(() => {
    if (!motion || mobile || !section.current) return;
    const els = drifts.current.filter(Boolean) as HTMLDivElement[];
    const qx = gsap.quickTo(els, 'x', { duration: 1.6, ease: 'power3.out' }), qy = gsap.quickTo(els, 'y', { duration: 1.6, ease: 'power3.out' });
    const el = section.current;
    const move = (e: PointerEvent) => { qx(-(e.clientX / innerWidth - 0.5) * 24); qy(-(e.clientY / innerHeight - 0.5) * 14); };
    el.addEventListener('pointermove', move);
    return () => el.removeEventListener('pointermove', move);
  }, [motion, mobile]);

  const jump = (i: number) => { const { start, end } = st.current; if (motion && end > start) scrollTo(start + (end - start) * STOPS[i]); };
  const go = (id: string) => (e: MouseEvent<HTMLAnchorElement>) => { e.preventDefault(); scrollTo(id, -10); };
  const d = (ms: number) => ({ '--d': `${ms}ms` }) as CSSProperties;

  return (
    <section id="top" ref={section} aria-labelledby="hero-title" className={`relative isolate h-[100svh] min-h-[620px] overflow-hidden bg-[#0262a6] text-white ${ready ? 'is-in' : ''}`}>
      {/* scenes */}
      {SCENES.map((s, i) => (
        <div key={s.id} ref={(el) => { layers.current[i] = el; }} className="absolute inset-0 overflow-hidden will-change-[clip-path]"
          style={{ zIndex: i, clipPath: motion && i > 0 ? HIDDEN : undefined, display: !motion && i > 0 ? 'none' : undefined }}>
          <div ref={(el) => { intros.current[i] = el; }} className="absolute inset-0">
            <div className={`absolute inset-0 ${motion ? 'animate-[heroBreath_16s_ease-in-out_infinite_alternate]' : ''}`}>
              <div ref={(el) => { drifts.current[i] = el; }} className="absolute inset-[-2%]">
                <img ref={(el) => { imgs.current[i] = el; }} {...src(s.id)} sizes="100vw" alt={i === 0 ? s.alt : ''} aria-hidden={i === 0 ? undefined : true}
                  fetchPriority={i === 0 ? 'high' : 'low'} decoding="async"
                  className="absolute inset-0 h-full w-full object-cover [object-position:var(--pm)] md:[object-position:var(--pd)]"
                  style={{ '--pd': s.pos, '--pm': s.posMob, transform: 'scale(1.04)' } as CSSProperties} />
              </div>
            </div>
          </div>
          <div ref={(el) => { shades.current[i] = el; }} aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[#0262a6] opacity-0" />
        </div>
      ))}

      {/* seam of light that leads every wipe */}
      <div ref={seam} aria-hidden="true" className="pointer-events-none invisible absolute inset-y-0 z-[4] w-0">
        <span className="absolute inset-y-0 -left-[60px] w-[120px] bg-[linear-gradient(90deg,rgba(255,255,255,0),rgba(255,255,255,.16),rgba(255,255,255,0))]" />
        <span className="absolute inset-y-0 -left-px w-[2px] bg-[linear-gradient(180deg,rgba(254,151,50,0),#fe9732_30%,#fe9732_70%,rgba(254,151,50,0))] shadow-[0_0_18px_3px_rgba(254,151,50,.55)]" />
      </div>

      {/* grade: brand-blue from the left (desktop) / top (phones), a soft floor and a soft ceiling for the header */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[5] bg-[linear-gradient(90deg,rgba(2,98,166,.74)_0%,rgba(2,98,166,.46)_28%,rgba(2,98,166,.1)_50%,rgba(2,98,166,0)_64%)] max-md:bg-[linear-gradient(180deg,rgba(2,98,166,.9)_0%,rgba(2,98,166,.62)_42%,rgba(2,98,166,.1)_64%,rgba(2,98,166,.55)_100%)]" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 z-[5] h-[30%] bg-[linear-gradient(0deg,rgba(2,98,166,.6),rgba(2,98,166,0))]" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 z-[5] h-[18%] bg-[linear-gradient(180deg,rgba(2,98,166,.42),rgba(2,98,166,0))]" />

      {/* live layer: sun rays, drifting light, currents of energy */}
      {motion && <HeroAmbient className="z-[6]" density={mobile ? 0.6 : 1} />}

      {/* headline */}
      <div ref={copy} className="absolute inset-x-0 top-0 z-[7] pt-[calc(var(--header-h)+clamp(40px,12vh,150px))] max-md:pt-[calc(var(--header-h)+28px)]">
        <div className="wrap">
          <p data-c className="rv flex items-center gap-3 text-[0.95rem] font-medium text-white/85" style={d(150)}><span aria-hidden="true" className="h-px w-10 bg-sun" />Arcedo Group</p>
          <h1 data-c id="hero-title" className="mt-[clamp(14px,2.4vh,26px)] text-[clamp(2.8rem,min(6.6vw,10.5vh),6.8rem)] font-medium leading-[0.96] tracking-[-0.045em]">
            <span className="rv-line" style={{ '--i': 0, '--d': '200ms' } as CSSProperties}><span>Reshaping energy</span></span>
            <span className="rv-line" style={{ '--i': 1, '--d': '200ms' } as CSSProperties}><span>for the <span className="hero-shimmer">future.</span></span></span>
          </h1>
          <p data-c className="rv mt-[clamp(18px,3vh,32px)] max-w-[44ch] text-[clamp(1rem,0.92rem+0.3vw,1.2rem)] font-light leading-relaxed text-white/85" style={d(600)}>
            Solar EPC, home solar, clean power generation, battery storage, EV charging and recycling, since 2016.
          </p>
          <div data-c className="rv mt-[clamp(24px,4vh,44px)] flex flex-wrap items-center gap-x-9 gap-y-3" style={d(750)}>
            <a href="#solutions" onClick={go('#solutions')} className="group inline-flex h-[56px] items-center gap-4 rounded-full bg-white pl-7 pr-2 text-[0.95rem] font-semibold text-ink transition-colors duration-500 hover:bg-sun hover:text-white focus-visible:bg-sun focus-visible:text-white">
              Explore our solutions
              <span className="grid h-10 w-10 place-items-center rounded-full bg-ink text-white transition-transform duration-500 ease-[cubic-bezier(.19,1,.22,1)] group-hover:translate-x-0.5 group-hover:bg-white group-hover:text-sun"><Arrow /></span>
            </a>
            <a href="#contact" onClick={go('#contact')} className="group inline-flex items-center gap-2.5 text-[0.95rem] font-medium text-white">
              <span className="relative">Get a site assessment<span aria-hidden="true" className="absolute -bottom-1.5 left-0 h-px w-full origin-left bg-white/60 transition-transform duration-500 group-hover:scale-x-0" /></span>
              <Arrow className="h-4 w-4 transition-transform duration-500 group-hover:translate-x-1" />
            </a>
          </div>
        </div>
      </div>

      {/* scene captions (same place as the headline) */}
      {motion && SCENES.map((s, i) => (
        <div key={s.id} ref={(el) => { caps.current[i] = el; }} className="invisible absolute inset-x-0 top-0 z-[7] pt-[calc(var(--header-h)+clamp(40px,12vh,150px))] max-md:pt-[calc(var(--header-h)+28px)]">
          <div className="wrap">
            <p data-p className="flex items-center gap-3 text-[0.95rem] font-medium text-white/85"><span aria-hidden="true" className="h-px w-10 bg-sun" />{s.company}</p>
            <p data-p className="mt-[clamp(14px,2.4vh,26px)] max-w-[14ch] text-[clamp(2.4rem,min(5.2vw,8.5vh),5.4rem)] font-medium leading-[0.98] tracking-[-0.04em]">{s.service}</p>
            <p data-p className="mt-[clamp(16px,2.6vh,28px)] max-w-[40ch] text-[clamp(1rem,0.92rem+0.3vw,1.2rem)] font-light leading-relaxed text-white/85">{s.line}</p>
          </div>
        </div>
      ))}

      {/* key figure per scene */}
      {motion && SCENES.map((s, i) => (
        <div key={s.id} ref={(el) => { figs.current[i] = el; }} className="invisible absolute bottom-[clamp(96px,15vh,150px)] right-[var(--gutter)] z-[7] text-right max-md:bottom-[96px] max-md:left-[var(--gutter)] max-md:text-left">
          <p className="num font-light leading-none tracking-[-0.05em] [text-shadow:0_4px_30px_rgba(2,62,110,.45)]">
            <span ref={(el) => { nums.current[i] = el; }} className="text-[clamp(3.2rem,min(7vw,11vh),7.5rem)]">0</span>
            <span className="ml-2 text-[clamp(1.2rem,1rem+1vw,2.2rem)] font-normal tracking-[-0.02em] text-sun">{s.unit}</span>
          </p>
          <p className="mt-2 text-[0.85rem] font-light text-white/80 md:ml-auto md:max-w-[26ch]">{s.figNote}</p>
        </div>
      ))}

      {/* chrome: hairline progress + scroll / skip */}
      {motion && (
        <div ref={chrome} className="invisible absolute inset-x-0 bottom-[clamp(22px,4vh,40px)] z-[8]">
          <div className="wrap flex items-end justify-between gap-8">
            <div className="flex flex-1 gap-[clamp(12px,2vw,28px)] md:max-w-[620px]">
              {SCENES.map((s, i) => (
                <button key={s.id} type="button" onClick={() => jump(i)} aria-current={active === i ? 'step' : undefined} className="group flex min-w-0 flex-1 flex-col gap-3 text-left">
                  <span className={`truncate text-[0.8rem] font-medium transition-colors duration-500 ${active === i ? 'text-white' : 'text-white/55 group-hover:text-white/85'}`}>{s.label}</span>
                  <span aria-hidden="true" className="relative block h-px w-full bg-white/25">
                    <span ref={(el) => { fills.current[i] = el; }} className="absolute inset-x-0 -top-px block h-[3px] origin-left scale-x-0 bg-sun" />
                  </span>
                </button>
              ))}
            </div>
            <div className="hidden items-center gap-8 md:flex">
              <span aria-hidden="true" className="flex items-center gap-3 text-[0.8rem] font-medium text-white/70">
                <span className="relative h-px w-10 overflow-hidden bg-white/25"><span className="absolute inset-y-0 left-0 w-1/2 animate-[heroSweep_2.2s_cubic-bezier(.65,0,.35,1)_infinite] bg-white" /></span>
                Scroll to explore
              </span>
              <button type="button" onClick={() => scrollTo(st.current.end + 2)} className="group relative text-[0.8rem] font-medium text-white">
                Skip intro<span aria-hidden="true" className="absolute -bottom-1 left-0 h-px w-full origin-right bg-white/60 transition-transform duration-500 group-hover:scale-x-0" />
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
