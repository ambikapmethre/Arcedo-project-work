import { useEffect, useState } from 'react';
import { BatteryCharging, Briefcase, Check, Sun, type LucideIcon } from 'lucide-react';
import { useReveal } from '../../hooks';
import { RevealHeading, Button } from '../../components/ui';
import { CurveCrest } from '../../components/motion/CurveCrest';
import { InkText } from '../../components/motion/InkText';
import { solutions } from '../../data/content';
import { assets } from '../../data/assets';
import { SOLUTION_EVT, onEvt } from '../../utils/events';
import { useScrollTo } from '../../components/motion/SmoothScroll';

const groups = ['Build', 'Store & run', 'Advise & finance'] as const;
const GROUP_ICON: Record<(typeof groups)[number], LucideIcon> = { Build: Sun, 'Store & run': BatteryCharging, 'Advise & finance': Briefcase };
const hoverOk = () => window.matchMedia('(hover:hover)').matches;

export function Solutions() {
  const [id, setId] = useState(solutions[0].id);
  const [prev, setPrev] = useState<string | null>(null);
  const scrollTo = useScrollTo();
  const sec = useReveal<HTMLElement>({ threshold: 0.05 });
  const s = solutions.find((x) => x.id === id)!;

  const pick = (next: string) => { if (next === id) return; setPrev(id); setId(next); };
  useEffect(() => onEvt(SOLUTION_EVT, pick));

  const img = assets[s.image];
  const prevImg = prev ? assets[solutions.find((x) => x.id === prev)!.image] : null;

  return (
    <section ref={sec} id="solutions" aria-labelledby="sol-title" className="brand-backdrop-light relative py-[clamp(88px,11vw,170px)]">
      <CurveCrest color="var(--paper)" />
      <div className="wrap">
        <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr] lg:items-end">
          <div>
            <RevealHeading id="sol-title" className="h2 uppercase" lines={['Complex energy challenges.', <span className="text-sun">Engineered solutions.</span>]} />
          </div>
          <InkText className="lead max-w-[42ch] text-ink lg:justify-self-end" text="11 services across the project lifecycle: build it, store and run it, and plan and finance it." />
        </div>

        <div className="mt-14 grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.55fr)] lg:gap-14">
          {/* navigation list */}
          {/* navigation: 3 main groups; the open one reveals its services */}
          <div className="order-2 border-t border-line lg:order-1 lg:self-start">
            {groups.map((g) => {
              const items = solutions.filter((x) => x.group === g);
              const open = s.group === g;
              const openGroup = () => { if (!open) pick(items[0].id); };
              return (
                <div key={g} className="border-b border-line" onMouseEnter={() => hoverOk() && openGroup()}>
                  <button
                    type="button" aria-expanded={open} aria-controls={`sol-g-${g}`} onClick={openGroup}
                    className={`flex w-full items-center justify-between gap-4 py-[clamp(18px,2.2vw,26px)] text-left transition-colors duration-300 ${open ? 'text-ink' : 'text-ink/40 hover:text-ink'}`}
                  >
                    <span className="flex items-center gap-4">
                      {(() => { const Icon = GROUP_ICON[g]; return (
                        <span aria-hidden="true" className={`grid h-11 w-11 shrink-0 place-items-center rounded-full transition-all duration-500 ${open ? 'bg-sun text-white shadow-[0_0_0_5px_rgba(254,151,50,.18)]' : 'bg-white text-blue ring-1 ring-blue/20'}`}><Icon size={20} strokeWidth={1.9} /></span>
                      ); })()}
                      <span className="text-[clamp(1.4rem,1.1rem+0.9vw,2rem)] font-semibold leading-none tracking-[-0.02em]">{g}</span>
                    </span>
                    <span className="flex items-center gap-4">
                      <span className="hidden text-[0.8rem] font-medium text-ink-soft sm:inline">{items.length} services</span>
                      <span aria-hidden="true" className={`relative grid h-9 w-9 place-items-center rounded-full transition-colors duration-300 ${open ? 'bg-sun text-white' : 'bg-ink/5 text-ink'}`}>
                        <span className="absolute h-[1.5px] w-3 bg-current" />
                        <span className={`absolute h-3 w-[1.5px] bg-current transition-transform duration-500 ${open ? 'scale-y-0' : 'scale-y-100'}`} />
                      </span>
                    </span>
                  </button>
                  <div id={`sol-g-${g}`} className={`grid transition-[grid-template-rows] duration-500 ease-[cubic-bezier(.19,1,.22,1)] ${open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
                    <ul className="overflow-hidden">
                      {items.map((x, i) => {
                        const on = x.id === id;
                        return (
                          <li key={x.id} className={`transition-all duration-500 ${open ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0'}`} style={{ transitionDelay: open ? `${80 + i * 50}ms` : '0ms' }}>
                            <button
                              type="button" aria-pressed={on} tabIndex={open ? 0 : -1} onClick={() => pick(x.id)} onMouseEnter={() => hoverOk() && pick(x.id)}
                              className={`flex w-full items-center gap-3 py-2 pl-[60px] text-left text-[1rem] font-medium transition-colors duration-300 ${on ? 'text-ink' : 'text-ink/50 hover:text-ink'}`}
                            >
                              <span className={`h-px transition-all duration-500 ${on ? 'w-6 bg-sun' : 'w-3 bg-ink/25'}`} aria-hidden="true" />
                              {x.name}
                            </button>
                          </li>
                        );
                      })}
                      <li aria-hidden="true" className="h-5" />
                    </ul>
                  </div>
                </div>
              );
            })}
          </div>

          {/* principal visual */}
          <div className="order-1 lg:sticky lg:top-[calc(var(--header-h)+24px)] lg:order-2 lg:self-start">
            <div className="relative aspect-[4/3] overflow-hidden rounded-[22px] bg-navy shadow-[0_30px_60px_-30px_rgba(2,98,166,.55)] lg:aspect-[16/11]">
              <span aria-hidden="true" className="dash-frame" />
              {prevImg && <img src={prevImg.src} alt="" className="absolute inset-0 h-full w-full object-cover" />}
              <img key={id} src={img.src} alt={img.alt} className="absolute inset-0 h-full w-full animate-[wipeIn_1s_var(--ease-io)_both] object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-navy/90 via-navy/20 to-transparent" />
              <div className="absolute left-7 top-7 z-[3] flex gap-2">
                <span className="label rounded-full bg-white/90 px-3 py-1.5 text-[0.62rem] text-ink">{s.group}</span>
                {img.kind === 'stock' && <span className="label rounded-full bg-navy/70 px-3 py-1.5 text-[0.62rem] text-white/80">Placeholder image</span>}
              </div>
              <div key={'t' + id} className="absolute inset-x-0 bottom-0 z-[3] p-7 text-white md:p-10">
                <h3 className="h3 animate-[panelIn_.8s_.05s_var(--ease)_both]">{s.name}</h3>
                <p className="mt-3 max-w-[52ch] animate-[panelIn_.8s_.1s_var(--ease)_both] text-white/80">{s.text}</p>
              </div>
            </div>
            {/* key points: 3 equal tiles, then a single call to action */}
            <div key={'f' + id} className="mt-5">
              <ul className={`grid gap-3 ${s.facts.length >= 3 ? 'sm:grid-cols-3' : 'sm:grid-cols-2'}`}>
                {s.facts.map((f, i) => (
                  <li key={f} className="flex items-center gap-3.5 rounded-[18px] border-[1.5px] border-dashed border-blue/35 bg-white/90 px-4 py-3.5 backdrop-blur-sm transition-colors duration-300 hover:border-sun sm:flex-col sm:items-start sm:gap-4 sm:p-5 animate-[panelIn_.7s_var(--ease)_both]" style={{ animationDelay: `${120 + i * 70}ms` }}>
                    <span className="ppt-badge h-9 w-9" aria-hidden="true"><Check size={17} strokeWidth={2.6} /></span>
                    <span className="text-[0.95rem] font-medium leading-snug text-ink">{f}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-5">
                <p className="text-[0.95rem] text-ink-soft">Planning a <span className="font-semibold text-ink">{s.name.toLowerCase().replace(/^c&i/, 'C&I').replace(/\bppa\b/, 'PPA').replace(/\bev\b/, 'EV')}</span> project?</p>
                <Button href="#contact" variant="ink" onClick={(e) => { e.preventDefault(); scrollTo('#contact'); }}>Discuss this solution</Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
