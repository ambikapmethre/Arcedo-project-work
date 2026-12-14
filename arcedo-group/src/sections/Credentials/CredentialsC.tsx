import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { clientLogos } from '../../data/content';
import { useInView, useMediaQuery } from '../../hooks';
import { Link } from '../../router';
import { logoBox } from './CredentialsB';

/*
 * TRUSTED BY ORGANIZATIONS WORLDWIDE · option C: "the logo wall"
 * Every permitted client logo on screen at once, nothing moving: a centred wall of equal tiles (8 across on wide
 * screens), shown a page at a time: three rows: 24 logos on desktop, 18 on tablets, 9 on phones; no logo repeats, so the last page holds
 * what is left, centred in a page of the same height. Previous / next
 * arrows and one dash per page move between pages (swipe on touch screens); nothing moves on its own.
 * Hover lifts a tile and rings it orange. Words from Arcedo Group.html: the heading and "See our projects".
 */
export function CredentialsC() {
  const [root, inView] = useInView<HTMLElement>('-15% 0px');
  const [entered, setEntered] = useState(false);
  useEffect(() => { if (inView) setEntered(true); }, [inView]);

  const phone = useMediaQuery('(max-width: 767px)');
  const tablet = useMediaQuery('(max-width: 1100px)');
  const per = phone ? 9 : tablet ? 18 : 24;
  const pages = Math.ceil(clientLogos.length / per);
  const [page, setPage] = useState(0);
  useEffect(() => { setPage((p) => Math.min(p, pages - 1)); }, [pages]);
  const go = (p: number) => setPage((p + pages) % pages);
  const shown = clientLogos.slice(page * per, page * per + per); // no logo repeats: the last page holds what is left, centred
  const touch = useRef<number | null>(null);

  return (
    <section id="credentials" ref={root} aria-labelledby="cr-title" data-in={entered || undefined}
      className="cx relative isolate overflow-hidden bg-white pb-[clamp(56px,6vw,96px)] pt-6 text-blue-deep">
      <div className="wrap">
        <div className="mt-[clamp(24px,3vw,40px)] flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
          <h2 id="cr-title" className="font-bold uppercase leading-[1.02] tracking-[-0.025em] text-[clamp(2rem,1.2rem+2.4vw,3.6rem)]">
            <span className="block overflow-hidden pb-[0.06em]"><span className="cx-line block" style={{ '--l': 0 } as CSSProperties}>Trusted by organizations</span></span>
            <span className="block overflow-hidden pb-[0.06em]"><span className="cx-line block text-sun" style={{ '--l': 1 } as CSSProperties}>worldwide</span></span>
          </h2>
          <Link to="/credentials/" className="cx-up group inline-flex items-center gap-3 rounded-full bg-blue-deep py-2 pl-6 pr-2 text-[0.9rem] font-semibold text-white shadow-[0_14px_30px_-14px_rgba(2,98,166,.8)] transition-colors duration-300 hover:bg-blue">
            See our projects
            <span className="grid h-9 w-9 place-items-center rounded-full bg-sun transition-transform duration-500 group-hover:translate-x-1"><Arrow /></span>
          </Link>
        </div>

        <ul key={`${page}-${per}`} aria-label={`Clients, page ${page + 1} of ${pages}`} className="cw cw-page mt-[clamp(28px,3.4vw,48px)]"
          onTouchStart={(e) => { touch.current = e.touches[0].clientX; }}
          onTouchEnd={(e) => { const x0 = touch.current; touch.current = null; if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) go(page + (dx < 0 ? 1 : -1)); }}>
          {shown.map((l, i) => (
            <li key={l.id} className="cw-cell" style={{ '--i': i } as CSSProperties}>
              <img src={`/logos/${l.id}.webp`} alt={l.name} title={l.name} loading="lazy" draggable={false} className="cw-logo" style={logoBox(l.id, 50, 118, 48)} />
            </li>
          ))}
        </ul>

        {pages > 1 && (
          <nav aria-label="Client logo pages" className="mt-[clamp(22px,2.6vw,36px)] flex items-center justify-center gap-5">
            <button type="button" onClick={() => go(page - 1)} aria-label="Previous clients" className="cw-nav"><Arrow flip /></button>
            <ol className="flex items-center gap-0.5">
              {Array.from({ length: pages }).map((_, i) => (
                <li key={i}>
                  <button type="button" onClick={() => setPage(i)} aria-label={`Page ${i + 1} of ${pages}`} aria-current={i === page ? 'true' : undefined}
                    className="grid h-11 place-items-center px-1.5">
                    <span className={`block h-[3px] rounded-full transition-all duration-500 ${i === page ? 'w-9 bg-sun' : 'w-5 bg-blue/25 hover:bg-blue/50'}`} />
                  </button>
                </li>
              ))}
            </ol>
            <button type="button" onClick={() => go(page + 1)} aria-label="Next clients" className="cw-nav"><Arrow /></button>
          </nav>
        )}
      </div>
    </section>
  );
}

function Arrow({ flip = false }: { flip?: boolean }) {
  return <svg viewBox="0 0 16 16" aria-hidden="true" className={`h-3.5 w-3.5${flip ? ' rotate-180' : ''}`} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M3 8h10M9 4l4 4-4 4" /></svg>;
}
