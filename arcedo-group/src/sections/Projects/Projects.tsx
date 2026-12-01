import { RevealHeading, Reveal } from '../../components/ui';
import { projects } from '../../data/projects';
import { assets } from '../../data/assets';
import { useReveal } from '../../hooks';
import { useScrollTo } from '../../components/motion/SmoothScroll';

/* clients in first-appearance order, with how many featured projects each */
const clients = projects.reduce<{ name: string; logo?: string; first: number; count: number }[]>((acc, p, i) => {
  const c = acc.find((x) => x.name === p.client);
  if (c) c.count++; else acc.push({ name: p.client, logo: p.logo, first: i, count: 1 });
  return acc;
}, []);

function ClientMark({ name, logo, size }: { name: string; logo?: string; size: 'sm' | 'lg' }) {
  return logo
    ? <img src={`/clients/${logo}.webp`} alt={name} loading="lazy" className={`w-auto object-contain mix-blend-multiply ${size === 'lg' ? 'h-[38px] max-w-[170px]' : 'h-[26px] max-w-[110px]'}`} />
    : <span className={`font-semibold leading-tight tracking-[-0.01em] text-ink ${size === 'lg' ? 'text-[1.15rem]' : 'text-[0.85rem]'}`}>{name}</span>;
}

function ProjectCard({ p, i }: { p: (typeof projects)[number]; i: number }) {
  const ref = useReveal<HTMLElement>({ threshold: 0.12 });
  const img = assets[p.image];
  const flip = i % 2 === 1;
  return (
    <article
      ref={ref}
      aria-labelledby={`pj-${p.id}`}
      className="relative overflow-hidden rounded-[26px] bg-white shadow-[0_-20px_60px_-40px_rgba(2,98,166,.45)] md:sticky"
      style={{ top: `calc(var(--header-h) + ${16 + i * 14}px)` }}
    >
      <div className={`grid md:min-h-[min(74vh,640px)] md:grid-cols-[1.45fr_1fr] ${flip ? 'md:[&>*:first-child]:order-2' : ''}`}>
        <div className="rv-mask relative min-h-[260px] overflow-hidden bg-navy">
          <img src={img.src} alt={img.alt} loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-navy/40 to-transparent" />
          <span className="label absolute left-5 top-5 rounded-full bg-white/90 px-3 py-1.5 text-[0.62rem] text-ink">{p.category}</span>
          {img.kind === 'stock' && <span className="absolute bottom-4 right-5 text-[0.7rem] text-white/80">Illustrative image</span>}
        </div>
        <div className="flex flex-col p-6 md:p-10">
          {/* client, given top billing */}
          <div className="mb-7 flex min-h-[56px] items-center justify-between gap-4 border-b border-line pb-5">
            <div className="min-w-0">
              <p className="label text-[0.64rem] text-ink-soft">Client</p>
              <div className="mt-2 flex min-h-[44px] items-center"><ClientMark name={p.client} logo={p.logo} size="lg" /></div>
            </div>
          </div>
          <p className="num text-[length:var(--t-stat)] font-bold leading-[0.95] tracking-[-0.03em] text-blue">{p.capacity}</p>
          <h3 id={`pj-${p.id}`} className="h3 mb-8 mt-4">{p.title}</h3>
          <dl className="mt-auto grid grid-cols-2 gap-x-6 gap-y-4 border-t border-line pt-6 text-[0.93rem]">
            <div className="col-span-2"><dt className="label text-[0.64rem] text-ink-soft">Location</dt><dd className="mt-1 font-semibold">{p.location}</dd></div>
            <div><dt className="label text-[0.64rem] text-ink-soft">Scope</dt><dd className="mt-1 font-semibold">{p.scope}</dd></div>
            <div><dt className="label text-[0.64rem] text-ink-soft">Date</dt><dd className="mt-1 font-semibold">{p.date ?? 'To be confirmed'}</dd></div>
          </dl>
        </div>
      </div>
    </article>
  );
}

export function Projects() {
  const scrollTo = useScrollTo();
  /* cards are sticky, so scroll to their in-flow anchor rather than the card itself */
  const goTo = (i: number) => {
    const a = document.getElementById(`pj-at-${i}`);
    if (!a) return;
    const header = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-h')) || 76;
    scrollTo(a.getBoundingClientRect().top + window.scrollY - header - 16 - i * 14);
  };
  return (
    <section id="projects" aria-labelledby="pj-title" className="bg-paper-2 py-[clamp(88px,11vw,170px)]">
      <div className="wrap">
        <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr] lg:items-end">
          <div>
            <RevealHeading id="pj-title" className="h2 uppercase" lines={['Real infrastructure.', <span className="text-sun">Measurable impact.</span>]} />
          </div>
          <Reveal className="lead max-w-[42ch] text-ink-soft lg:justify-self-end">
            Floating, ground-mount, rooftop, carport and storage projects, photographed on site.
          </Reveal>
        </div>
        {/* delivered for: one plate per client, jumps to their first featured project */}
        <Reveal className="mt-12">
          <div className="flex flex-col gap-4 border-y border-line py-5 md:flex-row md:items-center md:gap-8">
            <p className="label shrink-0 text-ink-soft">Delivered for</p>
            <ul className="-mx-[var(--gutter)] -my-3 flex gap-3 overflow-x-auto py-3 px-[var(--gutter)] [scrollbar-width:none] md:mx-0 md:flex-wrap md:px-0">
              {clients.map((c) => (
                <li key={c.name} className="shrink-0">
                  <button type="button" onClick={() => goTo(c.first)} aria-label={`${c.name}: ${c.count} featured project${c.count > 1 ? 's' : ''}`}
                    className="group relative flex h-[60px] items-center rounded-[14px] bg-white px-5 ring-1 ring-line transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_12px_30px_-18px_rgba(2,98,166,.45)] hover:ring-blue/40">
                    <span className="grayscale transition duration-300 group-hover:grayscale-0"><ClientMark name={c.name} logo={c.logo} size="sm" /></span>
                    {c.count > 1 && <span aria-hidden="true" className="absolute -right-2 -top-2 grid h-6 min-w-6 place-items-center rounded-full bg-sun px-1.5 text-[0.7rem] font-bold text-white">{c.count}</span>}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
        <div className="mt-10 space-y-6 md:space-y-10 [&>[data-a]+*]:!mt-0">
          {projects.map((p, i) => [<div key={'a' + p.id} id={`pj-at-${i}`} data-a aria-hidden="true" className="h-0" />, <ProjectCard key={p.id} p={p} i={i} />])}
        </div>
        <Reveal className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
          <p className="text-ink-soft">99 project credentials across India, the Middle East and Sri Lanka.</p>
          <a href="#portfolio" onClick={(e) => { e.preventDefault(); scrollTo('#portfolio', -10); }} className="group inline-flex items-center gap-2 text-[0.92rem] font-semibold text-ink">
            See every project <span aria-hidden="true" className="grid h-8 w-8 place-items-center rounded-full bg-sun text-white transition-transform duration-300 group-hover:translate-y-0.5">↓</span>
          </a>
        </Reveal>
      </div>
    </section>
  );
}
