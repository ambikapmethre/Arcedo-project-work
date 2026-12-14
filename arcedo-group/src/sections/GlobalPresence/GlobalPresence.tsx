import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { RevealHeading, Reveal } from '../../components/ui';
import { SceneCanvas } from '../../components/three/SceneCanvas';
import { useInView, useMediaQuery, useReducedMotion } from '../../hooks';
import { offices, regions } from '../../data/content';
import type { FootprintPoint } from '../../components/three/FootprintGlobe';

const FootprintGlobe = lazy(() => import('../../components/three/FootprintGlobe').then((m) => ({ default: m.FootprintGlobe })));

/*
 * 06 · GLOBAL FOOTPRINT
 * The globe tours six stops on its own, one every few seconds (no scroll pin): first the Hyderabad head office on
 * its own, then the whole of India (official boundary), then the UAE, Oman, Saudi Arabia and the USA, then round again.
 * One orange arc at a time draws out from India to the country on show (none on the India stops). The left index
 * shows each country with its live local time; the globe turns to the selected country, tints it and
 * labels its marker inside a measured dial; the right column carries the office and project detail.
 * Rows and markers are clickable: a click jumps to that stop and the tour carries on from there. Reduced motion: no tour; tap a country.
 */
type Meta = { iso: string; tz: string; label: string; office?: string; hub?: { city: string; role: string; since: string } };
const META: Record<string, Meta> = {
  india: { iso: '356', tz: 'Asia/Kolkata', label: 'Hyderabad · head office', office: 'hyderabad', hub: { city: 'Hyderabad', role: 'Head office', since: '2016' } },
  uae: { iso: '784', tz: 'Asia/Dubai', label: 'Dubai · office', office: 'dubai', hub: { city: 'Dubai', role: 'Middle East office', since: '2024' } },
  oman: { iso: '512', tz: 'Asia/Muscat', label: 'Oman' },
  ksa: { iso: '682', tz: 'Asia/Riyadh', label: 'Saudi Arabia' },
  usa: { iso: '840', tz: 'America/New_York', label: 'Raleigh · office', office: 'raleigh' },
};

function useNow() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => { const t = setInterval(() => setNow(new Date()), 1000); return () => clearInterval(t); }, []);
  return now;
}
const fmtTime = (d: Date, tz: string) => new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }).format(d);
const fmtOffset = (d: Date, tz: string) => {
  const s = new Intl.DateTimeFormat('en-US', { timeZone: tz, timeZoneName: 'shortOffset' }).formatToParts(d).find((p) => p.type === 'timeZoneName')?.value ?? '';
  const m = s.match(/GMT([+-])(\d+)(?::(\d+))?/);
  return m ? `UTC${m[1]}${m[2].padStart(2, '0')}:${(m[3] ?? '00').padStart(2, '0')}` : 'UTC';
};
/* simple flat flags for the 2 hubs */
function Flag({ id }: { id: string }) {
  const cls = 'h-[18px] w-[27px] shrink-0 overflow-hidden rounded-[3px] ring-1 ring-white/20';
  if (id === 'india') return (
    <svg viewBox="0 0 30 20" className={cls} aria-hidden="true">
      <rect width="30" height="20" fill="#fff" /><rect width="30" height="6.67" fill="#ff9933" /><rect y="13.33" width="30" height="6.67" fill="#138808" />
      <circle cx="15" cy="10" r="2.4" fill="none" stroke="#000080" strokeWidth="0.6" /><circle cx="15" cy="10" r="0.5" fill="#000080" />
    </svg>
  );
  return (
    <svg viewBox="0 0 30 20" className={cls} aria-hidden="true">
      <rect width="30" height="20" fill="#fff" /><rect width="30" height="6.67" fill="#00732f" /><rect y="13.33" width="30" height="6.67" fill="#000" /><rect width="8" height="20" fill="#ff0000" />
    </svg>
  );
}
/* the stops: Hyderabad alone first, then each country */
type Step = { key: string; region: number; hq?: boolean };
const STEPS: Step[] = [{ key: 'hyd', region: 0, hq: true }, ...regions.map((_, i) => ({ key: regions[i].id, region: i }))];
const DUR = 5000; // ms on each stop
const coord = (lat: number, lon: number) => `${Math.abs(lat).toFixed(2)}° ${lat >= 0 ? 'N' : 'S'}  ${Math.abs(lon).toFixed(2)}° ${lon >= 0 ? 'E' : 'W'}`;

export function GlobalPresence() {
  const reduced = useReducedMotion();
  const desktop = useMediaQuery('(min-width: 1024px)');
  const [viewRef, inView] = useInView<HTMLDivElement>('300px 0px');
  const [idx, setIdx] = useState(0);
  const [tick, setTick] = useState(0); // restarts the timer after a click
  const now = useNow();
  const n = STEPS.length;

  const points = useMemo<FootprintPoint[]>(() => regions.map((r) => {
    const o = offices.find((x) => x.id === META[r.id].office);
    return { id: r.id, iso: META[r.id].iso, lat: o?.lat ?? r.lat, lon: o?.lon ?? r.lon, kind: r.status, label: META[r.id].label, hub: !!META[r.id].hub };
  }), []);
  const arcs = useMemo<[FootprintPoint, FootprintPoint][]>(() => points.slice(1).map((q) => [points[0], q] as [FootprintPoint, FootprintPoint]), [points]);

  /* the tour: move to the next stop every DUR ms while the section is on screen */
  const touring = inView && !reduced;
  useEffect(() => {
    if (!touring) return;
    const t = window.setTimeout(() => setIdx((i) => (i + 1) % n), DUR);
    return () => window.clearTimeout(t);
  }, [touring, idx, tick, n]);

  const pick = (id: string) => {
    setIdx(STEPS.findIndex((x) => x.key === id));
    setTick((k) => k + 1);
  };

  const step = STEPS[idx], ri = step.region;
  const r = regions[ri], m = META[r.id], p = points[ri];
  const office = offices.find((o) => o.id === m.office);
  const hq = !!step.hq;
  const isIndia = r.id === 'india' && !hq;
  const view = isIndia ? { lat: 22.5, lon: 80 } : undefined; // centre the whole of India
  const shown = isIndia ? { lat: 22.5, lon: 80 } : p;
  const selLabel = hq ? 'Hyderabad · head office' : isIndia ? 'India' : undefined;

  // the active stop's bar fills over its time on screen
  const bar = (i: number, on: boolean, part?: 'a' | 'b') => (
    <span aria-hidden="true" key={on ? `${i}-${tick}-${idx}` : i} className={`absolute -bottom-px h-[2px] origin-left bg-sun ${part === 'a' ? 'left-0 w-1/2' : part === 'b' ? 'left-1/2 w-1/2' : 'left-0 w-full'}`}
      style={on && touring ? { animation: `gfp-fill ${DUR}ms linear forwards` } : { transform: `scaleX(${on ? 1 : 0})` }} />
  );
  const stepOf = (id: string) => STEPS.findIndex((x) => x.key === id);

  const list = (
    <div aria-label="Countries">
      {/* the 2 hubs: India and the UAE */}
      <p className="label mb-3 text-[0.62rem] text-sun">Our bases</p>
      <ol className="grid gap-3">
        {regions.map((x, ri2) => {
          const h = META[x.id].hub; if (!h) return null;
          const i = stepOf(x.id), india = x.id === 'india';
          const on = ri2 === ri;
          return (
            <li key={x.id} className={`relative overflow-hidden rounded-[18px] transition-colors duration-500 ${on ? 'bg-white/[0.07] ring-1 ring-sun/50' : 'bg-white/[0.03] ring-1 ring-white/10 hover:bg-white/[0.05]'}`}>
              <button type="button" aria-pressed={on} onClick={() => pick(india ? 'hyd' : x.id)} className="block w-full p-[clamp(14px,2vh,20px)] text-left">
                <span className="flex items-center justify-between gap-3">
                  <span className="flex items-center gap-3">
                    <Flag id={x.id} />
                    <span className={`text-[clamp(1.5rem,1.1rem+1vw,2.1rem)] font-bold leading-none tracking-[-0.02em] transition-colors duration-500 ${on ? 'text-white' : 'text-white/75'}`}>{x.name}</span>
                  </span>
                  <span className="num text-[0.85rem] tabular-nums text-white/60">{fmtTime(now, META[x.id].tz).slice(0, 5)}</span>
                </span>
                <span className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[0.78rem] text-white/60">
                  <span className={`rounded-full px-2 py-0.5 font-semibold transition-colors duration-500 ${!india || hq ? 'bg-sun/15 text-sun' : 'bg-white/5 text-white/60'}`}>{h.role}</span>
                  <span>{h.city}</span><span aria-hidden="true">·</span><span>since {h.since}</span>
                </span>
              </button>
              {india && (
                <button type="button" aria-pressed={isIndia} onClick={() => pick('india')}
                  className={`-mt-1 block w-full px-[clamp(14px,2vh,20px)] pb-[clamp(12px,1.8vh,18px)] text-left text-[0.78rem] transition-colors duration-500 ${isIndia ? 'text-white' : 'text-white/55 hover:text-white/80'}`}>
                  <span className={`rounded-full px-2 py-0.5 font-semibold transition-colors duration-500 ${isIndia ? 'bg-sun/15 text-sun' : 'bg-white/5'}`}>Projects</span>
                  <span className="ml-2">Across India</span>
                </button>
              )}
              {india ? <>{bar(i, on && hq, 'a')}{bar(i + 1, isIndia, 'b')}</> : bar(i, on)}
            </li>
          );
        })}
      </ol>

      {/* the other countries, compact */}
      <p className="label mb-1 mt-[clamp(14px,2.6vh,26px)] text-[0.62rem] text-white/45">Also active in</p>
      <ol className="border-t border-white/12">
        {regions.map((x, ri2) => {
          if (META[x.id].hub) return null;
          const i = stepOf(x.id);
          const on = ri2 === ri;
          return (
            <li key={x.id} className="relative border-b border-white/12">
              <button type="button" aria-pressed={on} onClick={() => pick(x.id)}
                className={`flex w-full items-center justify-between gap-2 py-[clamp(7px,1.1vh,11px)] text-left transition-colors duration-500 ${on ? 'text-white' : 'text-white/45 hover:text-white/80'}`}>
                <span className="flex items-center gap-2.5 text-[1rem] font-semibold">
                  <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full bg-sun`} />
                  {x.name}
                  <span className="text-[0.72rem] font-normal text-white/40">{x.status === 'office' ? 'Office' : 'Projects'}</span>
                </span>
                <span className="num text-[0.78rem] tabular-nums text-white/45">{fmtTime(now, META[x.id].tz).slice(0, 5)}</span>
              </button>
              {bar(i, on)}
            </li>
          );
        })}
      </ol>
    </div>
  );

  const detail = (
    <div key={step.key} className="gfp-card" aria-live="polite">
      <p className="label text-[0.62rem] text-sun">{hq || (m.hub && r.id !== 'india') ? `${m.hub!.role} · since ${m.hub!.since}` : r.status === 'office' && !isIndia ? 'Office and projects' : 'Projects and clients'}</p>
      <h3 className="mt-2 flex items-center gap-3 text-[clamp(1.8rem,1.3rem+1.2vw,2.6rem)] font-bold leading-none tracking-[-0.02em]">{m.hub && <Flag id={r.id} />}{hq ? 'Hyderabad' : r.name}</h3>
      {r.id === 'india' ? (
        <>
          <p className="num mt-5 text-[clamp(2rem,1.5rem+1.4vw,2.9rem)] font-bold leading-none tabular-nums tracking-[-0.03em] text-white">500<span className="text-sun">+ MW</span></p>
          <p className="mt-2 text-[0.74rem] text-white/50">Installed</p>
        </>
      ) : (
        <>
          <p className="num mt-5 text-[clamp(2rem,1.5rem+1.4vw,2.9rem)] font-bold leading-none tabular-nums tracking-[-0.03em] text-white/25">{fmtTime(now, m.tz)}</p>
          <p className="mt-2 text-[0.74rem] text-white/50">Local time · {fmtOffset(now, m.tz)}</p>
        </>
      )}
      <div className="mt-5 border-t border-white/12 pt-5">
        <p className="max-w-[40ch] text-[0.95rem] leading-relaxed text-white/80">{hq ? 'Arcedo Group head office, in Madhapur, Hyderabad, Telangana.' : isIndia ? 'Projects across Maharashtra, Karnataka, Tamil Nadu, Telangana, Odisha, Kerala, Delhi NCR and more.' : r.note}</p>
        {office && !isIndia && (
          <address className="mt-4 text-[0.85rem] not-italic leading-relaxed text-white/60">
            <span className="font-semibold text-white">{office.entity}</span><br />{office.lines.join(', ')}
          </address>
        )}
      </div>
    </div>
  );

  const stage = (
    <div ref={viewRef} className="relative mx-auto aspect-square h-full max-h-full w-auto max-w-full max-lg:h-auto max-lg:w-full">
      {/* measured dial (rotates so the selected longitude sits at the top) */}
      <svg aria-hidden="true" viewBox="0 0 200 200" className="pointer-events-none absolute inset-0 h-full w-full">
        <g style={{ transform: `rotate(${-shown.lon}deg)`, transformOrigin: '100px 100px', transition: reduced ? 'none' : 'transform 1.1s cubic-bezier(.65,0,.35,1)' }}>
          {Array.from({ length: 72 }).map((_, k) => {
            const long = k % 6 === 0;
            return <line key={k} x1="100" y1={long ? 2.5 : 3.6} x2="100" y2="5.5" stroke="rgba(153,192,249,.45)" strokeWidth={long ? 0.45 : 0.3} transform={`rotate(${k * 5} 100 100)`} />;
          })}
        </g>
        <line x1="100" y1="0" x2="100" y2="9" stroke="#fe9732" strokeWidth="0.6" />
      </svg>
      <div className="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-[130%] whitespace-nowrap text-center">
        <p className="num text-[0.7rem] tabular-nums tracking-[0.04em] text-white/70">{coord(shown.lat, shown.lon)}</p>
      </div>
      <div className="absolute inset-[7%] overflow-hidden rounded-full [clip-path:circle(50%)]">
        <SceneCanvas className="absolute inset-0" active={inView} mode="dusk" camera={{ position: [0, 0, 6.2], fov: 38, near: 0.1, far: 50 }}
          label="Globe marking Arcedo offices in Hyderabad, Dubai and Raleigh and project countries Oman and Saudi Arabia"
          fallback={<div className="grid h-full place-items-center"><div className="relative aspect-square h-[92%] overflow-hidden rounded-full bg-[radial-gradient(circle_at_34%_30%,#1D75B9,#0B79BF_55%,#0262A6)] shadow-[inset_0_0_0_1px_rgba(153,192,249,.35)]"><span className="absolute inset-0 bg-[radial-gradient(rgba(153,192,249,.55)_1px,transparent_1.6px)] [background-size:9px_9px]" /></div></div>}>
          <color attach="background" args={['#0262a6']} />
          <Suspense fallback={null}>
            <FootprintGlobe points={points} arcs={arcs} selected={r.id} reduced={reduced} onPick={(id) => pick(id === 'india' ? 'hyd' : id)} tintCountry={!hq} selLabel={selLabel} view={view} />
          </Suspense>
        </SceneCanvas>
        {/* round mask edge: canvas background matches the section so the square never shows */}
      </div>
      <p className="absolute bottom-[1%] left-1/2 -translate-x-1/2 whitespace-nowrap text-[0.7rem] text-white/40">Drag to rotate</p>
    </div>
  );

  const header = (
    <div className="grid gap-5 lg:grid-cols-[1.1fr_1fr] lg:items-end">
      <div>
        <RevealHeading id="gp-title" className="h2 uppercase" lines={['Local expertise.', <span className="text-sun">Global ambition.</span>]} />
      </div>
      <Reveal className="lead max-w-[42ch] text-white/75 lg:justify-self-end">Offices in India, the UAE and the USA, with projects and clients across 5 countries.</Reveal>
    </div>
  );

  return (
    <section id="presence" aria-labelledby="gp-title"
      className={`relative overflow-hidden text-white ${desktop ? 'h-[100svh] min-h-[680px]' : 'py-[clamp(88px,11vw,160px)]'}`}
      style={{ background: '#0262a6' }}>
      {desktop ? (
        <div className="wrap flex h-full flex-col pb-[3vh] pt-[calc(var(--header-h)+clamp(16px,3vh,36px))]">
          {header}
          <div className="mt-[clamp(16px,3vh,40px)] grid min-h-0 flex-1 grid-cols-[minmax(260px,0.8fr)_minmax(0,1.3fr)_minmax(260px,0.8fr)] items-center gap-[clamp(24px,3vw,56px)]">
            {list}
            <div className="flex h-full min-h-0 items-center justify-center py-[4%]">{stage}</div>
            {detail}
          </div>
        </div>
      ) : (
        <div className="wrap">
          {header}
          <div className="mx-auto mt-14 w-full max-w-[520px]">{stage}</div>
          <div className="mt-8 grid gap-10 md:grid-cols-2">{list}{detail}</div>
        </div>
      )}
    </section>
  );
}
