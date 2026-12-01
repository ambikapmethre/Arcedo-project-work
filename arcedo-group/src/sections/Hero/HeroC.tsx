import { Fragment, useEffect, useRef, useState, type MouseEvent } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useIsMobile, useReducedMotion } from '../../hooks';
import { useScrollTo } from '../../components/motion/SmoothScroll';
import { assets } from '../../data/assets';
import { HeroAmbient } from './HeroAmbient';

/*
 * HERO · OPTION C: full-bleed montage that becomes a card stack (motion modelled on the reference recording)
 *  load    a clean white cover lifts away; the headline and two buttons rise in, centred over the media.
 *  live    the montage crossfades with a slow push-in; sun rays, drifting light and currents of energy; a progress rail
 *          names the scene and fills in real time (click to jump); the media leans against the cursor.
 *  scroll  (pinned, scrubbed, reversible)
 *          1. the headline, buttons and rail lift away
 *          2. the full-screen media draws in to a framed panel, then on to a centred card (the montage keeps playing)
 *          3. five Arcedo project photos fan out from behind the card; they float and answer the cursor in depth
 *          4. a two-tone statement rises word by word under the stack, then a short paragraph
 * Statement and paragraph come from the Arcedo Group MD (6 companies, 1 connected ecosystem; services; since 2016).
 * The montage images are rendered illustrations (alt says so); the stack photos are real Arcedo projects.
 * Reduced motion: the first image as a still with the headline, the statement as plain text below; no pin, no cycling.
 */
const SLIDES = [
  { id: 'storage-worker', label: 'Solar and storage', pos: '40% 55%', alt: 'Illustration: an engineer walks between battery storage containers and a solar field at sunset' },
  { id: 'solar', label: 'Solar', pos: '35% 55%', alt: 'Illustration: solar arrays on a garden terrace beside a modern home at sunrise' },
  { id: 'ev-home', label: 'Home EV charging', pos: '50% 55%', alt: 'Illustration: an electric car charging at a home with a solar roof' },
  { id: 'storage', label: 'Battery storage', pos: '50% 60%', alt: 'Illustration: battery energy storage containers beside a solar array at sunrise' },
  { id: 'ev', label: 'EV charging', pos: '50% 60%', alt: 'Illustration: an electric car charging outside a modern home at sunset' },
];
/* the stack behind the card: centre offset and size in card units, depth for the cursor, float period */
const STACK = [
  { a: assets.technicianSunset, dx: -0.63, dy: -0.2, w: 0.45, h: 0.56, z: 1.2, f: 7.5 },
  { a: assets.floatingArray, dx: -0.12, dy: -0.6, w: 0.56, h: 0.46, z: 0.8, f: 9 },
  { a: assets.bessRoom, dx: 0.46, dy: -0.47, w: 0.5, h: 0.56, z: 1.4, f: 8 },
  { a: assets.rooftopSunrise, dx: 0.67, dy: 0.17, w: 0.48, h: 0.52, z: 1, f: 10 },
  { a: assets.projectInfosysCarpark, dx: -0.42, dy: 0.37, w: 0.55, h: 0.62, z: 1.6, f: 8.5 },
];
const LEAD = ['Six', 'clean', 'energy', 'companies,'];
const TAIL = ['one', 'connected', 'ecosystem.'];
const BODY = 'Arcedo Group brings solar EPC, home solar, clean power generation, battery storage, EV charging and recycling together. We design, build and maintain projects across India, since 2016.';
const HOLD = 5200; // ms each image is on screen
const FADE = 1400; // ms crossfade

type Geo = { W: number; H: number; cw: number; ch: number; cx: number; cy: number; m: boolean };

export function HeroC() {
  const reduced = useReducedMotion();
  const mobile = useIsMobile();
  const motion = !reduced;
  const scrollTo = useScrollTo();
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const media = useRef<HTMLDivElement>(null);
  const tilt = useRef<HTMLDivElement>(null);
  const zoom = useRef<HTMLDivElement>(null);
  const tint = useRef<HTMLDivElement>(null);
  const ambient = useRef<HTMLDivElement>(null);
  const copy = useRef<HTMLDivElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const cards = useRef<(HTMLDivElement | null)[]>([]);
  const depth = useRef<(HTMLDivElement | null)[]>([]);
  const statement = useRef<HTMLDivElement>(null);
  const tailSpace = useRef<HTMLDivElement>(null);
  const visible = useRef(true);
  const [active, setActive] = useState(0);
  const [cycle, setCycle] = useState(0); // restarts the rail fill when a slide is chosen by hand
  const [ready, setReady] = useState(!motion);

  /* the white cover lifts, then the copy rises */
  useEffect(() => { if (!motion) return; const t = window.setTimeout(() => setReady(true), 250); return () => window.clearTimeout(t); }, [motion]);

  /* visibility (pauses the loop off screen) */
  useEffect(() => {
    if (!section.current) return;
    const io = new IntersectionObserver(([e]) => { visible.current = e.isIntersecting; });
    io.observe(section.current);
    return () => io.disconnect();
  }, []);

  /* the montage loop: one timer per slide, so a click restarts the count */
  useEffect(() => {
    if (!motion || !ready) return;
    let id = 0;
    const next = () => {
      if (visible.current && !document.hidden) setActive((a) => (a + 1) % SLIDES.length);
      else id = window.setTimeout(next, 600);
    };
    id = window.setTimeout(next, HOLD);
    return () => window.clearTimeout(id);
  }, [motion, ready, active, cycle]);

  /* cursor: the media leans against the pointer; the stack answers in depth (desktop) */
  useEffect(() => {
    if (!motion || mobile || !section.current || !tilt.current) return;
    const qx = gsap.quickTo(tilt.current, 'x', { duration: 1.8, ease: 'power3.out' });
    const qy = gsap.quickTo(tilt.current, 'y', { duration: 1.8, ease: 'power3.out' });
    const dq = depth.current.map((el) => el && { x: gsap.quickTo(el, 'x', { duration: 1.4, ease: 'power3.out' }), y: gsap.quickTo(el, 'y', { duration: 1.4, ease: 'power3.out' }) });
    const el = section.current;
    const move = (e: PointerEvent) => {
      const nx = e.clientX / innerWidth - 0.5, ny = e.clientY / innerHeight - 0.5;
      qx(-nx * 26); qy(-ny * 16);
      dq.forEach((q, i) => { if (q) { q.x(nx * 22 * STACK[i].z); q.y(ny * 16 * STACK[i].z); } });
    };
    el.addEventListener('pointermove', move);
    return () => el.removeEventListener('pointermove', move);
  }, [motion, mobile]);

  /* scroll: copy leaves, the media becomes a card, the stack fans out, the statement rises */
  useEffect(() => {
    if (!motion || !stage.current) return;
    const geo = (): Geo => {
      const W = stage.current!.clientWidth, H = stage.current!.clientHeight, m = W < 900;
      const cw = m ? Math.min(W * 0.46, H * 0.24) : Math.min(W * 0.26, H * 0.35, 440);
      return { W, H, cw, ch: cw * 1.04, cx: W / 2, cy: H * (m ? 0.37 : 0.4), m };
    };
    // place the stack and the statement around the card (runs before every refresh)
    const layout = () => {
      const g = geo();
      STACK.forEach((s, i) => {
        const c = cards.current[i]; if (!c) return;
        const w = s.w * g.cw, h = s.h * g.ch;
        Object.assign(c.style, { width: `${w}px`, height: `${h}px`, left: `${g.cx + s.dx * g.cw - w / 2}px`, top: `${g.cy + s.dy * g.ch - h / 2}px` });
      });
      const st = statement.current;
      if (st) {
        st.style.top = `${g.cy + g.ch * 0.68 + (g.m ? 28 : 40)}px`;
        const over = st.offsetTop + st.offsetHeight + (g.m ? 64 : 96) - g.H;
        if (tailSpace.current) tailSpace.current.style.height = `${Math.max(0, over)}px`;
      }
    };
    layout();
    ScrollTrigger.addEventListener('refreshInit', layout);

    const shrink = { k: 0 };
    const paint = () => {
      const g = geo(), k = shrink.k, m = media.current, z = zoom.current;
      if (!m || !z) return;
      const t = g.cy - g.ch / 2, l = g.cx - g.cw / 2;
      m.style.clipPath = k <= 0 ? '' : `inset(${t * k}px ${(g.W - l - g.cw) * k}px ${(g.H - t - g.ch) * k}px ${l * k}px round ${22 * Math.min(1, k * 3)}px)`;
      const s = 1 + (Math.min(1, Math.max(g.ch / g.H, g.cw / g.W) * 1.35) - 1) * k;
      z.style.transformOrigin = `${g.cx}px ${g.cy}px`;
      z.style.transform = k <= 0 ? '' : `scale(${s})`;
    };
    ScrollTrigger.addEventListener('refresh', paint); // keep the card exact after a resize
    const words = statement.current?.querySelectorAll('[data-w]');
    const body = statement.current?.querySelector('[data-b]');

    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: stage.current, start: 'top top', end: () => (geo().m ? '+=170%' : '+=210%'), pin: true, scrub: 0.9, anticipatePin: 1, invalidateOnRefresh: true },
    });
    tl.to(copy.current, { autoAlpha: 0, y: -60, duration: 0.12, ease: 'power1.in' }, 0)
      .to(rail.current, { autoAlpha: 0, y: 20, duration: 0.08, ease: 'power1.in' }, 0)
      .to(ambient.current, { autoAlpha: 0, duration: 0.22 }, 0.06)
      // full screen -> card. The outline and the picture are driven by one progress value, both anchored on the card's
      // centre, so the scaled picture always covers the outline (no background showing at the edges mid-way)
      .fromTo(shrink, { k: 0 }, { k: 1, duration: 0.5, ease: 'power3.inOut', onUpdate: paint, immediateRender: false }, 0.08)
      .to(tint.current, { opacity: 0.35, duration: 0.2 }, 0.3)
      .fromTo(cards.current, {
        autoAlpha: 0, scale: 0.4,
        x: (i) => { const g = geo(); return -STACK[i].dx * g.cw; },
        y: (i) => { const g = geo(); return -STACK[i].dy * g.ch; },
      }, { autoAlpha: 1, scale: 1, x: 0, y: 0, duration: 0.22, stagger: 0.035, ease: 'power3.out' }, 0.5);
    if (words) tl.fromTo(words, { yPercent: 110 }, { yPercent: 0, duration: 0.12, stagger: 0.018, ease: 'power3.out' }, 0.64);
    if (body) tl.fromTo(body, { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.12, ease: 'power2.out' }, 0.82);
    tl.to({}, { duration: 0.04 }, 0.96);

    return () => { ScrollTrigger.removeEventListener('refreshInit', layout); ScrollTrigger.removeEventListener('refresh', paint); tl.scrollTrigger?.kill(); tl.kill(); };
  }, [motion]);

  const go = (id: string) => (e: MouseEvent<HTMLAnchorElement>) => { e.preventDefault(); scrollTo(id, -10); };
  const pick = (i: number) => { setActive(i); setCycle((c) => c + 1); };
  const word = (w: string, k: string, cls: string) => (
    <Fragment key={k}>
      <span className="inline-block overflow-hidden pb-[0.08em] align-top"><span data-w className={`inline-block ${cls}`}>{w}</span></span>{' '}
    </Fragment>
  );

  const statementInner = (
    <>
      <h2 className="text-[clamp(2rem,1.2rem+2.6vw,3.6rem)] font-normal leading-[1.08] tracking-[-0.035em]">
        {LEAD.map((w, i) => word(w, `l${i}`, 'text-ink'))}
        {TAIL.map((w, i) => word(w, `t${i}`, 'text-sun'))}
      </h2>
      <p data-b className="mt-[clamp(14px,2.4vh,24px)] max-w-[62ch] text-[clamp(0.95rem,0.9rem+0.2vw,1.05rem)] font-light leading-relaxed text-ink/75">{BODY}</p>
    </>
  );

  return (
    <section id="top" ref={section} aria-labelledby="hero-title" className="relative isolate bg-paper">
      <div ref={stage} className="relative h-[100svh] min-h-[600px] text-white">
        {/* the stack behind the card (real Arcedo projects) */}
        {motion && STACK.map((s, i) => (
          <div key={s.a.src} ref={(el) => { cards.current[i] = el; }} className="invisible absolute z-[1]">
            <div ref={(el) => { depth.current[i] = el; }} className="h-full w-full">
              <div className="h-full w-full animate-[heroFloat_var(--f)_ease-in-out_infinite_alternate] overflow-hidden rounded-[16px] bg-[#0262a6] shadow-[0_24px_50px_-28px_rgba(2,98,166,.55)]" style={{ '--f': `${s.f}s`, animationDelay: `${-i * 1.7}s` } as React.CSSProperties}>
                <img src={s.a.src} alt={s.a.alt} loading="lazy" decoding="async" className="h-full w-full object-cover" />
              </div>
            </div>
          </div>
        ))}

        {/* the montage (full screen, then a card) */}
        <div ref={media} className="absolute inset-0 z-[2] overflow-hidden bg-[#0262a6] will-change-[clip-path]">
          <div ref={zoom} className="absolute inset-0 will-change-transform">
          <div ref={tilt} className="absolute inset-[-2%]">
            {SLIDES.map((s, i) => {
              const on = i === active;
              return (
                <div key={s.id} className="absolute inset-0" aria-hidden={i === 0 ? undefined : true}
                  // incoming fades in on top; the outgoing one stays fully visible underneath until covered (no dip to the background)
                  style={{ opacity: on ? 1 : 0, zIndex: on ? 2 : 1, transition: on ? `opacity ${FADE}ms ease` : `opacity 0ms linear ${FADE}ms` }}>
                  <img src={`/hero/scenes/${s.id}.webp`} srcSet={`/hero/scenes/${s.id}-1000.webp 1000w, /hero/scenes/${s.id}.webp 1672w`} sizes="100vw"
                    alt={i === 0 ? s.alt : ''} decoding="async" fetchPriority={i === 0 ? 'high' : 'low'} loading={i < 2 ? 'eager' : 'lazy'}
                    className="absolute inset-0 h-full w-full object-cover"
                    style={{
                      objectPosition: s.pos,
                      // slow push-in with a slight drift while on screen; reset only after it has faded out
                      transform: motion && on ? `scale(1.1) translate3d(${i % 2 ? '-1.2%' : '1.2%'}, -0.8%, 0)` : 'scale(1)',
                      transition: motion ? (on ? `transform ${HOLD + FADE * 2}ms cubic-bezier(.25,.1,.25,1)` : `transform 0ms linear ${FADE}ms`) : undefined,
                    }} />
                </div>
              );
            })}
          </div>
          </div>
          {/* soft tint so the white type reads on any frame (eases off once the media is a card) */}
          <div ref={tint} aria-hidden="true" className="absolute inset-0 z-[3]">
            <div className="absolute inset-0 bg-[rgba(2,98,166,.22)]" />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_55%_at_50%_45%,rgba(1,40,70,.38),rgba(1,40,70,0)_75%)]" />
            <div className="absolute inset-x-0 top-0 h-[24%] bg-[linear-gradient(180deg,rgba(1,40,70,.4),rgba(1,40,70,0))]" />
            <div className="absolute inset-x-0 bottom-0 h-[26%] bg-[linear-gradient(0deg,rgba(1,40,70,.38),rgba(1,40,70,0))]" />
          </div>
          {/* live layer: sun rays, drifting light, currents of energy */}
          {motion && <div ref={ambient} className="absolute inset-0 z-[4]"><HeroAmbient density={mobile ? 0.55 : 0.9} /></div>}
        </div>

        {/* headline + buttons, centred */}
        <div ref={copy} className="absolute inset-0 z-[5] flex items-center justify-center px-[var(--gutter)] pt-[var(--header-h)]">
          <div className="text-center">
            <h1 id="hero-title" className="text-[clamp(2.8rem,1.2rem+5.4vw,6.8rem)] font-light leading-[1.04] tracking-[-0.035em] [text-shadow:0_6px_40px_rgba(1,40,70,.35)]">
              <span className="block overflow-hidden pb-[0.06em]"><span className={`block transition-[transform,opacity] duration-[1300ms] ease-[cubic-bezier(.19,1,.22,1)] ${ready ? 'translate-y-0 opacity-100' : 'translate-y-[60%] opacity-0'}`} style={{ transitionDelay: '350ms' }}>Reshaping energy</span></span>
              <span className="block overflow-hidden pb-[0.06em]"><span className={`block transition-[transform,opacity] duration-[1300ms] ease-[cubic-bezier(.19,1,.22,1)] ${ready ? 'translate-y-0 opacity-100' : 'translate-y-[60%] opacity-0'}`} style={{ transitionDelay: '480ms' }}>for the <span className="hero-shimmer [text-shadow:none]">future.</span></span></span>
            </h1>
            <div className={`mt-[clamp(22px,3.6vh,40px)] flex flex-wrap items-center justify-center gap-3 transition-[transform,opacity] duration-[1200ms] ease-[cubic-bezier(.19,1,.22,1)] ${ready ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'}`} style={{ transitionDelay: '700ms' }}>
              <a href="#contact" onClick={go('#contact')} className="group inline-flex h-[48px] items-center gap-2.5 rounded-full bg-white px-6 text-[0.92rem] font-medium text-ink transition-colors duration-300 hover:bg-sun hover:text-white focus-visible:bg-sun focus-visible:text-white">
                Get a site assessment
                <svg aria-hidden="true" viewBox="0 0 16 16" className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5"><path d="M2 8h11M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>
              </a>
              <a href="#solutions" onClick={go('#solutions')} className="inline-flex h-[48px] items-center rounded-full border border-white/80 px-6 text-[0.92rem] font-medium text-white backdrop-blur-[2px] transition-colors duration-300 hover:bg-white hover:text-ink focus-visible:bg-white focus-visible:text-ink">
                Explore our solutions
              </a>
            </div>
          </div>
        </div>

        {/* live rail: names the scene and fills in real time; click a segment to jump */}
        {motion && (
          // (outer element is scrubbed by GSAP; the inner one carries the CSS entrance so the two never fight)
          <div ref={rail} className="absolute inset-x-0 bottom-[clamp(20px,4vh,40px)] z-[6]">
            <div className={`wrap flex items-end justify-between gap-8 transition-[opacity,transform] duration-1000 ease-[cubic-bezier(.19,1,.22,1)] ${ready ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0'}`} style={{ transitionDelay: '1100ms' }}>
              <div className="w-full max-w-[420px] max-md:max-w-none">
                <p className="mb-3 flex items-center gap-2.5 text-[0.8rem] font-medium text-white/85" aria-live="polite">
                  <span aria-hidden="true" className="relative grid h-2 w-2 place-items-center"><span className="absolute h-2 w-2 animate-ping rounded-full bg-sun/70" /><span className="h-1.5 w-1.5 rounded-full bg-sun" /></span>
                  <span key={active} className="animate-[fadeUp_.7s_cubic-bezier(.19,1,.22,1)_both]">{SLIDES[active].label}</span>
                  <span className="text-white/50">· Illustration</span>
                </p>
                <div className="flex gap-2">
                  {SLIDES.map((s, i) => (
                    <button key={s.id} type="button" onClick={() => pick(i)} aria-label={`Show scene: ${s.label}`} aria-current={active === i ? 'true' : undefined} className="group relative flex-1 py-2">
                      <span className="relative block h-[2px] overflow-hidden rounded-full bg-white/25 transition-colors group-hover:bg-white/45">
                        {i < active && <span className="absolute inset-0 bg-white/80" />}
                        {i === active && <span key={`${active}-${cycle}`} className="absolute inset-0 origin-left bg-sun" style={{ animation: `heroFill ${HOLD}ms linear both` }} />}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
              <span aria-hidden="true" className="hidden shrink-0 items-center gap-3 text-[0.8rem] font-medium text-white/75 md:flex">
                <span className="relative h-px w-10 overflow-hidden bg-white/25"><span className="absolute inset-y-0 left-0 w-1/2 animate-[heroSweep_2.2s_cubic-bezier(.65,0,.35,1)_infinite] bg-white" /></span>
                Scroll to explore
              </span>
            </div>
          </div>
        )}

        {/* the statement under the stack (placed by the layout pass) */}
        {motion && (
          <div ref={statement} className="absolute inset-x-0 z-[3] px-[var(--gutter)]">
            <div className="mx-auto max-w-[760px]">{statementInner}</div>
          </div>
        )}

        {/* opening cover: a clean white sheet that lifts away */}
        {motion && (
          <div aria-hidden="true" className={`pointer-events-none absolute inset-0 z-[8] bg-white transition-opacity duration-[900ms] ease-out ${ready ? 'opacity-0' : 'opacity-100'}`} />
        )}
      </div>

      {/* room for the part of the statement that sits below the fold when the pin releases */}
      {motion && <div ref={tailSpace} aria-hidden="true" />}

      {/* reduced motion: the statement as plain text */}
      {!motion && (
        <div className="px-[var(--gutter)] py-[clamp(56px,10vh,110px)]">
          <div className="mx-auto max-w-[760px]">{statementInner}</div>
        </div>
      )}
    </section>
  );
}
