import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { SceneCanvas } from '../../components/three/SceneCanvas';
import { SolarFieldScene } from '../../components/three/SolarFieldScene';
import { Button } from '../../components/ui';
import { useCountUp, useInView, useIsMobile, useQuality, useReducedMotion } from '../../hooks';
import { assets } from '../../data/assets';
import { stats } from '../../data/content';
import { useScrollTo } from '../../components/motion/SmoothScroll';

/*
 * HERO · OPTION A: "Follow the sun" (the previous hero, kept for comparison)
 * A real-time utility-scale field of single-axis trackers at sunrise.
 *  load    the camera settles in low over the glass, the headline lines in, copy and buttons follow.
 *  pointer steers the sun; every tracker row turns to face it.
 *  scroll  pinned, one camera move: macro on a module → rows to the horizon → aerial over the plant,
 *          the sun climbs, the real figures arrive, and the view deepens into the brand blue below.
 * Phones: fewer rows, no shadows, no hold, the sun sweeps by itself. Reduced motion: one still frame.
 * No WebGL: the Capgemini Mumbai aerial (an Arcedo Systems project) with the same copy.
 */
const FIGURES = [stats[0], stats[3], stats[4], stats[5]];

function Figure({ s, run, reduced }: { s: (typeof stats)[number]; run: boolean; reduced: boolean }) {
  const n = useCountUp(s.value, run, 1600, reduced);
  return (
    <div className="min-w-0 border-l border-white/25 pl-4">
      <p className="num text-[clamp(1.6rem,1.1rem+1.4vw,2.6rem)] font-bold leading-none tracking-[-0.02em]" aria-label={`${s.value}${s.suffix} ${s.label}`}>
        <span aria-hidden="true">{n}<span className="ml-0.5 text-[0.55em] text-sun">{s.suffix}</span></span>
      </p>
      <p className="mt-2 text-[0.82rem] font-medium text-white/80">{s.label.charAt(0).toUpperCase() + s.label.slice(1).toLowerCase()}</p>
    </div>
  );
}

export function HeroA() {
  const reduced = useReducedMotion();
  const mobile = useIsMobile();
  const q = useQuality();
  const cinematic = !reduced && !mobile;
  const scrollTo = useScrollTo();

  const section = useRef<HTMLElement>(null);
  const copy = useRef<HTMLDivElement>(null);
  const figures = useRef<HTMLDivElement>(null);
  const deepen = useRef<HTMLDivElement>(null);
  const wash = useRef<HTMLDivElement>(null);
  const progress = useRef(0);
  const intro = useRef(reduced ? 1 : 0);
  const pointer = useRef(0);
  const [ready, setReady] = useState(false);
  const [showFigures, setShowFigures] = useState(!cinematic);
  const [viewRef, inView] = useInView<HTMLDivElement>('0px');

  /* load: camera settles, copy lines in */
  useEffect(() => {
    const raf = requestAnimationFrame(() => setReady(true));
    if (reduced) return () => cancelAnimationFrame(raf);
    const tw = gsap.to(intro, { current: 1, duration: 3.2, ease: 'power3.out', delay: 0.2 });
    return () => { cancelAnimationFrame(raf); tw.kill(); };
  }, [reduced]);

  /* pointer steers the sun; on phones the sun sweeps slowly by itself */
  useEffect(() => {
    if (reduced) return;
    if (mobile) {
      const tw = gsap.fromTo(pointer, { current: -0.8 }, { current: 0.8, duration: 9, ease: 'sine.inOut', yoyo: true, repeat: -1 });
      return () => { tw.kill(); };
    }
    const sec = section.current;
    const on = (e: PointerEvent) => { pointer.current = (e.clientX / innerWidth) * 2 - 1; };
    sec?.addEventListener('pointermove', on);
    return () => sec?.removeEventListener('pointermove', on);
  }, [reduced, mobile]);

  /* scroll: one camera move, then hand over to the ecosystem blue */
  useEffect(() => {
    if (!cinematic || !section.current) return;
    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: section.current, start: 'top top', end: '+=160%', pin: true, scrub: 0.9, anticipatePin: 1,
        onUpdate: (s) => setShowFigures((v) => (v || s.progress > 0.55 ? true : v)),
      },
    });
    tl.to(progress, { current: 1, duration: 1 }, 0)
      .to(copy.current, { yPercent: -22, autoAlpha: 0, duration: 0.32 }, 0.12)
      .to(wash.current, { opacity: 0.25, duration: 0.3 }, 0.2) // the headline wash leaves with the headline (the plant reads in full light)
      .fromTo(figures.current, { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.2, ease: 'power2.out' }, 0.58)
      .fromTo(deepen.current, { opacity: 0 }, { opacity: 1, duration: 0.18 }, 0.84);
    return () => { tl.scrollTrigger?.kill(); tl.kill(); };
  }, [cinematic]);

  const still = <img src={assets.heroAerial.src} alt="" className="absolute inset-0 h-full w-full object-cover" fetchPriority="high" />;

  return (
    <section id="top" ref={section} aria-labelledby="hero-title" className={`relative isolate h-[100svh] min-h-[640px] overflow-hidden bg-navy text-white ${ready ? 'is-in' : ''}`}>
      <div ref={viewRef} className="absolute inset-0 -z-10">
        <SceneCanvas className="scene" active={inView} mode="day" fallback={still} camera={{ position: [1.6, 3.2, 16], fov: mobile ? 58 : 42, near: 0.1, far: 6000 }}
          label="A utility-scale solar plant of single-axis trackers at sunrise; the tracker rows turn to follow the sun">
          <SolarFieldScene progress={progress} intro={intro} pointer={pointer} lowTier={q.tier === 'low'} reduced={reduced} />
        </SceneCanvas>
      </div>

      {/* legibility: a soft floor and a left wash in the deepest brand blue */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 -z-[5] h-[55%] bg-gradient-to-t from-navy/85 via-navy/40 to-transparent" />
      <div ref={wash} aria-hidden="true" className="pointer-events-none absolute inset-0 -z-[5] bg-[linear-gradient(90deg,rgba(2,98,166,.72)_0%,rgba(2,98,166,.45)_32%,rgba(2,98,166,0)_58%)]" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 -z-[5] h-36 bg-gradient-to-b from-navy/45 to-transparent" />
      {/* hand-over: the view deepens into the ecosystem section's blue (#0262A6) */}
      <div ref={deepen} aria-hidden="true" className="pointer-events-none absolute inset-0 -z-[4] opacity-0" style={{ background: 'linear-gradient(180deg, rgba(2,98,166,0) 0%, rgba(2,98,166,0) 45%, rgba(2,98,166,.55) 78%, #0262a6 100%)' }} />

      <div ref={copy} className="wrap relative grid h-full grid-rows-[1fr_auto] pb-[clamp(24px,5vh,56px)] pt-[calc(var(--header-h)+24px)]">
        <div />
        <div className="grid items-end gap-10">
          <div>
            <h1 id="hero-title" className="h-display max-w-[14ch] uppercase leading-[1.02] [text-shadow:0_2px_30px_rgba(2,98,166,.45)]">
              {[<span key="a" className="text-sun">Reshaping</span>, 'energy for', 'the future.'].map((l, i) => (
                <span key={i} className="rv-line" style={{ '--i': i, '--d': '1000ms' } as React.CSSProperties}><span>{l}</span></span>
              ))}
            </h1>
            <p className="lead rv mt-6 max-w-[48ch] text-white/90" style={{ '--d': '1350ms' } as React.CSSProperties}>
              6 clean energy companies: solar, home solar, power generation, storage, EV charging and recycling.
            </p>
            <div className="rv mt-8 flex flex-wrap gap-3" style={{ '--d': '1500ms' } as React.CSSProperties}>
              <Button href="#solutions" onClick={(e) => { e.preventDefault(); scrollTo('#solutions', -10); }}>Explore Our Solutions</Button>
              <Button href="#projects" variant="ghost" onClick={(e) => { e.preventDefault(); scrollTo('#projects', -10); }}>Discover Our Projects</Button>
            </div>
          </div>
        </div>
      </div>

      {/* arrives with the aerial view */}
      <div ref={figures} className={`absolute inset-x-0 bottom-[clamp(24px,6vh,64px)] ${cinematic ? 'invisible' : 'hidden'}`}>
        <div className="wrap">
          <p className="mb-5 flex items-center gap-3 text-[0.95rem] font-medium text-white/85"><span aria-hidden="true" className="h-px w-10 bg-sun" />Arcedo Group · scale delivered</p>
          <div className="grid grid-cols-2 gap-6 md:grid-cols-4">{FIGURES.map((s) => <Figure key={s.label} s={s} run={showFigures} reduced={reduced} />)}</div>
        </div>
      </div>
    </section>
  );
}
