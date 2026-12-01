import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { RevealHeading } from '../../components/ui';
import { InkText } from '../../components/motion/InkText';
import { useCountUp, useInView, useMediaQuery, useReducedMotion } from '../../hooks';
import { stats, type Stat } from '../../data/content';
import { assets, type AssetKey } from '../../data/assets';

/*
 * 02 · CORPORATE SCALE: a figures mosaic (bento) with interlocking diagonal seams.
 * Three rows of two tiles: a straight split, then a "\" seam, then a "/" seam. Tiles are brand-solid
 * (orange, blue, light) or real project photography. On entry each tile wipes in from its seam side and
 * its figure counts up; photos drift gently with scroll and zoom slightly on hover.
 * Below lg: a plain two-column grid of the same tiles, no diagonals.
 */
type Tone = 'photo' | 'orange' | 'blue' | 'light';
type Tile = { stat: Stat; tone: Tone; image?: AssetKey; wide?: boolean; focus?: string };

const SEAM = 84;   // horizontal run of a diagonal seam (px)
const GAP = 12;    // gap between the two tiles of a row (px)

/* tiles by row (figures from the V6 profile) */
const ROWS: { split: number; seam: 'straight' | 'back' | 'fwd'; h: string; tiles: [Tile, Tile] }[] = [
  { split: 62, seam: 'straight', h: 'h-[clamp(200px,23vh,240px)]', tiles: [{ stat: stats[0], tone: 'photo', image: 'heroAerial', wide: true }, { stat: stats[3], tone: 'orange' }] },
  { split: 56, seam: 'back', h: 'h-[clamp(190px,22vh,228px)]', tiles: [{ stat: stats[1], tone: 'blue', wide: true }, { stat: stats[2], tone: 'photo', image: 'operations' }] },
  { split: 44, seam: 'fwd', h: 'h-[clamp(190px,22vh,228px)]', tiles: [{ stat: stats[4], tone: 'photo', image: 'teamInstaller', focus: '30% 4%' }, { stat: stats[5], tone: 'light', wide: true }] },
];

/* clip shapes for the left (A) and right (B) tile of a row, in a full-width box */
function shapes(split: number, seam: 'straight' | 'back' | 'fwd') {
  const top = `${split}%`;
  const bot = seam === 'straight' ? top : seam === 'back' ? `calc(${split}% - ${SEAM}px)` : `calc(${split}% + ${SEAM}px)`;
  return {
    a: `polygon(0 0, ${top} 0, ${bot} 100%, 0 100%)`,
    b: `polygon(calc(${top} + ${GAP}px) 0, 100% 0, 100% 100%, calc(${bot} + ${GAP}px) 100%)`,
    // safe content boxes that stay clear of the seam
    aBox: { left: 0, right: `calc(${100 - split}% + ${seam === 'back' ? SEAM : 0}px + 28px)` },
    bBox: { left: `calc(${split}% + ${seam === 'fwd' ? SEAM : 0}px + ${GAP + 28}px)`, right: 0 },
  };
}

const toneClass: Record<Tone, string> = {
  photo: 'bg-navy text-white',
  orange: 'bg-sun text-navy',
  blue: 'bg-blue text-white',
  light: 'bg-paper text-ink',
};

function Figure({ t, run, reduced, delay, align = 'left' }: { t: Tile; run: boolean; reduced: boolean; delay: number; align?: 'left' | 'right' }) {
  const n = useCountUp(t.stat.value, run, 1500 + delay, reduced);
  const suffix = t.tone === 'photo' || t.tone === 'blue' ? 'text-sun' : t.tone === 'orange' ? 'text-navy/70' : 'text-[var(--sun-text)]';
  const muted = t.tone === 'orange' ? 'text-navy/75' : t.tone === 'light' ? 'text-ink-soft' : 'text-white/75';
  return (
    <div className={`flex h-full flex-col justify-between p-6 md:p-7 ${align === 'right' ? 'items-end text-right' : ''}`}>
      <p className={`label text-[0.62rem] ${muted}`}>{t.stat.label}</p>
      <div>
        <p className="num font-bold leading-[0.9] tracking-[-0.035em]" style={{ fontSize: t.wide ? 'var(--t-stat)' : 'clamp(2.2rem, 1.4rem + 1.8vw, 3.4rem)' }} aria-label={`${t.stat.value}${t.stat.suffix} ${t.stat.label}`}>
          <span aria-hidden="true">{n}<span className={`ml-1 text-[0.42em] font-semibold tracking-[-0.01em] ${suffix}`}>{t.stat.suffix}</span></span>
        </p>
        {t.wide && <p className={`mt-3 max-w-[34ch] text-[0.92rem] leading-snug ${muted}`}>{t.stat.context}</p>}
      </div>
    </div>
  );
}

function Media({ t }: { t: Tile }) {
  if (t.tone !== 'photo' || !t.image) return null;
  const a = assets[t.image];
  return (
    <>
      <img data-photo src={a.src} alt={a.alt} loading="lazy" style={{ objectPosition: t.focus }} className="absolute inset-0 h-[118%] w-full -translate-y-[8%] object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-[1.05]" />
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(2,98,166,.62)_0%,rgba(2,98,166,.18)_42%,rgba(2,98,166,.85)_100%)]" />
    </>
  );
}

export function CorporateScale() {
  const reduced = useReducedMotion();
  const desktop = useMediaQuery('(min-width: 1024px)');
  const section = useRef<HTMLElement>(null);
  const mosaic = useRef<HTMLDivElement>(null);
  const grid = useRef<HTMLDivElement>(null);
  const [mosaicRef, inView] = useInView<HTMLDivElement>('-15% 0px');
  const [run, setRun] = useState(reduced);
  useEffect(() => { if (inView) setRun(true); }, [inView]);

  /* entrance: each tile wipes in from its seam side; photos settle from a slight zoom */
  useEffect(() => {
    const el = mosaic.current;
    if (!el || reduced || !inView) return;
    const tiles = el.querySelectorAll<HTMLElement>('[data-tile]');
    const ctx = gsap.context(() => {
      tiles.forEach((tile, k) => {
        const fromRight = tile.dataset.side === 'b';
        gsap.fromTo(tile.querySelector('[data-reveal]'), { clipPath: fromRight ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0%)', duration: 1.1, ease: 'expo.inOut', delay: k * 0.09 });
        const ph = tile.querySelector('[data-photo]');
        if (ph) gsap.fromTo(ph, { scale: 1.18 }, { scale: 1, duration: 1.6, ease: 'power3.out', delay: k * 0.09 });
      });
    }, el);
    return () => ctx.revert();
  }, [inView, reduced, desktop]);

  /* depth: photos drift inside their tiles; the structural grid drifts behind */
  useEffect(() => {
    if (reduced || !section.current) return;
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('[data-photo]', mosaic.current!).forEach((ph, k) => {
        gsap.fromTo(ph, { yPercent: -4 - k * 1.5 }, { yPercent: 4 + k * 1.5, ease: 'none', scrollTrigger: { trigger: ph.closest('[data-tile]'), start: 'top bottom', end: 'bottom top', scrub: true } });
      });
      if (grid.current) gsap.fromTo(grid.current, { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: section.current, start: 'top bottom', end: 'bottom top', scrub: true } });
    }, section.current);
    return () => ctx.revert();
  }, [reduced, desktop]);

  let delay = 0;
  return (
    <section ref={section} aria-labelledby="scale-title" className="brand-backdrop relative isolate overflow-hidden py-[clamp(88px,11vw,170px)] text-white">
      {/* architectural depth: a receding structural grid, drifting with scroll */}
      <div aria-hidden="true" className="absolute inset-0 -z-10 [perspective:900px]">
        <div ref={grid} className="absolute inset-x-[-20%] bottom-[-30%] h-[110%] origin-bottom [transform:rotateX(64deg)] bg-[linear-gradient(rgba(153,192,249,.11)_1px,transparent_1px),linear-gradient(90deg,rgba(153,192,249,.11)_1px,transparent_1px)] bg-[size:80px_80px] [mask-image:linear-gradient(to_top,black_10%,transparent_85%)]" />
        <div className="absolute -left-40 top-1/3 h-[620px] w-[620px] rounded-full bg-blue/20 blur-[130px]" />
      </div>

      <div className="wrap grid gap-12 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.35fr)] lg:items-center lg:gap-16">
        {/* left: the statement */}
        <div>
          <RevealHeading id="scale-title" className="h2 uppercase" lines={['Engineered for scale.', <span className="text-sun">Built for what’s next.</span>]} />
          <InkText className="lead mt-6 max-w-[40ch] text-white" text="10+ years of solar engineering, delivery and operations across commercial, industrial, utility and public-sector projects." />
          <p className="mt-10 border-t border-white/15 pt-5 text-xs text-white/50">Figures from the Arcedo Group company profile (V6). Countries refers to projects and clients.</p>
        </div>

        {/* right: the mosaic */}
        <div ref={mosaicRef}>
        <div ref={mosaic} role="list" aria-label="Arcedo Group in figures">
          {desktop ? (
            <div className="grid gap-3">
              {ROWS.map((row, r) => {
                const sh = shapes(row.split, row.seam);
                return (
                  <div key={r} className={`relative ${row.h}`}>
                    {row.tiles.map((t, side) => {
                      const d = (delay += 90);
                      return (
                        <div key={t.stat.label} role="listitem" data-tile data-side={side ? 'b' : 'a'} className="group absolute inset-0" style={{ clipPath: side ? sh.b : sh.a }}>
                          <div data-reveal className={`absolute inset-0 overflow-hidden rounded-[22px] ${toneClass[t.tone]}`}>
                            <Media t={t} />
                            <div className="absolute inset-y-0" style={side ? sh.bBox : sh.aBox}>
                              <Figure t={t} run={run} reduced={reduced} delay={d} align={side ? 'right' : 'left'} />
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              {ROWS.flatMap((row) => row.tiles).map((t, k) => (
                <div key={t.stat.label} role="listitem" data-tile data-side={k % 2 ? 'b' : 'a'} className={`group relative h-[180px] ${k === 0 || k === 5 ? 'col-span-2' : ''}`}>
                  <div data-reveal className={`absolute inset-0 overflow-hidden rounded-[18px] ${toneClass[t.tone]}`}>
                    <Media t={t} />
                    <div className="relative h-full"><Figure t={{ ...t, wide: k === 0 || k === 5 ? t.wide : false }} run={run} reduced={reduced} delay={k * 90} /></div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        </div>
      </div>
    </section>
  );
}
