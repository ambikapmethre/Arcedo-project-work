import { RevealHeading, Reveal } from '../../components/ui';
import { insights } from '../../data/content';
import { assets } from '../../data/assets';

export function Insights() {
  return (
    <section id="insights" aria-labelledby="in-title" className="brand-backdrop-light py-[clamp(88px,11vw,170px)]">
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <RevealHeading id="in-title" className="h2 uppercase" lines={['Perspectives on', <span className="text-sun">the energy transition.</span>]} />
          </div>
          <p className="label rounded-full border border-[var(--sun-text)] px-3 py-1.5 text-[var(--sun-text)]">Demo content · replace before launch</p>
        </div>

        <ul className="mt-14 grid gap-5 md:grid-cols-3">
          {insights.map((a, i) => (
            <Reveal as="li" key={a.title} delay={i * 110}>
              {/* image card: title on the photo; on hover the blue rises and the summary + link slide up */}
              <article tabIndex={0} className="group relative isolate block aspect-[4/5] overflow-hidden rounded-[22px] bg-navy text-white shadow-[0_24px_50px_-30px_rgba(2,98,166,.7)] outline-none focus-visible:ring-4 focus-visible:ring-sun/60 md:aspect-[3/4]" style={{ '--r': '22px' } as React.CSSProperties}>
                <img src={assets[a.image].src} alt="" loading="lazy" className="absolute inset-0 -z-10 h-full w-full object-cover transition-transform duration-[1400ms] ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.07] group-focus-visible:scale-[1.07]" />
                {/* base gradient for the title, plus a stronger brand-blue wash that rises on hover */}
                <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(2,98,166,0)_35%,rgba(2,98,166,.55)_62%,rgba(2,98,166,.92)_100%)]" />
                <div aria-hidden="true" className="absolute inset-0 -z-10 translate-y-full bg-[linear-gradient(180deg,rgba(29,117,185,.15)_0%,rgba(2,98,166,.88)_55%,rgba(2,98,166,.96)_100%)] transition-transform duration-700 ease-[cubic-bezier(.16,1,.3,1)] group-hover:translate-y-0 group-focus-visible:translate-y-0 [@media(hover:none)]:translate-y-[40%]" />
                <span aria-hidden="true" className="dash-frame is-in opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-focus-visible:opacity-100" />

                <div className="absolute left-6 right-6 top-6 z-[3] flex items-center justify-between">
                  <span className="rounded-full bg-white/95 px-3 py-1.5 text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-ink">{a.tag}</span>
                  <span className="rounded-full bg-sun/95 px-2.5 py-1 text-[0.62rem] font-semibold uppercase tracking-[0.12em] text-white">Sample</span>
                </div>

                <div className="absolute inset-x-0 bottom-0 z-[3] p-6 md:p-7">
                  <h3 className="text-[clamp(1.2rem,1rem+0.6vw,1.45rem)] font-bold leading-snug tracking-tight transition-transform duration-700 ease-[cubic-bezier(.16,1,.3,1)]">{a.title}</h3>
                  {/* reveal: grid-rows 0fr → 1fr keeps the height animation smooth */}
                  <div className="grid grid-rows-[0fr] transition-[grid-template-rows] duration-700 ease-[cubic-bezier(.16,1,.3,1)] group-hover:grid-rows-[1fr] group-focus-visible:grid-rows-[1fr] [@media(hover:none)]:grid-rows-[1fr]">
                    <div className="overflow-hidden">
                      <p className="pt-3 text-[0.92rem] leading-relaxed text-white/85 opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-hover:delay-150 group-focus-visible:opacity-100 [@media(hover:none)]:opacity-100">{a.text}</p>
                      <span className="mt-5 inline-flex items-center gap-2.5 text-[0.85rem] font-semibold text-white opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-hover:delay-200 group-focus-visible:opacity-100 [@media(hover:none)]:opacity-100">
                        Read article
                        <span aria-hidden="true" className="grid h-8 w-8 place-items-center rounded-full bg-sun transition-transform duration-500 group-hover:translate-x-1">
                          <svg viewBox="0 0 16 16" className="h-3.5 w-3.5"><path d="M3 8h9M8.5 4.5 12 8l-3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
                        </span>
                      </span>
                    </div>
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
