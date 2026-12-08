import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { clientLogos } from '../../data/content';
import { useInView } from '../../hooks';
import { Link } from '../../router';
import { logoBox } from './CredentialsB';

/*
 * TRUSTED BY ORGANIZATIONS WORLDWIDE · option C: "the logo wall"
 * Every permitted client logo on screen at once, nothing moving: a centred wall of equal tiles (8 across on wide
 * screens, the last row centred). Logos get the same optical size as in option B. Hover lifts a tile and rings it
 * orange; the wall rises in once. Words from Arcedo Group.html: the heading and "See our projects".
 */
export function CredentialsC({ switcher }: { switcher: ReactNode }) {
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

        <ul aria-label="Clients" className="cw mt-[clamp(28px,3.4vw,48px)]">
          {clientLogos.map((l, i) => (
            <li key={l.id} className="cw-cell" style={{ '--i': i } as CSSProperties}>
              <img src={`/logos/${l.id}.webp`} alt={l.name} title={l.name} loading="lazy" draggable={false} className="cw-logo" style={logoBox(l.id, 50, 118, 48)} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Arrow() {
  return <svg viewBox="0 0 16 16" aria-hidden="true" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M3 8h10M9 4l4 4-4 4" /></svg>;
}
