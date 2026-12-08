import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { clientLogos } from '../../data/content';
import { useInView } from '../../hooks';
import { Link } from '../../router';
import { LOGO_RATIO } from '../../data/logoRatios';

/*
 * TRUSTED BY ORGANIZATIONS WORLDWIDE · option B: "the logo band"
 * Follows the client meeting: scrolling client logos only (permitted ones), no project references on the
 * homepage (they live on the Credentials pages), one fold, little animation and hover-led interaction.
 * Every client appears once: the logos are split between two rows that drift in opposite directions; each row is
 * far wider than the screen, so no logo is ever on screen twice. Hovering a row pauses it and brings the logo under
 * the pointer forward. Reduced motion: the rows stand still and wrap.
 * Words from Arcedo Group.html: the heading and "See our projects".
 */

/* optical sizing: every logo gets the same visual area (wide wordmarks shorter, square marks taller), within limits */
export function logoBox(id: string, K = 62, MAX_W = 158, MAX_H = 64) {
  const r = LOGO_RATIO[id] ?? 2;
  let w = K * Math.sqrt(r), h = K / Math.sqrt(r);
  if (w > MAX_W) { w = MAX_W; h = w / r; }
  if (h > MAX_H) { h = MAX_H; w = h * r; }
  return { '--w': `${Math.round(w)}px`, '--h': `${Math.round(h)}px` } as CSSProperties;
}

const ROWS = [clientLogos.filter((_, i) => i % 2 === 0), clientLogos.filter((_, i) => i % 2 === 1)];

export function CredentialsB({ switcher }: { switcher: ReactNode }) {
  const [root, inView] = useInView<HTMLElement>('-15% 0px');
  const [entered, setEntered] = useState(false);
  useEffect(() => { if (inView) setEntered(true); }, [inView]);

  return (
    <section id="credentials" ref={root} aria-labelledby="cr-title" data-in={entered || undefined}
      className="cx relative isolate overflow-hidden bg-white pb-[clamp(56px,6vw,96px)] pt-6 text-blue-deep">
      <div className="wrap">
        {switcher}
        <div className="mt-[clamp(32px,4vw,56px)] flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
          <h2 id="cr-title" className="font-bold uppercase leading-[1.02] tracking-[-0.025em] text-[clamp(2rem,1.2rem+2.4vw,3.6rem)]">
            <span className="block overflow-hidden pb-[0.06em]"><span className="cx-line block" style={{ '--l': 0 } as CSSProperties}>Trusted by organizations</span></span>
            <span className="block overflow-hidden pb-[0.06em]"><span className="cx-line block text-sun" style={{ '--l': 1 } as CSSProperties}>worldwide</span></span>
          </h2>
          <Link to="/credentials/" className="cx-up group inline-flex items-center gap-3 rounded-full bg-blue-deep py-2 pl-6 pr-2 text-[0.9rem] font-semibold text-white shadow-[0_14px_30px_-14px_rgba(2,98,166,.8)] transition-colors duration-300 hover:bg-blue">
            See our projects
            <span className="grid h-9 w-9 place-items-center rounded-full bg-sun transition-transform duration-500 group-hover:translate-x-1"><Arrow /></span>
          </Link>
        </div>
      </div>

      <div className="cx-up cx-band mt-[clamp(32px,3.5vw,52px)]">
        {ROWS.map((row, r) => (
          <div key={r} className={`cx-row ${r ? 'is-rev' : ''}`}>
            <ul className="cx-track" aria-label={r ? undefined : 'Clients'}>
              {[0, 1].map((copy) => row.map((l) => (
                <li key={`${copy}-${l.id}`} aria-hidden={copy ? true : undefined} className="cx-cell">
                  <img src={`/logos/${l.id}.webp`} alt={copy ? '' : l.name} loading="lazy" draggable={false} className="cx-logo" style={logoBox(l.id)} />
                </li>
              )))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}

function Arrow() {
  return <svg viewBox="0 0 16 16" aria-hidden="true" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M3 8h10M9 4l4 4-4 4" /></svg>;
}
