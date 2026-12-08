import { useEffect, useRef, useState, type ReactNode } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { RevealHeading } from '../../components/ui';
import { clientLogos } from '../../data/content';
import { useReducedMotion } from '../../hooks';
import { credentials } from '../../data/credentials';
import { CredentialsB } from './CredentialsB';
import { CredentialsC } from './CredentialsC';

/* what each client's tile says on its back, from the project credentials (PPT slides 35–51) */
const MATCH: Record<string, RegExp> = {
  capgemini: /capgemini/i, greenko: /greenko/i, 'godrej-agrovet': /godrej/i, kirloskar: /kirloskar/i, 'blue-star': /blue star/i, hindware: /hindware/i,
  'phoenix-contact': /phoenix contact/i, 'cyient-dlm': /cyient/i, 'iit-tirupati': /iit/i, 'akshaya-patra': /akshya patra|akshaya patra/i, nextpower: /nextpower/i,
  'zedan-group': /zedan/i, dimo: /dimo/i, sattva: /sattva/i, edac: /edac/i, 'asian-fab-tec': /asian fabtec/i, 'sk-metals': /sk metal/i,
  'trinity-touch': /trinity touch/i, 'amrutha-constructions': /amrutha/i, 'indian-oil': /iocl/i,
};
function backLine(id: string) {
  const re = MATCH[id];
  const hits = re ? credentials.filter((c) => re.test(c.name)) : [];
  if (!hits.length) return 'Arcedo client';
  if (hits.length === 1) return `${hits[0].capacity} · ${hits[0].system.split(' (')[0]}`;
  return `${hits.length} projects on record`;
}

/*
 * Trust and credentials.
 * Layout and motion follow the Details reference "Intent" (c0af2565…): a centred heading block with a
 * light scroll parallax, then a full-bleed field of four staggered rows of fixed-size tiles that slide
 * in alternating directions as the page scrolls (scrubbed, never autonomous), with a one-time rise-in
 * per tile. Colours and type are the site's existing tokens and classes.
 * Certifications, empanelments and recognition live in the Standards section that follows.
 */

const CARD_W = 240, CARD_H = 80, GAP = 10, PITCH = CARD_W + GAP;

// 35 logos → 4 rows (9, 9, 9, 8). Each row is repeated so it always overflows both edges, even at 2560px wide.
const ROWS = [0, 1, 2, 3].map((r) => clientLogos.filter((_, i) => i % 4 === r));
const REPEAT = 3;

type Variant = 'a' | 'b' | 'c';
const readVariant = (): Variant => {
  const q = typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('clients') : null;
  return q === 'b' || q === 'c' ? q : 'a';
};

/* three designs under review, switched in the section (?clients=b / ?clients=c): A the sliding rows, B the drifting logo band, C every logo at once */
export function Credentials() {
  const [v, setV] = useState<Variant>(readVariant);
  useEffect(() => {
    const u = new URL(window.location.href);
    if (v !== 'a') u.searchParams.set('clients', v); else u.searchParams.delete('clients');
    window.history.replaceState(window.history.state, '', u.pathname + u.search + u.hash);
  }, [v]);
  const sw = (
    <div role="radiogroup" aria-label="Design option" className="relative z-30 mx-auto flex w-max gap-1 rounded-full bg-white p-1 text-[0.72rem] font-semibold uppercase tracking-[0.14em] shadow-[0_10px_30px_-14px_rgba(2,98,166,.5)] ring-1 ring-blue/10">
      {(['a', 'b', 'c'] as const).map((k) => (
        <button key={k} type="button" role="radio" aria-checked={v === k} onClick={() => setV(k)}
          className={`rounded-full px-4 py-1.5 transition-colors ${v === k ? 'bg-[linear-gradient(135deg,#FE9732,#EF9033)] text-white' : 'text-blue-deep hover:text-sun-deep'}`}>
          Option {k.toUpperCase()}
        </button>
      ))}
    </div>
  );
  return v === 'a' ? <CredentialsA switcher={sw} /> : v === 'b' ? <CredentialsB switcher={sw} /> : <CredentialsC switcher={sw} />;
}

function CredentialsA({ switcher }: { switcher: ReactNode }) {
  const reduced = useReducedMotion();
  const head = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLDivElement>(null);
  const tracks = useRef<(HTMLDivElement | null)[]>([]);
  const rows = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const fieldEl = field.current, headEl = head.current;
    if (!fieldEl || !headEl) return;
    const ctx = gsap.context(() => {
      const mobile = window.matchMedia('(max-width: 479px)').matches;
      const W = () => fieldEl.clientWidth;
      // rows start centred, staggered by a quarter tile pitch (odd rows +, even rows −)
      const x0 = (el: HTMLElement, i: number) => (W() - el.scrollWidth) / 2 + (i % 2 === 0 ? 1 : -1) * (PITCH / 4);

      tracks.current.forEach((t, i) => {
        if (!t) return;
        if (reduced) { gsap.set(t, { x: () => x0(t, i) }); return; }
        const dir = i % 2 === 0 ? -1 : 1; // rows 1 & 3 move left, rows 2 & 4 move right
        const travel = mobile ? 0.36 : 0.28;
        gsap.fromTo(t, { x: () => x0(t, i) - (mobile ? dir * travel * W() : 0) }, {
          x: () => x0(t, i) + dir * travel * W(), ease: 'none',
          scrollTrigger: mobile
            ? { trigger: fieldEl, start: 'top bottom', end: 'bottom top', scrub: true, invalidateOnRefresh: true }
            : { trigger: fieldEl, start: 'top bottom', endTrigger: rows.current[3] ?? fieldEl, end: 'center center', scrub: true, invalidateOnRefresh: true },
        });
      });

      if (reduced) return;

      // heading block parallax: −r/2 → +r/2, r = min(80px, 10vh)
      const r = () => Math.min(80, window.innerHeight * 0.1);
      gsap.fromTo(headEl, { y: () => -r() / 2 }, { y: () => r() / 2, ease: 'none', scrollTrigger: { trigger: headEl, start: 'top bottom', end: 'bottom top', scrub: 0.6, invalidateOnRefresh: true } });

      // one-time tile reveal: opacity 0 / +40px → in, 800ms, delays spread across 500ms per batch
      const tiles = gsap.utils.toArray<HTMLElement>('[data-tile]', fieldEl.parentElement!);
      gsap.set(tiles, { opacity: 0, y: 40 });
      ScrollTrigger.batch(tiles, {
        start: 'top bottom+=40', once: true,
        onEnter: (batch) => gsap.to(batch, { opacity: 1, y: 0, duration: 0.8, ease: 'expo.out', stagger: { amount: 0.5 }, overwrite: true }),
      });
    }, fieldEl.parentElement!);
    const re = () => ScrollTrigger.refresh();
    document.fonts?.ready.then(re);
    return () => ctx.revert();
  }, [reduced]);

  return (
    <section id="credentials" aria-labelledby="cr-title" className="overflow-x-clip bg-white pb-[clamp(64px,8vw,120px)] pt-6">
      <div className="wrap">
        <div className="mb-[clamp(28px,3vw,44px)]">{switcher}</div>
        {/* centred heading block */}
        <div ref={head} className="mx-auto flex max-w-[980px] flex-col items-center text-center">
          <RevealHeading id="cr-title" className="h2 uppercase" lines={['Trusted by organizations', <span className="text-sun">worldwide</span>]} />
        </div>

        {/* full-bleed field: four staggered rows of client tiles */}
        <div ref={field} aria-label="Clients" role="list" className="relative ml-[calc(50%-50vw)] mt-[clamp(44px,3.5vw,56px)] grid w-screen" style={{ gap: GAP }}>
          {ROWS.map((row, r) => (
            <div key={r} ref={(el) => { rows.current[r] = el; }} className="relative" style={{ height: CARD_H }}>
              <div ref={(el) => { tracks.current[r] = el; }} className="flex h-full w-max will-change-transform" style={{ gap: GAP }}>
                {Array.from({ length: REPEAT }).flatMap((_, k) => row.map((l) => (
                  <div
                    key={`${k}-${l.id}`} data-tile role={k === 1 ? 'listitem' : undefined} aria-hidden={k === 1 ? undefined : true}
                    tabIndex={k === 1 ? 0 : -1} aria-label={k === 1 ? `${l.name}: ${backLine(l.id)}` : undefined}
                    className="logo-flip group flex-none outline-none" style={{ width: CARD_W, height: CARD_H }}
                  >
                    <div className="logo-flip__inner">
                      {/* front: the client's own logo, in its real colours */}
                      <div className="logo-flip__face grid place-items-center rounded-[18px] bg-white px-7 ring-1 ring-blue/10 shadow-[0_12px_28px_-22px_rgba(2,98,166,.6)]">
                        <img src={`/logos/${l.id}.webp`} alt={k === 1 ? l.name : ''} loading="lazy" className="max-h-[42px] w-auto max-w-full object-contain mix-blend-multiply" />
                      </div>
                      {/* back: brand blue, the client and what Arcedo delivered for them */}
                      <div aria-hidden="true" className="logo-flip__face logo-flip__back flex flex-col justify-center overflow-hidden rounded-[18px] bg-blue px-5 text-white">
                        <span className="absolute inset-x-0 top-0 h-[3px] bg-sun" />
                        <span className="truncate text-[0.95rem] font-semibold leading-tight">{l.name}</span>
                        <span className="mt-1 truncate text-[0.75rem] font-medium text-white/80">{backLine(l.id)}</span>
                      </div>
                    </div>
                  </div>
                )))}
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
