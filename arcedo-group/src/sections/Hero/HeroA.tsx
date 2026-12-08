import { useEffect, useRef, useState } from 'react';
import { Button } from '../../components/ui';
import { useCountUp, useInView, useIsMobile, useReducedMotion } from '../../hooks';
import { navigate } from '../../router';

/*
 * HERO: the drone showreel (client meeting: "drone video showreel hero with logo and key facts popping in")
 * Arcedo's own drone footage fills the hero, muted and looping (1920 px on desktop, 1280 px on phones; poster frame
 * first, so the page shows at once). Natural colour, with dark gradients only behind the words. The clip's caption is
 * the headline, centred and split at the centre line; the copy and buttons fade in, then the group's figures count up. No scroll pinning. Reduced motion: the poster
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
    <div className="hf group relative min-w-0 pt-[clamp(14px,2vh,20px)]" aria-label={said} role="group">
      <p aria-hidden="true" className="num flex items-baseline whitespace-nowrap font-bold leading-none tracking-[-0.03em] text-blue-deep">
        <span className="text-[clamp(2rem,1.3rem+1.5vw,3rem)]">{n}</span>
        {s.plus && <span className="text-[clamp(1.4rem,1rem+0.9vw,2rem)] text-sun">+</span>}
        {s.unit && <span className="ml-1.5 text-[clamp(0.95rem,0.8rem+0.4vw,1.2rem)] font-semibold tracking-normal text-blue">{s.unit}</span>}
      </p>
      <p aria-hidden="true" className="mt-2.5 text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-blue-deep">{s.label}</p>
      {s.note && <p aria-hidden="true" className="mt-1 text-[0.8rem] leading-snug text-blue-deep/60">{s.note}</p>}
    </div>
  );
}

/* captions for the clips of the hero film, shown only inside their exact time ranges (seconds of the video) */
/* `cut`: how many words rise in first (each line comes in as two halves, one after the other)
   `line`: the supporting line under the headline for that clip (worded from the site's own copy) */
const CAPTIONS: { from: number; to: number; text: string; cut: number; line: string }[] = [
  { from: 0.3, to: 3.1, text: 'Turning rooftops into power plants', cut: 2, line: 'Solar EPC, engineering consultancy and O&M from Arcedo Systems, for homes, communities and industry.' },
  { from: 3.8, to: 6.2, text: 'Powering campuses with clean energy', cut: 2, line: '500+ MW of solar, storage and EV charging for corporations, manufacturers and utilities.' },
  { from: 7.0, to: 9.1, text: 'Engineered and built in-house', cut: 2, line: 'Six clean energy companies, one group: we design, build, finance and run every system.' },
  { from: 9.8, to: 12.0, text: 'Making every parking deck generate', cut: 2, line: 'Solar carports with DC fast EV charging and networks from Vigor EV.' },
  { from: 12.8, to: 15.5, text: 'Clean power, even on water', cut: 2, line: 'Floating solar, battery storage and microgrids that help organizations reach net zero.' },
];

const captionAt = (t: number) => CAPTIONS.findIndex((c) => t >= c.from && t < c.to);
/* the supporting line: that of the latest clip to have started (the first one before the film reaches it) */
const lineAt = (t: number) => Math.max(0, CAPTIONS.reduce((n, c, i) => (t >= c.from ? i : n), -1));
const halves = (text: string, cut: number): [string, string] => {
  const w = text.split(' ');
  return [w.slice(0, cut).join(' '), w.slice(cut).join(' ')];
};

/* follows the video's own clock (currentTime), frame by frame while it plays and on every seek, pause, loop or
   reload, so the captions stay in step when the film buffers, is paused, replayed or scrubbed */
function useVideoCaption(ref: React.RefObject<HTMLVideoElement>, key: unknown) {
  const [index, setIndex] = useState(-1);
  const [line, setLine] = useState(0);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    type RVFC = HTMLVideoElement & { requestVideoFrameCallback?: (cb: () => void) => number; cancelVideoFrameCallback?: (h: number) => void };
    const vf = v as RVFC;
    let raf = 0, frame = 0, alive = true;
    const sync = () => { setIndex(captionAt(v.currentTime)); setLine(lineAt(v.currentTime)); };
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
  }, [ref, key]);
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

  const section = useRef<HTMLElement>(null);
  const copy = useRef<HTMLDivElement>(null);
  const figures = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  usePanelShape(panel);
  const [ready, setReady] = useState(false);
  const [caption, line] = useVideoCaption(video, mobile);
  /* the caption that was last on screen leaves upwards while the next one rises in */
  const [lastCaption, setLastCaption] = useState(-1);
  useEffect(() => { if (caption >= 0) setLastCaption(caption); }, [caption]);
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
  }, [inView, reduced]);

  return (
    <section id="top" ref={section} aria-labelledby="hero-title" className={`hero relative isolate grid h-[100svh] min-h-[660px] grid-rows-[1fr_auto] bg-white text-white max-[899px]:h-auto max-[899px]:min-h-0 ${ready ? 'is-in' : ''}`}>
      {/* STAGE: the drone showreel, and the clip's caption as the one headline (CleanMax-calm: nothing else on the film) */}
      <div ref={viewRef} className="relative isolate overflow-hidden bg-blue-deep max-[899px]:min-h-[64svh]">
        <video ref={video} key={mobile ? 'm' : 'd'} className="absolute inset-0 -z-10 h-full w-full object-cover" poster="/media/video/hero-drone-poster.webp?v=2"
          muted loop playsInline autoPlay={!reduced} preload="auto" aria-hidden="true" tabIndex={-1} disablePictureInPicture>
          <source src={mobile ? '/media/video/hero-drone-1280.mp4?v=2' : '/media/video/hero-drone-1920.mp4?v=2'} type="video/mp4" />
        </video>
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-[5] bg-black/30" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 -z-[5] h-40 bg-[linear-gradient(180deg,rgba(0,0,0,.4),rgba(0,0,0,0))]" />

        <div ref={copy} className="wrap flex h-full flex-col items-center justify-center pb-[clamp(96px,14vh,140px)] pt-[calc(var(--header-h)+8px)] text-center max-[899px]:min-h-[64svh] max-[899px]:pb-14">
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
          {/* the supporting line for the clip on screen; it stays until the next clip's line replaces it */}
          <p className="hl mt-[clamp(14px,2.2vh,22px)] grid w-full max-w-[52ch] text-[clamp(0.92rem,0.86rem+0.22vw,1.08rem)] leading-[1.55] text-white/85 [text-shadow:0_1px_12px_rgba(0,0,0,.5)]">
            <span className="sr-only">Arcedo Group brings six clean energy companies together. We design, build, finance and run the solar, storage and EV charging systems that help organizations cut carbon emissions and reach net zero.</span>
            {CAPTIONS.map((c, i) => (
              <span key={c.line} aria-hidden="true" data-on={i === line || undefined} className="hl-item col-start-1 row-start-1 self-start">{c.line}</span>
            ))}
          </p>
        </div>

        {/* scene marker: which of the five clips is playing */}
        <div aria-hidden="true" className="wrap rv absolute inset-x-0 bottom-[clamp(22px,3.4vh,34px)] flex items-center justify-end gap-3 text-[0.72rem] font-semibold tracking-[0.14em] text-white/80 max-[899px]:justify-center max-[899px]:bottom-14" style={{ '--d': '900ms' } as React.CSSProperties}>
          <span className="num tabular-nums">0{line + 1}</span>
          <span className="flex gap-1.5">{CAPTIONS.map((c, i) => <span key={c.text} className={`h-[3px] rounded-full transition-all duration-500 ${i === line ? 'w-8 bg-sun' : 'w-3 bg-white/40'}`} />)}</span>
          <span className="num tabular-nums text-white/50">05</span>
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

          <div ref={figures} className="rv grid grid-cols-2 items-start gap-x-[clamp(20px,2.4vw,40px)] gap-y-7 py-[clamp(24px,3.8vh,40px)] sm:grid-cols-4" style={{ '--d': '700ms' } as React.CSSProperties}>
            {FIGURES.map((s, i) => <Figure key={s.label} s={s} i={i} run={counting} reduced={reduced} />)}
          </div>
        </div>
      </div>
    </section>
  );
}
