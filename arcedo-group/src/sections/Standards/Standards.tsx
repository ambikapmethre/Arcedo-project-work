import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { RevealHeading } from '../../components/ui';
import { CurveCrest } from '../../components/motion/CurveCrest';
import { useMediaQuery, useReducedMotion } from '../../hooks';
import { certifications, empanelments, recognition } from '../../data/content';

/*
 * 09 · STANDARDS AND RECOGNITION: certifications, empanelments and recognition in one place.
 * References (Details): Jitter's category pills with a sliding active pill; Better Off Studio's masked
 * line transition between items (out: −100%, 0.5 s, power2.inOut, 35 ms stagger; in: from +100%, 1.2 s,
 * power3.out, 70 ms stagger, starting at 0.4 s) and its "01 — 03" counter; Studio375's ruled award rows
 * whose real image slides in when a row is hovered or focused (0.6 s, expo.inOut).
 * All three panels share one grid cell, so switching never shifts the layout.
 */
type Cat = 'cert' | 'emp' | 'rec';
const CATS: { id: Cat; label: string; count: number }[] = [
  { id: 'cert', label: 'Certifications', count: certifications.length },
  { id: 'emp', label: 'Empanelments', count: empanelments.length },
  { id: 'rec', label: 'Recognition', count: recognition.length },
];
const TROPHIES = ['trophy-solar-roofs', 'trophy-cii-performance', 'trophy-top-solar'];

/* ruled row: masked content, active marker */
function Row({ on, onSelect, children, cols }: { on: boolean; onSelect: () => void; children: ReactNode; cols: string }) {
  return (
    <li className="relative border-b border-white/12">
      <button type="button" aria-pressed={on} onMouseEnter={onSelect} onFocus={onSelect} onClick={onSelect}
        className={`group grid w-full items-center gap-4 py-[clamp(12px,1.6vw,18px)] pl-5 pr-2 text-left transition-colors duration-500 ${cols} ${on ? 'text-white' : 'text-white/55 hover:text-white/85'}`}>
        <span aria-hidden="true" className={`absolute left-0 top-1/2 h-[46%] w-[2px] -translate-y-1/2 origin-center bg-sun transition-transform duration-500 ${on ? 'scale-y-100' : 'scale-y-0'}`} />
        {children}
      </button>
    </li>
  );
}
const Mask = ({ children, className = '' }: { children: ReactNode; className?: string }) => (
  <span className={`block overflow-hidden ${className}`}><span data-line className="block">{children}</span></span>
);

/* image stage: the newest layer wipes up over the previous one */
function Stage({ layers, aspect }: { layers: { key: string; node: ReactNode }[]; aspect: string }) {
  const [stack, setStack] = useState(layers.slice(0, 1));
  const top = layers[0];
  useEffect(() => { setStack((s) => (s[s.length - 1]?.key === top.key ? s : [...s.slice(-1), top])); }, [top]);
  return (
    <div className={`relative w-full overflow-hidden rounded-[22px] bg-[#0262a6] ${aspect}`}>
      {stack.map((l, i) => (
        <div key={l.key} className={`absolute inset-0 ${i === stack.length - 1 && stack.length > 1 ? 'std-wipe' : ''}`}>{l.node}</div>
      ))}
    </div>
  );
}

export function Standards() {
  const reduced = useReducedMotion();
  const desktop = useMediaQuery('(min-width: 1024px)');
  const [cat, setCat] = useState<Cat>('cert');
  const [sel, setSel] = useState({ cert: 0, emp: 0, rec: 0 });
  const panels = useRef<Record<Cat, HTMLDivElement | null>>({ cert: null, emp: null, rec: null });
  const track = useRef<HTMLDivElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const bullet = useRef<HTMLSpanElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const prev = useRef<Cat>('cert');
  const ci = CATS.findIndex((c) => c.id === cat);

  /* sliding active pill */
  useLayoutEffect(() => {
    const place = () => {
      const b = tabs.current[ci], t = bullet.current;
      if (b && t) { t.style.width = `${b.offsetWidth}px`; t.style.transform = `translateX(${b.offsetLeft}px)`; }
    };
    place();
    window.addEventListener('resize', place);
    return () => window.removeEventListener('resize', place);
  }, [ci]);

  /* masked line transition between categories */
  useEffect(() => {
    const from = prev.current; prev.current = cat;
    if (from === cat) return;
    const out = panels.current[from], inn = panels.current[cat];
    if (!out || !inn) return;
    if (reduced) { gsap.set(out, { autoAlpha: 0 }); gsap.set(inn, { autoAlpha: 1 }); return; }
    const tl = gsap.timeline();
    tl.to(out.querySelectorAll('[data-line]'), { yPercent: -100, duration: 0.5, ease: 'power2.inOut', stagger: 0.035 }, 0)
      .to(out.querySelector('[data-stage]'), { autoAlpha: 0, scale: 0.97, duration: 0.5, ease: 'power2.inOut' }, 0)
      .set(out, { autoAlpha: 0 })
      .set(inn, { autoAlpha: 1 }, 0.4)
      .fromTo(inn.querySelectorAll('[data-line]'), { yPercent: 100 }, { yPercent: 0, duration: 1.2, ease: 'power3.out', stagger: 0.07 }, 0.4)
      .fromTo(inn.querySelector('[data-stage]'), { autoAlpha: 0, scale: 1.03 }, { autoAlpha: 1, scale: 1, duration: 1, ease: 'power3.out' }, 0.45);
    return () => { tl.progress(1); };
  }, [cat, reduced]);

  /* entry: rows and stage rise in once */
  useEffect(() => {
    const el = body.current, first = panels.current.cert;
    if (!el || !first || reduced) return;
    gsap.set(first.querySelectorAll('[data-line]'), { yPercent: 100 });
    gsap.set(first.querySelector('[data-stage]'), { autoAlpha: 0, scale: 1.03 });
    const st = ScrollTrigger.create({
      trigger: el, start: 'top 78%', once: true,
      onEnter: () => {
        const p = panels.current[prev.current] ?? first;
        gsap.to(p.querySelectorAll('[data-line]'), { yPercent: 0, duration: 1.2, ease: 'power3.out', stagger: 0.07 });
        gsap.to(p.querySelector('[data-stage]'), { autoAlpha: 1, scale: 1, duration: 1.1, ease: 'power3.out', delay: 0.1 });
      },
    });
    return () => st.kill();
  }, [reduced]);

  const pick = (c: Cat) => (i: number) => setSel((s) => (s[c] === i ? s : { ...s, [c]: i }));

  /* ---------- panels ---------- */
  const cert = certifications[sel.cert];
  const certPanel = (
    <>
      <ul className="border-t border-white/12" aria-label="Certifications">
        {certifications.map((c, i) => (
          <Row key={c.name} on={i === sel.cert} onSelect={() => pick('cert')(i)} cols="grid-cols-[minmax(0,1fr)_auto] md:grid-cols-[11rem_minmax(0,1fr)]">
            <Mask className="text-[clamp(1.05rem,0.9rem+0.45vw,1.35rem)] font-semibold tracking-[-0.01em]">{c.name}</Mask>
            <span className="hidden md:block">
              <Mask className="text-[0.95rem]">{c.note}</Mask>
              <Mask className="mt-1 text-[0.76rem] text-white/45">{c.holders.join(' · ')}</Mask>
            </span>
            <span className="text-[0.72rem] text-white/45 md:hidden">{c.holders.length === 2 ? '2 entities' : 'Arcedo'}</span>
          </Row>
        ))}
      </ul>
      <div data-stage>
        <Stage aspect="aspect-[5/4]" layers={[{ key: cert.name, node: (
          <div className="flex h-full items-center justify-center gap-[6%] bg-[radial-gradient(ellipse_at_50%_30%,#0262a6,#0262a6_70%)] p-[7%]">
            {cert.docs.map((d, k) => (
              <img key={d} src={`/standards/${d}.webp`} alt={`${cert.name} certificate issued to ${cert.holders[k]}`} loading="lazy"
                className="h-full max-h-full w-auto rounded-[6px] object-contain shadow-[0_24px_50px_-18px_rgba(2,98,166,.7)]" style={{ transform: cert.docs.length > 1 ? `rotate(${k ? 2.5 : -2.5}deg)` : undefined }} />
            ))}
          </div>
        ) }]} />
        <p className="mt-4 text-[0.92rem] text-white/80">{cert.note}</p>
        <p className="mt-1 text-[0.78rem] text-white/50">Certified: {cert.holders.join(' and ')}</p>
      </div>
    </>
  );

  const emp = empanelments[sel.emp];
  const empPanel = (
    <>
      <ul className="border-t border-white/12" aria-label="Empanelments">
        {empanelments.map((e, i) => (
          <Row key={e.id} on={i === sel.emp} onSelect={() => pick('emp')(i)} cols="grid-cols-[3.4rem_minmax(0,1fr)] md:grid-cols-[3.6rem_8rem_minmax(0,1fr)]">
            <span className="flex h-11 w-[3.2rem] items-center justify-center overflow-hidden rounded-[10px] bg-white"><img src={`/empanelment/${e.id}.webp`} alt="" className="h-[30px] w-auto max-w-[42px] object-contain" /></span>
            <Mask className="text-[clamp(1.05rem,0.9rem+0.45vw,1.35rem)] font-semibold tracking-[-0.01em]">{e.name}</Mask>
            <Mask className="col-span-2 text-[0.9rem] md:col-span-1 md:text-[0.95rem]">{e.note}</Mask>
          </Row>
        ))}
      </ul>
      <div data-stage>
        <Stage aspect="aspect-[5/4]" layers={[{ key: emp.id, node: (
          <div className="grid h-full place-items-center bg-white">
            <div className="relative grid aspect-square w-[58%] place-items-center">
              <svg viewBox="0 0 200 200" className="absolute inset-0 h-full w-full" aria-hidden="true">
                <circle cx="100" cy="100" r="96" fill="none" stroke="rgba(29,117,185,.28)" strokeWidth="1" strokeDasharray="2 5" />
                <circle cx="100" cy="100" r="86" fill="none" stroke="#fe9732" strokeWidth="4" strokeLinecap="round" pathLength="100" strokeDasharray="34 100" transform="rotate(18 100 100)" className="std-arc" />
              </svg>
              <img src={`/empanelment/${emp.id}.webp`} alt={`${emp.full} logo`} className="max-h-[46%] w-[66%] object-contain" />
            </div>
          </div>
        ) }]} />
        <p className="mt-4 text-[0.92rem] text-white/80">{emp.full}</p>
        <p className="mt-1 text-[0.78rem] text-white/50">{emp.note}</p>
      </div>
    </>
  );

  const rec = recognition[sel.rec];
  const recPanel = (
    <>
      <ul className="border-t border-white/12" aria-label="Recognition">
        {recognition.map((r, i) => (
          <Row key={r.title} on={i === sel.rec} onSelect={() => pick('rec')(i)} cols="grid-cols-[3.4rem_minmax(0,1fr)_auto]">
            <Mask className="num text-[0.85rem] tabular-nums text-white/50">{r.year}</Mask>
            <Mask className="text-[clamp(1rem,0.9rem+0.35vw,1.2rem)] font-semibold leading-snug tracking-[-0.01em]">{r.title}</Mask>
            {r.logo ? <span className="flex h-9 w-14 items-center justify-center overflow-hidden rounded-[8px] bg-white"><img src={r.logo} alt="" className="h-[24px] w-auto max-w-[44px] object-contain" /></span> : <span />}
          </Row>
        ))}
      </ul>
      <div data-stage>
        <Stage aspect="aspect-[5/4]" layers={[{ key: rec.photo ?? 'trophies', node: rec.photo ? (
          <img src={`/recognition/${rec.photo}.webp`} alt={rec.detail ?? rec.title} className="h-full w-full object-cover" style={{ objectPosition: '50% 35%' }} />
        ) : (
          <div className="grid h-full grid-cols-3 gap-[2px] bg-[#0262a6]">
            {TROPHIES.map((t) => <img key={t} src={`/recognition/${t}.webp`} alt="An award received by Arcedo Systems" className="h-full w-full object-cover" />)}
          </div>
        ) }]} />
        <p className="mt-4 text-[0.92rem] text-white/80">{rec.photo ? `${rec.detail ?? rec.title} · ${rec.year}` : 'Awards received by Arcedo Systems'}</p>
        <p className="mt-1 text-[0.78rem] text-white/50">{rec.photo ? 'Award ceremony photograph' : 'Selected trophies and plaques'}</p>
      </div>
    </>
  );

  const content: Record<Cat, ReactNode> = { cert: certPanel, emp: empPanel, rec: recPanel };

  return (
    <section id="standards" aria-labelledby="std-title" className="brand-backdrop relative py-[clamp(88px,11vw,170px)] text-white">
      <CurveCrest color="#1d75b8" />
      <div className="wrap">
        <div className="grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end">
          <div>
            <RevealHeading id="std-title" className="h2 uppercase" lines={['Certified. Empanelled.', <span className="text-sun">Recognised.</span>]} />
          </div>
          <div className="flex flex-col gap-4 lg:items-end">
            <div className="-mx-[var(--gutter)] overflow-x-auto px-[var(--gutter)] [scrollbar-width:none] lg:mx-0 lg:px-0">
              <div ref={track} role="tablist" aria-label="Credential categories" className="relative inline-flex rounded-full bg-white/8 p-1.5 ring-1 ring-white/10">
                <span ref={bullet} aria-hidden="true" className="absolute left-0 top-1.5 h-[calc(100%-12px)] rounded-full bg-white transition-[transform,width] duration-[600ms] ease-[cubic-bezier(.19,1,.22,1)]" />
                {CATS.map((c, i) => (
                  <button key={c.id} ref={(el) => { tabs.current[i] = el; }} type="button" role="tab" aria-selected={cat === c.id} aria-controls={`std-${c.id}`} id={`std-tab-${c.id}`}
                    onClick={() => setCat(c.id)}
                    className={`relative z-10 whitespace-nowrap rounded-full px-[clamp(10px,1.6vw,22px)] py-2.5 text-[clamp(0.78rem,0.7rem+0.3vw,0.9rem)] font-semibold transition-colors duration-300 ${cat === c.id ? 'text-navy' : 'text-white/60 hover:text-white'}`}>
                    {c.label}<sup className={`ml-1 text-[0.62rem] ${cat === c.id ? 'text-[var(--sun-text)]' : 'text-white/40'}`}>{c.count}</sup>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* all panels share one cell: no layout shift */}
        <div ref={body} className="mt-[clamp(40px,5vw,72px)] grid">
          {CATS.map((c) => (
            <div key={c.id} id={`std-${c.id}`} role="tabpanel" aria-labelledby={`std-tab-${c.id}`} aria-hidden={cat !== c.id}
              ref={(el) => { panels.current[c.id] = el; }}
              className={`col-start-1 row-start-1 grid content-start items-start gap-8 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-[clamp(40px,5vw,88px)] ${desktop ? '' : '[&>[data-stage]]:order-first'}`}
              style={{ visibility: c.id === 'cert' ? 'visible' : 'hidden', opacity: c.id === 'cert' ? 1 : 0, pointerEvents: cat === c.id ? 'auto' : 'none' }}>
              {content[c.id]}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
