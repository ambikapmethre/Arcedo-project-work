import { Link } from '../../router';
import { JOURNEY, photoOf, type JourneyYear } from './journeyData';
import { Chevron, GrowthRail, MaskText, Odometer, two, useAutoplay, useJourney, usePointerDepth } from './journeyKit';

/*
 * OUR JOURNEY (home page). Cinematic: each year's photograph fills the section in its natural colours, with dark
 * gradients only where text sits; the year, its milestone and its project (from the draft's projects table); below,
 * the 13 years on a rising growth line (solid up to today, dashed to the targets, charged in orange up to the chosen
 * year). Every word shown comes from Arcedo Group.html (heading, lead, milestones, projects table rows).
 * Every year is clickable (and arrow keys); the years also move on by themselves every 5.5 s while the section is on
 * screen and pauses under the pointer or keyboard focus (see useAutoplay); entrance reveals once in view; the year rolls, the
 * text rises out of a mask, photographs cross-fade with a little depth. Reduced motion: all still.
 */

const TOTAL = two(JOURNEY.length);

export function Timeline() {
  return <Cinematic />;
}

function Heading() {
  return (
    <>
      <p aria-hidden="true" className="jr-up mb-5 flex items-center gap-3 text-[0.7rem] font-semibold uppercase tracking-[0.26em] text-white/70">
        <span className="num text-sun">2016</span><span className="h-px w-10 bg-[linear-gradient(90deg,#FE9732,rgba(153,192,249,.6))]" /><span className="num">2028</span>
      </p>
      <h2 id="tl-title" className="font-bold uppercase leading-[1.02] tracking-[-0.025em] text-white">
        <span className="block overflow-hidden pb-[0.06em]">
          <span className="jr-line-in block" style={{ '--l': 0 } as React.CSSProperties}>Our <span className="text-sun">journey</span></span>
        </span>
      </h2>
    </>
  );
}

function Arrows({ j }: { j: ReturnType<typeof useJourney> }) {
  useAutoplay(j.root, JOURNEY.length, j.active, j.go, j.inView, j.reduced);
  return (
    <div className="flex items-center gap-5">
      <span aria-hidden="true" className="num flex items-baseline gap-1.5 font-semibold text-white/55">
        <span className="relative block h-[1.5rem] overflow-hidden text-[1.5rem] leading-none text-white"><span key={j.active} className="jr-count block">{two(j.active + 1)}</span></span>
        <span className="text-[0.82rem]">/ {TOTAL}</span>
      </span>
      <div className="flex gap-2">
        <button type="button" aria-label="Previous year" disabled={j.active === 0} onClick={() => j.go(j.active - 1)} className="jr-btn jr-btn--dark"><Chevron dir={-1} /></button>
        <button type="button" aria-label="Next year" disabled={j.active === JOURNEY.length - 1} onClick={() => j.go(j.active + 1)} className="jr-btn jr-btn--dark"><Chevron dir={1} /></button>
      </div>
    </div>
  );
}

/* one row of the draft's projects table, as written: capacity and type, client, location, year */
function Spot({ y }: { y: JourneyYear }) {
  const s = y.spotlight;
  if (!s) return null;
  return (
    <div key={`s${y.year}`} className="jr-fade-in relative rounded-[18px] bg-black/35 p-5 pl-6 ring-1 ring-white/15 backdrop-blur-xl">
      <span aria-hidden="true" className="absolute inset-y-5 left-0 w-[2px] rounded-full bg-sun" />
      <p className="text-[1.02rem] font-semibold leading-snug text-white">{s.what}</p>
      <p className="mt-1.5 text-[0.86rem] font-medium text-white/85">{s.client}</p>
      <p className="mt-1 text-[0.8rem] text-white/60">{s.location}<span aria-hidden="true" className="mx-2 text-sun">·</span>{s.year}</p>
    </div>
  );
}

function Cinematic() {
  const j = useJourney();
  const { y, active, prev, root, entered, reduced } = j;
  usePointerDepth(root, reduced);
  return (
    <section id="journey" ref={root} aria-labelledby="tl-title" data-in={entered || undefined}
      className="jr jr-a relative isolate flex min-h-[clamp(720px,calc(100vh-76px),920px)] flex-col overflow-hidden bg-[#0262A6] text-white lg:h-[calc(100svh-var(--header-h))] lg:min-h-[600px] lg:[--jr-rail-h:clamp(118px,17vh,190px)]">
      {/* the photographs, natural colour */}
      <div aria-hidden="true" className="jr-par absolute -inset-[2.5%] -z-20">
        {JOURNEY.map((yy, i) => (
          <img key={yy.year} src={photoOf(yy).src} alt="" loading={i < 2 ? 'eager' : 'lazy'} decoding="async"
            className={`jr-photo absolute inset-0 h-full w-full object-cover ${i === active ? 'is-on' : i === prev ? 'is-prev' : ''}`} />
        ))}
      </div>
      {/* dark gradients only where text sits */}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(0,0,0,.66)_0%,rgba(0,0,0,.42)_32%,rgba(0,0,0,.08)_60%,rgba(0,0,0,0)_75%)] max-lg:bg-[linear-gradient(180deg,rgba(0,0,0,.55),rgba(0,0,0,.35)_50%,rgba(0,0,0,.6))]" />
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 -z-10 h-[42%] bg-[linear-gradient(0deg,rgba(0,0,0,.82)_0%,rgba(0,0,0,.45)_45%,rgba(0,0,0,0))]" />
      <div aria-hidden="true" className="absolute inset-x-0 top-0 -z-10 h-40 bg-[linear-gradient(180deg,rgba(0,0,0,.4),rgba(0,0,0,0))]" />

      <div className="wrap relative flex min-h-0 flex-1 flex-col pb-[clamp(14px,2vh,30px)] pt-6 lg:pt-[clamp(10px,2.4vh,28px)]">
        <div className="mt-[clamp(20px,3vw,44px)] flex flex-wrap items-end justify-between gap-6 lg:mt-[clamp(6px,1.6vh,24px)]">
          <div>
            <div className="text-[clamp(2.2rem,1.3rem+2.6vw,3.9rem)] lg:text-[min(clamp(2.2rem,1.3rem+2.6vw,3.9rem),6.4vh)]"><Heading /></div>
            <p className="jr-up mt-4 max-w-[52ch] lg:mt-[clamp(8px,1.4vh,16px)] text-[clamp(0.98rem,0.9rem+0.3vw,1.12rem)] leading-relaxed text-white/85">From one engineering team in Hyderabad to a clean energy group working across five countries.</p>
          </div>
          <div className="jr-up"><Arrows j={j} /></div>
        </div>

        <div className="mt-[clamp(28px,5vh,64px)] grid flex-1 items-end gap-8 lg:mt-[clamp(8px,2vh,32px)] lg:min-h-0 lg:grid-cols-[minmax(0,1fr)_340px]">
          {/* the chosen year */}
          <div className="jr-story max-w-[640px] self-center" aria-live="polite">
            <Odometer value={y.year} className={`num mt-4 font-bold tracking-[-0.045em] [font-size:clamp(3.6rem,2.4rem+3.4vw,6.2rem)] lg:mt-0 lg:[font-size:min(clamp(3.6rem,2.4rem+3.4vw,6.2rem),9.5vh)] ${y.state === 'next' ? 'text-sun' : 'text-white'}`} />
            <span aria-hidden="true" key={`r${y.year}`} className="jr-rule mt-4 block h-[2px] w-12 bg-sun lg:mt-[clamp(8px,1.4vh,16px)]" />
            <p key={y.year} className="mt-4 max-w-[34ch] text-[clamp(1.2rem,0.95rem+0.85vw,1.85rem)] lg:mt-[clamp(8px,1.4vh,16px)] lg:text-[min(clamp(1.2rem,0.95rem+0.85vw,1.85rem),3vh)] font-medium leading-[1.25] tracking-[-0.01em]">
              <MaskText text={y.headline ?? ''} />
            </p>
            <Link to="/know-us/" className="group mt-7 inline-flex items-center gap-3 lg:mt-[clamp(10px,2vh,28px)] text-[0.92rem] font-semibold text-white">
              <span className="grid h-10 w-10 place-items-center rounded-full bg-sun text-white transition-transform duration-500 group-hover:translate-x-1"><Chevron dir={1} /></span>
              <span className="link-u">Read our story</span>
            </Link>
          </div>
          {/* the spotlight and what the photograph shows */}
          <div className="jr-up flex flex-col gap-3 self-end max-lg:max-w-[420px]">
            <Spot y={y} />
          </div>
        </div>

        <div className="jr-up mt-[clamp(12px,2vh,24px)] lg:mt-[clamp(28px,4.4vh,44px)]"><GrowthRail j={j} /></div>
      </div>
    </section>
  );
}
