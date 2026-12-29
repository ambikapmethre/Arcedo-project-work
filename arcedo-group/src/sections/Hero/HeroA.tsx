import { useEffect, useRef, useState } from 'react';
import { Button } from '../../components/ui';
import { useCountUp, useInView, useIsMobile, useReducedMotion } from '../../hooks';
import { navigate } from '../../router';

/*
 * HERO: the drone showreel (client meeting: "drone video showreel hero with logo and key facts popping in")
 * Arcedo's own drone footage fills the hero, muted and looping (1920 px on desktop, 1280 px on phones; poster frame
 * first, so the page shows at once). Natural colour, with dark gradients only behind the words. The clip's caption is
 * the headline, centred and split at the centre line; the group's four figures sit under it for the whole film and count up once; the copy and buttons fade in. No scroll pinning. Reduced motion: the poster
 * frame only.
 */
/* four figures (the full set is on Know Us): number, unit, a caps label, and an optional note */
type Fig = { value: number; plus: boolean; unit?: string; label: string; note?: string };
const FIGURES: Fig[] = [
  { value: 10, plus: true, label: 'Years of experience', note: 'Since 2016' },
  { value: 500, plus: true, unit: 'MW', label: 'Installed capacity', note: 'Solar, storage and EV charging' },
  { value: 300, plus: true, label: 'Employees' },
  { value: 5, plus: false, label: 'Countries', note: 'India · UAE · Oman · Saudi Arabia · USA' },
];

/* each figure counts up once it is on screen, one after another; hover draws its orange rule */
function Figure({ s, run, reduced, i }: { s: Fig; run: boolean; reduced: boolean; i: number }) {
  const [go, setGo] = useState(reduced);
  useEffect(() => {
    if (!run || go) return;
    const t = window.setTimeout(() => setGo(true), i * 140);
    return () => window.clearTimeout(t);
  }, [run, go, i]);
  const n = useCountUp(s.value, go, 2000, reduced);
  const said = `${s.value}${s.plus ? '+' : ''}${s.unit ? ' ' + s.unit : ''} ${s.label}${s.note ? ', ' + s.note : ''}`;
  return (
    <div className="hf hf--film group relative min-w-0 px-2 pt-[clamp(14px,2vh,20px)] text-center [text-shadow:0_1px_14px_rgba(0,0,0,.45)]" aria-label={said} role="group">
      <p aria-hidden="true" className="num flex items-baseline justify-center whitespace-nowrap font-bold leading-none tracking-[-0.03em] text-white">
        <span className="text-[clamp(1.9rem,1.2rem+1.7vw,3.1rem)]">{n}</span>
        {s.plus && <span className="text-[clamp(1.3rem,1rem+0.9vw,2rem)] text-sun">+</span>}
        {s.unit && <span className="ml-1.5 text-[clamp(0.95rem,0.8rem+0.4vw,1.2rem)] font-semibold tracking-normal text-white">{s.unit}</span>}
      </p>
      <p aria-hidden="true" className="mt-2.5 text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-white">{s.label}</p>
      {s.note && <p aria-hidden="true" className="mx-auto mt-1 text-[0.78rem] leading-snug text-white/75 [text-wrap:balance]">{s.note}</p>}
    </div>
  );
}

/* captions for the clips of the hero film, shown only inside their exact time ranges (seconds of the video) */
/* `cut`: how many words rise in first (each line comes in as two halves, one after the other)
   `line`: the supporting line under the headline for that clip (worded from the site's own copy) */
type Caption = { from: number; to: number; text: string; cut: number; line: string };
const LINES = {
  rooftops: { text: 'Turning rooftops into power plants', cut: 2, line: 'Solar EPC, engineering consultancy and O&M from Arcedo Systems, for homes, communities and industry.' },
  campuses: { text: 'Powering campuses with clean energy', cut: 2, line: '500+ MW of solar, storage and EV charging for corporations, manufacturers and utilities.' },
  inhouse: { text: 'Engineered and built in-house', cut: 2, line: 'Seven clean energy companies, one group: we design, build, finance and run every system.' },
  parking: { text: 'Making every parking deck generate', cut: 2, line: 'Solar carports with DC fast EV charging and networks from Vigor EV.' },
  water: { text: 'Clean power, even on water', cut: 2, line: 'Floating solar, battery storage and microgrids that help organizations reach net zero.' },
};
const at = (from: number, to: number, l: keyof typeof LINES): Caption => ({ from, to, ...LINES[l] });

/* the two hero films (20 s each, Arcedo's own footage), each with captions timed to its own scenes.
   Video 1 plays first; the Video 1 / Video 2 buttons on the film switch between them (?hero=2 opens on Video 2). */
type Film = { desktop: string; mobile: string; poster: string; captions: Caption[] };
const FILMS: Record<1 | 2, Film> = {
  /* statue and temple roofs · long campus roof · car-park deck (frame, then panels) · walkway, batteries, EMS · collage with floating solar */
  1: { desktop: '/media/video/hero-v1-1920.mp4', mobile: '/media/video/hero-v1-1280.mp4', poster: '/media/video/hero-v1-poster.webp',
    captions: [at(0.4, 4.9, 'rooftops'), at(5.4, 8.3, 'campuses'), at(8.8, 11.9, 'parking'), at(12.3, 15.9, 'inhouse'), at(16.4, 18.9, 'water')] },
  /* statue, temple roofs and crew on the roof · campus roof · car-park deck filling with panels · car-park building and canopy · collage with floating walkway */
  2: { desktop: '/media/video/hero-v2-1920.mp4', mobile: '/media/video/hero-v2-1280.mp4', poster: '/media/video/hero-v2-poster.webp',
    captions: [at(0.4, 5.9, 'rooftops'), at(6.3, 8.9, 'campuses'), at(9.3, 11.9, 'inhouse'), at(12.2, 15.4, 'parking'), at(16.7, 18.4, 'water')] },
};
const filmVariant = (): 1 | 2 => (typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('hero') === '2' ? 2 : 1);

const captionAt = (cs: Caption[], t: number) => cs.findIndex((c) => t >= c.from && t < c.to);
/* the supporting line: that of the latest clip to have started (the first one before the film reaches it) */
const lineAt = (cs: Caption[], t: number) => Math.max(0, cs.reduce((n, c, i) => (t >= c.from ? i : n), -1));
const halves = (text: string, cut: number): [string, string] => {
  const w = text.split(' ');
  return [w.slice(0, cut).join(' '), w.slice(cut).join(' ')];
};

/* follows the video's own clock (currentTime), frame by frame while it plays and on every seek, pause, loop or
   reload, so the captions stay in step when the film buffers, is paused, replayed or scrubbed */
function useVideoCaption(ref: React.RefObject<HTMLVideoElement>, key: unknown, cs: Caption[]) {
  const [index, setIndex] = useState(-1);
  const [line, setLine] = useState(0);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    type RVFC = HTMLVideoElement & { requestVideoFrameCallback?: (cb: () => void) => number; cancelVideoFrameCallback?: (h: number) => void };
    const vf = v as RVFC;
    let raf = 0, frame = 0, alive = true;
    const sync = () => { setIndex(captionAt(cs, v.currentTime)); setLine(lineAt(cs, v.currentTime)); };
    const loop = () => {
      if (!alive) return;
      sync();
      if (vf.requestVideoFrameCallback) frame = vf.requestVideoFrameCallback(loop);
      else raf = requestAnimationFrame(loop);
    };
    const start = () => { stop(); alive = true; loop(); };
    const stop = () => {
      alive = false;
      if (frame && vf.cancelVideoFrameCallback) vf.cancelVideoFrameCallback(frame);
      cancelAnimationFrame(raf);
      frame = raf = 0;
    };
    const events = ['seeked', 'seeking', 'timeupdate', 'loadeddata', 'emptied', 'ended', 'pause'];
    events.forEach((e) => v.addEventListener(e, sync));
    v.addEventListener('playing', start);
    v.addEventListener('pause', stop);
    v.addEventListener('waiting', sync);
    sync();
    if (!v.paused) start();
    return () => {
      stop();
      events.forEach((e) => v.removeEventListener(e, sync));
      v.removeEventListener('playing', start);
      v.removeEventListener('pause', stop);
      v.removeEventListener('waiting', sync);
    };
  }, [ref, key, cs]);
  return [index, line] as const;
}

/* the brand panel's shape: straight top and left edges, a right edge slanting in towards the bottom, and a large
   smooth round where the slant meets the bottom. Drawn as a clip-path for the panel's real size (redrawn on resize),
   so the curve never stretches. */
function panelPath(w: number, h: number) {
  const s = Math.min(h * 0.24, w * 0.16);           // how far the slant comes in over the panel's height
  const r = Math.min(64, h * 0.32, (w - s) * 0.4);  // the size of the rounded corner
  const bx = w - s;                                  // where the slant would meet the bottom
  const len = Math.hypot(s, h);
  const t1x = bx + (s / len) * r, t1y = h - (h / len) * r; // the point on the slant where the round begins
  const f = (n: number) => n.toFixed(1);
  return `path('M0 0 H${f(w)} L${f(t1x)} ${f(t1y)} C${f(bx + (s / len) * r * 0.25)} ${f(h - (h / len) * r * 0.25)} ${f(bx - r * 0.3)} ${f(h)} ${f(bx - r)} ${f(h)} H0 Z')`;
}
function usePanelShape(ref: React.RefObject<HTMLElement>) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const draw = () => { el.style.clipPath = panelPath(el.offsetWidth, el.offsetHeight); };
    draw();
    const ro = new ResizeObserver(draw);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
}

export function HeroA() {
  const reduced = useReducedMotion();
  const mobile = useIsMobile();
  const [variant, setVariant] = useState(filmVariant);
  const film = FILMS[variant];
  const CAPTIONS = film.captions;

  const section = useRef<HTMLElement>(null);
  const copy = useRef<HTMLDivElement>(null);
  const figures = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  usePanelShape(panel);
  const [ready, setReady] = useState(false);
  const [caption, line] = useVideoCaption(video, `${variant}${mobile}`, CAPTIONS);
  /* the caption that was last on screen leaves upwards while the next one rises in */
  const [lastCaption, setLastCaption] = useState(-1);
  useEffect(() => { if (caption >= 0) setLastCaption(caption); }, [caption]);
  /* switching film: the new one starts from its first caption */
  useEffect(() => { setLastCaption(-1); }, [variant]);
  /* the figures count up when they are actually visible: after their fade-in, and only once they are on screen (phones) */
  const [counting, setCounting] = useState(reduced);
  useEffect(() => {
    const el = figures.current;
    if (!ready || counting || !el) return;
    let t = 0;
    const t0 = performance.now();
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      // wait for the figures' fade-in (≈1.9 s after load); later than that, start almost at once
      t = window.setTimeout(() => setCounting(true), Math.max(200, 1200 - (performance.now() - t0)));
    }, { threshold: 0.3 });
    io.observe(el);
    return () => { io.disconnect(); window.clearTimeout(t); };
  }, [ready, counting]);
  const [viewRef, inView] = useInView<HTMLDivElement>('0px');

  /* load: copy lines in */
  useEffect(() => {
    const raf = requestAnimationFrame(() => setReady(true));
    return () => cancelAnimationFrame(raf);
  }, []);

  /* the drone film plays only while the hero is on screen (and never for reduced motion) */
  useEffect(() => {
    const v = video.current;
    if (!v) return;
    if (reduced || !inView) { v.pause(); return; }
    v.play().catch(() => { /* autoplay refused: the poster frame stays */ });
  }, [inView, reduced, variant, mobile]);

  return (
    <section id="top" ref={section} aria-labelledby="hero-title" className={`hero relative isolate grid h-[100svh] min-h-[660px] grid-rows-[1fr_auto] bg-white text-white max-[899px]:h-auto max-[899px]:min-h-0 ${ready ? 'is-in' : ''}`}>
      {/* STAGE: the drone showreel, and the clip's caption as the one headline (calm: nothing else on the film) */}
      <div ref={viewRef} className="relative isolate overflow-hidden bg-blue-deep max-[899px]:min-h-[64svh]">
        <video ref={video} key={`${variant}${mobile ? 'm' : 'd'}`} className="absolute inset-0 -z-10 h-full w-full object-cover" poster={film.poster}
          muted loop playsInline autoPlay={!reduced} preload="auto" aria-hidden="true" tabIndex={-1} disablePictureInPicture>
          <source src={mobile ? film.mobile : film.desktop} type="video/mp4" />
        </video>
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-[5] bg-black/30" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 -z-[5] h-40 bg-[linear-gradient(180deg,rgba(0,0,0,.4),rgba(0,0,0,0))]" />

        <div ref={copy} className="wrap flex h-full flex-col items-center justify-center pb-[clamp(96px,14vh,140px)] pt-[calc(var(--header-h)+8px)] text-center max-[899px]:min-h-[64svh] max-[899px]:pb-[96px]">
          {/* the clip on screen: one caption at a time, driven by the film's currentTime */}
          <p aria-hidden="true" className="hc grid w-full text-[clamp(1.75rem,0.9rem+3.1vw,3.9rem)] font-medium leading-[1.12] tracking-[-0.025em] [text-shadow:0_2px_24px_rgba(0,0,0,.4)] max-[480px]:text-[clamp(1.5rem,7.6vw,1.95rem)]">
            {CAPTIONS.map((c, i) => {
              const [a, b] = halves(c.text, c.cut);
              return (
                <span key={c.text} data-on={i === caption || undefined} data-out={i === lastCaption && i !== caption ? true : undefined}
                  className="hc-item col-start-1 row-start-1 flex justify-center gap-x-[0.28em] max-[899px]:flex-col max-[899px]:items-center">
                  <span className="hc-half"><span className="hc-in" style={{ '--k': 0 } as React.CSSProperties}>{a}</span></span>
                  <span className="hc-half"><span className="hc-in" style={{ '--k': 1 } as React.CSSProperties}>{b}</span></span>
                </span>
              );
            })}
          </p>
          {/* the group's four figures: the same over every clip of the film */}
          <div ref={figures} className="rv mt-[clamp(28px,5vh,56px)] grid w-full max-w-[1180px] grid-cols-2 items-start gap-x-[clamp(16px,2.6vw,44px)] gap-y-7 sm:grid-cols-4" style={{ '--d': '700ms' } as React.CSSProperties}>
            {FIGURES.map((s, i) => <Figure key={s.label} s={s} i={i} run={counting} reduced={reduced} />)}
          </div>
        </div>

        {/* the film switch (Video 1 / Video 2) and the scene marker: which of the five clips is playing */}
        <div className="wrap rv absolute inset-x-0 bottom-[clamp(22px,3.4vh,34px)] flex items-center justify-between gap-3 min-[900px]:justify-end min-[900px]:gap-6 max-[899px]:bottom-14" style={{ '--d': '900ms' } as React.CSSProperties}>
          <div role="group" aria-label="Hero video" className="flex shrink-0 gap-1 rounded-full border border-white/25 bg-black/25 p-1 backdrop-blur-sm">
            {([1, 2] as const).map((n) => (
              <button key={n} type="button" aria-pressed={variant === n} onClick={() => setVariant(n)}
                className={`min-h-[36px] whitespace-nowrap rounded-full px-[clamp(12px,1.2vw,16px)] py-1.5 text-[0.72rem] font-semibold tracking-[0.08em] transition-colors duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${variant === n ? 'bg-sun text-blue-deep' : 'text-white/85 hover:bg-white/15 hover:text-white'}`}>
                Video {n}
              </button>
            ))}
          </div>
          <div aria-hidden="true" className="flex items-center gap-3 text-[0.72rem] font-semibold tracking-[0.14em] text-white/80">
            <span className="num tabular-nums">0{line + 1}</span>
            <span className="flex gap-1.5">{CAPTIONS.map((c, i) => <span key={c.text} className={`h-[3px] rounded-full transition-all duration-500 ${i === line ? 'w-8 bg-sun' : 'w-3 bg-white/40'}`} />)}</span>
            <span className="num tabular-nums text-white/50">05</span>
          </div>
        </div>
      </div>

      {/* BASE: the group's statement in a brand panel that rises into the film, beside the figures on white */}
      <div className="relative bg-white">
        <div className="wrap grid items-stretch min-[900px]:grid-cols-[minmax(360px,440px)_1fr] min-[900px]:gap-[clamp(32px,4vw,72px)]">
          <div ref={panel} className="hero-panel rv relative z-[2] -mt-[clamp(64px,9vh,96px)] flex flex-col justify-center overflow-hidden bg-[linear-gradient(155deg,#0B79BF_0%,#0262A6_75%)] py-[clamp(26px,3.6vh,38px)] pr-[clamp(24px,2.6vw,40px)] max-[899px]:-mt-10" style={{ '--d': '400ms' } as React.CSSProperties}>
            {/* the panel-grid mark from the Arcedo logo */}
            <img src="/brand-mark.webp" alt="" aria-hidden="true" width={128} height={128} className="mb-[clamp(12px,1.8vh,18px)] h-9 w-9 self-start select-none" />
            <h1 id="hero-title" className="max-w-[16ch] text-[clamp(1.55rem,1.15rem+1vw,2.15rem)] font-semibold leading-[1.15] tracking-[-0.02em]">
              <span className="text-sun">Reshaping energy</span> for the future
            </h1>
            <div className="mt-[clamp(18px,2.6vh,26px)]">
              <Button href="/business-solutions/" onClick={(e) => { e.preventDefault(); navigate('/business-solutions/'); }}>Explore our solutions</Button>
            </div>
          </div>

          {/* the group in two sentences: a lead line, the detail under it, and a way on to the story */}
          <div className="rv grid items-center gap-x-[clamp(24px,3vw,56px)] gap-y-5 py-[clamp(26px,4vh,44px)] min-[1100px]:grid-cols-[1fr_auto]" style={{ '--d': '700ms' } as React.CSSProperties}>
            <div className="border-l-2 border-sun pl-[clamp(16px,1.6vw,26px)]">
              <p className="max-w-[34ch] text-[clamp(1.2rem,0.95rem+0.85vw,1.7rem)] font-semibold [text-wrap:balance] leading-[1.25] tracking-[-0.015em] text-blue-deep">
                Arcedo Group brings <span className="text-sun">seven clean energy companies</span> together.
              </p>
              <p className="mt-2.5 max-w-[62ch] text-[clamp(0.95rem,0.9rem+0.18vw,1.05rem)] leading-[1.6] text-ink-soft [text-wrap:pretty]">
                We design, build, finance and run the solar, storage and EV charging systems that help organizations cut carbon emissions and reach net zero.
              </p>
            </div>
            <a href="/know-us/" onClick={(e) => { e.preventDefault(); navigate('/know-us/'); }} className="group inline-flex items-center gap-3 justify-self-start whitespace-nowrap pl-[clamp(18px,1.6vw,28px)] text-[0.95rem] font-semibold text-blue-deep min-[1100px]:pl-0">
              <span className="link-u">About Arcedo</span>
              <span className="grid h-11 w-11 place-items-center rounded-full bg-sun text-white transition-transform duration-500 group-hover:translate-x-1">
                <svg viewBox="0 0 16 16" aria-hidden="true" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M3 8h10M9 4l4 4-4 4" /></svg>
              </span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
