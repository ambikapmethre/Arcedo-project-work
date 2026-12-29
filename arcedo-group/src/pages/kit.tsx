import { useId, useState, type ReactNode } from 'react';
import { ChevronDown, Mail, Phone } from 'lucide-react';
import { Arrow, Reveal, RevealHeading } from '../components/ui';
import { Link } from '../router';
import { assets, posOf, type AssetKey } from '../data/assets';
import { contact } from '../data/content';
import { REGIONS, sendLead, type LeadResult, type Region } from '../data/lead';

/* =========================================================================================
 * Building blocks for the inner pages (sitemap: Know Us, Business Solutions, Credentials,
 * News and Events, Contact Us). Brand palette only; headings carry the orange accent.
 * ========================================================================================= */

export type Cta = { label: string; to: string };

/** A button that routes inside the site, or opens mail, phone and external links. */
export function CtaButton({ to, children, variant = 'sun' }: { to: string; children: ReactNode; variant?: 'sun' | 'ghost' | 'ink' }) {
  const v = variant === 'ghost' ? ' btn--ghost' : variant === 'ink' ? ' btn--ink' : '';
  const ext = /^https?:/.test(to);
  return (
    <Link to={to} className={`btn${v}`} {...(ext ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
      <span>{children}</span>
      <Arrow />
    </Link>
  );
}

/** Page opening: real Arcedo photograph under a brand-blue grade, breadcrumb, title, lead, actions and key facts. */
export function PageHero({ crumbs, title, accent, lead, ctas = [], facts, image, caption, note }: {
  crumbs: { label: string; to?: string }[]; title: string; accent?: string; lead: string; ctas?: Cta[]; facts?: string; image: AssetKey; caption?: string; note?: string;
}) {
  const a = assets[image];
  return (
    <section className="relative isolate overflow-hidden bg-navy text-white" aria-labelledby="page-title">
      <img src={a.src} alt="" className={`pg-kb absolute inset-0 -z-20 h-full w-full object-cover${posOf(image) ? ` ${posOf(image)}` : ''}`} />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(100deg,rgba(2,98,166,.95)_0%,rgba(2,98,166,.82)_42%,rgba(2,98,166,.35)_100%)]" />
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 -z-10 h-1/2 bg-[linear-gradient(0deg,rgba(2,98,166,.85),transparent)]" />
      <div className="wrap flex min-h-[min(88svh,760px)] flex-col justify-end pb-[clamp(36px,6vh,64px)] pt-[calc(var(--header-h)+48px)]">
        <nav aria-label="Breadcrumb" className="rv is-in mb-6 text-[0.85rem] text-white/75">
          <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
            {crumbs.map((c, i) => (
              <li key={c.label} className="flex items-center gap-2">
                {i > 0 && <span aria-hidden="true" className="text-sun">/</span>}
                {c.to ? <Link to={c.to} className="link-u">{c.label}</Link> : <span aria-current="page" className="text-white">{c.label}</span>}
              </li>
            ))}
          </ol>
        </nav>
        {note && <p className="mb-4 w-fit rounded-full border border-sun/70 px-3 py-1 text-[0.75rem] font-semibold text-sun">{note}</p>}
        <RevealHeading as="h1" id="page-title" className="h-display max-w-[20ch]" lines={accent ? [title, <span className="text-sun">{accent}</span>] : [title]} />
        <Reveal delay={250}><p className="lead mt-6 max-w-[60ch] text-white/90">{lead}</p></Reveal>
        {ctas.length > 0 && (
          <Reveal delay={400} className="mt-8 flex flex-wrap gap-3">
            {ctas.map((c, i) => <CtaButton key={c.label} to={c.to} variant={i ? 'ghost' : 'sun'}>{c.label}</CtaButton>)}
          </Reveal>
        )}
        {(facts || caption) && (
          <Reveal delay={550} className="mt-10 flex flex-col gap-3 border-t border-white/20 pt-5 text-[0.9rem] md:flex-row md:items-end md:justify-between">
            {facts && <p className="font-semibold text-white">{facts}</p>}
            <p className="text-[0.75rem] text-white/70 md:max-w-[44ch] md:text-right">{caption ?? a.alt}</p>
          </Reveal>
        )}
      </div>
    </section>
  );
}

type Tone = 'paper' | 'white' | 'blue';
const toneCls: Record<Tone, string> = { paper: 'bg-paper text-ink', white: 'bg-white text-ink', blue: 'brand-backdrop text-white' };

/** A page section with an H2 (orange accent on the second part) and an optional intro. */
export function Section({ id, title, accent, intro, tone = 'paper', children, aside }: { id?: string; title: string; accent?: string; intro?: ReactNode; tone?: Tone; children?: ReactNode; aside?: ReactNode }) {
  const hid = `${id ?? `${title} ${accent ?? ''}`.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-')}-title`;
  return (
    <section id={id} aria-labelledby={hid} className={`relative py-[clamp(64px,8vw,120px)] ${toneCls[tone]}`}>
      <div className="wrap">
        <div className={`grid gap-6 ${aside ? 'lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)] lg:items-end lg:gap-16' : ''}`}>
          <div>
            <RevealHeading id={hid} className="h2 max-w-[24ch]" lines={[<>{title}{title && accent ? ' ' : ''}{accent && <span className="text-sun">{accent}</span>}</>]} />
            {intro && <Reveal delay={150}><div className={`lead mt-5 max-w-[64ch] ${tone === 'blue' ? 'text-white/85' : 'text-ink-soft'}`}>{intro}</div></Reveal>}
          </div>
          {aside}
        </div>
        {children && <div className="mt-[clamp(32px,4vw,56px)]">{children}</div>}
      </div>
    </section>
  );
}

export type Card = { title?: string; text?: ReactNode; to?: string; link?: string; logo?: string; kicker?: string; points?: string[] };
/** Cards in a grid; each can carry a logo, a kicker and a link. */
export function Cards({ items, cols = 3, tone = 'paper' }: { items: Card[]; cols?: 2 | 3 | 4; tone?: Tone }) {
  const g = cols === 2 ? 'md:grid-cols-2' : cols === 4 ? 'md:grid-cols-2 xl:grid-cols-4' : 'md:grid-cols-2 xl:grid-cols-3';
  const dark = tone === 'blue';
  return (
    <ul className={`grid gap-4 ${g}`}>
      {items.map((c, i) => (
        <Reveal as="li" key={c.title ?? i} delay={(i % 4) * 80}
          className={`group relative flex flex-col rounded-[22px] p-[clamp(22px,2.2vw,30px)] transition-[transform,box-shadow] duration-500 hover:-translate-y-1 ${dark ? 'bg-white/[0.08] ring-1 ring-white/15 hover:ring-sun/60' : 'bg-white ring-1 ring-[rgba(153,192,249,.55)] hover:shadow-[0_30px_60px_-34px_rgba(2,98,166,.45)]'}`}>
          <span aria-hidden="true" className="absolute left-[clamp(22px,2.2vw,30px)] top-0 h-[3px] w-10 rounded-b bg-sun transition-[width] duration-500 group-hover:w-20" />
          {c.logo && <img src={c.logo} alt="" className="mb-5 h-10 w-auto self-start object-contain" loading="lazy" />}
          {c.kicker && <p className={`mb-2 text-[0.78rem] font-semibold ${dark ? 'text-sun' : 'text-[var(--sun-text)]'}`}>{c.kicker}</p>}
          {c.title && <h3 className="h3">{c.title}</h3>}
          {c.text && <p className={`${c.title ? 'mt-3 ' : ''}text-[0.97rem] leading-relaxed ${dark ? 'text-white/80' : 'text-ink-soft'}`}>{c.text}</p>}
          {c.points && <ul className={`mt-4 space-y-2 text-[0.93rem] ${dark ? 'text-white/85' : 'text-ink'}`}>{c.points.map((p) => <li key={p} className="flex gap-3"><span aria-hidden="true" className="mt-[0.6em] h-1.5 w-1.5 shrink-0 rounded-full bg-sun" />{p}</li>)}</ul>}
          {c.to && (
            <Link to={c.to} className={`mt-auto inline-flex items-center gap-2 pt-6 text-[0.92rem] font-semibold after:absolute after:inset-0 after:rounded-[22px] after:content-[''] ${dark ? 'text-white' : 'text-blue-deep'}`}>
              <span className="link-u">{c.link ?? 'Learn more'}</span><span aria-hidden="true" className="text-sun transition-transform duration-300 group-hover:translate-x-1">→</span>
            </Link>
          )}
        </Reveal>
      ))}
    </ul>
  );
}

/** Numbered steps on a line of light. */
export function Steps({ items, tone = 'paper' }: { items: { title: string; text: string }[]; tone?: Tone }) {
  const dark = tone === 'blue';
  const cols = items.length === 5 ? 'lg:grid-cols-5' : items.length === 3 ? 'lg:grid-cols-3' : 'lg:grid-cols-4';
  return (
    <ol className={`relative grid gap-8 md:grid-cols-2 ${cols}`}>
      <span aria-hidden="true" className={`absolute left-0 right-0 top-[22px] hidden h-[2px] lg:block ${dark ? 'bg-white/20' : 'bg-[rgba(153,192,249,.7)]'}`} />
      {items.map((s, i) => (
        <Reveal as="li" key={s.title} delay={i * 110} className="relative">
          <span className="num relative grid h-11 w-11 place-items-center rounded-full bg-sun text-[0.95rem] font-bold text-white shadow-[0_0_0_6px_rgba(254,151,50,.18)]">{String(i + 1).padStart(2, '0')}</span>
          <h3 className="h3 mt-5">{s.title}</h3>
          <p className={`mt-2 text-[0.96rem] leading-relaxed ${dark ? 'text-white/80' : 'text-ink-soft'}`}>{s.text}</p>
        </Reveal>
      ))}
    </ol>
  );
}

/** Key figures. */
export function Figures({ items, source, tone = 'blue' }: { items: { value: string; label: string }[]; source?: string; tone?: Tone }) {
  const dark = tone === 'blue';
  return (
    <div>
      <dl className={`grid grid-cols-2 gap-px overflow-hidden rounded-[22px] md:grid-cols-3 ${items.length > 4 ? 'xl:grid-cols-6' : 'xl:grid-cols-4'} ${dark ? 'bg-white/15' : 'bg-[rgba(153,192,249,.6)]'}`}>
        {items.map((f, i) => (
          <Reveal key={f.label} delay={i * 70} className={`flex flex-col-reverse justify-end p-[clamp(18px,2vw,28px)] ${dark ? 'bg-[#0262a6]' : 'bg-white'}`}>
            <dt className={`mt-2 text-[0.9rem] ${dark ? 'text-white/80' : 'text-ink-soft'}`}>{f.label}</dt>
            <dd className={`num text-[clamp(2rem,1.4rem+1.6vw,3rem)] font-bold leading-none tracking-[-0.03em] ${dark ? 'text-white' : 'text-ink'}`}>{f.value}</dd>
          </Reveal>
        ))}
      </dl>
      {source && <p className={`mt-3 text-[0.78rem] ${dark ? 'text-white/60' : 'text-ink-soft'}`}>{source}</p>}
    </div>
  );
}

/** A data table that scrolls sideways on phones. */
export function Table({ head, rows, caption }: { head: string[]; rows: ReactNode[][]; caption?: string }) {
  return (
    <Reveal className="kt overflow-x-auto rounded-[22px] bg-white ring-1 ring-[rgba(153,192,249,.6)]">
      <table className="w-full border-collapse text-left text-[0.95rem] sm:min-w-[640px]">
        {caption && <caption className="sr-only">{caption}</caption>}
        <thead>
          <tr className="bg-[#0262a6] text-white">{head.map((h) => <th key={h} scope="col" className="px-5 py-4 text-[0.82rem] font-semibold">{h}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-t border-[rgba(153,192,249,.5)] transition-colors hover:bg-paper">
              {r.map((c, j) => j === 0 ? <th key={j} scope="row" className="px-5 py-4 align-top font-semibold text-ink">{c}</th> : <td key={j} data-label={head[j]} data-empty={c === '' || c == null ? '' : undefined} className="px-5 py-4 align-top text-ink-soft">{c}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </Reveal>
  );
}

/** Frequently asked questions, one open at a time. */
export function Faq({ items }: { items: { q: string; a: ReactNode }[] }) {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <ul className="divide-y divide-[rgba(153,192,249,.6)] rounded-[22px] bg-white px-[clamp(18px,2.4vw,36px)] ring-1 ring-[rgba(153,192,249,.6)]">
      {items.map((f, i) => {
        const on = open === i;
        return (
          <li key={f.q}>
            <h3>
              <button type="button" aria-expanded={on} aria-controls={`faq-${i}`} onClick={() => setOpen(on ? null : i)}
                className="flex w-full items-center justify-between gap-6 py-5 text-left text-[1.05rem] font-semibold text-ink">
                {f.q}
                <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full transition-colors ${on ? 'bg-sun text-white' : 'bg-paper text-ink'}`}><ChevronDown size={18} className={`transition-transform duration-300 ${on ? 'rotate-180' : ''}`} aria-hidden="true" /></span>
              </button>
            </h3>
            <div id={`faq-${i}`} className={`grid transition-[grid-template-rows] duration-500 ease-out ${on ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
              <div className="overflow-hidden"><p className="max-w-[72ch] pb-6 text-[0.98rem] leading-relaxed text-ink-soft">{f.a}</p></div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

/** Year list (journey, awards, news): cards along a line of light on wide screens, a vertical rail when narrow (layout="list"). */
export function YearList({ items, tone = 'paper', layout = 'grid' }: { items: { year: string; tag?: string; text: ReactNode; future?: boolean }[]; tone?: Tone; layout?: 'grid' | 'list' }) {
  const dark = tone === 'blue';
  const dot = (f?: boolean) => `h-4 w-4 rounded-full border-2 ${f ? 'border-dashed border-sun bg-transparent' : 'border-sun bg-sun'} shadow-[0_0_0_5px_rgba(254,151,50,.15)]`;
  const year = (m: { year: string; future?: boolean }) => `num text-[1.6rem] font-bold leading-none tracking-[-0.02em] ${m.future ? 'text-sun' : dark ? 'text-white' : 'text-ink'}`;
  const tag = `text-[0.78rem] font-semibold ${dark ? 'text-sun' : 'text-[var(--sun-text)]'}`;
  if (layout === 'list') return (
    <ol className={`relative border-l-2 pl-8 ${dark ? 'border-white/20' : 'border-[rgba(153,192,249,.8)]'}`}>
      {items.map((m, i) => (
        <Reveal as="li" key={`${m.year}-${i}`} delay={(i % 6) * 60} className="relative pb-7 last:pb-0">
          <span aria-hidden="true" className={`absolute -left-[41px] top-1 ${dot(m.future)}`} />
          <p className="flex flex-wrap items-baseline gap-x-3"><span className={year(m)}>{m.year}</span>{m.tag && <span className={tag}>{m.tag}</span>}</p>
          <p className={`mt-2 max-w-[70ch] text-[1rem] leading-relaxed ${dark ? 'text-white/85' : 'text-ink-soft'}`}>{m.text}</p>
        </Reveal>
      ))}
    </ol>
  );
  return (
    <ol className="relative grid gap-x-5 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
      {items.map((m, i) => (
        <Reveal as="li" key={`${m.year}-${i}`} delay={(i % 4) * 90} className="relative pt-8">
          <span aria-hidden="true" className={`absolute left-0 right-[-1.25rem] top-[7px] h-[2px] ${m.future ? '[background:repeating-linear-gradient(90deg,rgba(254,151,50,.8)_0_5px,transparent_5px_10px)]' : dark ? 'bg-white/25' : 'bg-[rgba(153,192,249,.8)]'}`} />
          <span aria-hidden="true" className={`absolute left-0 top-0 ${dot(m.future)}`} />
          <p className="flex flex-wrap items-baseline gap-x-3"><span className={year(m)}>{m.year}</span>{m.tag && <span className={tag}>{m.tag}</span>}</p>
          <p className={`mt-3 max-w-[40ch] text-[0.98rem] leading-relaxed ${dark ? 'text-white/85' : 'text-ink-soft'}`}>{m.text}</p>
        </Reveal>
      ))}
    </ol>
  );
}

/** Text beside a real photograph. */
export function Split({ image, caption, children, flip }: { image?: AssetKey; caption?: string; children: ReactNode; flip?: boolean }) {
  if (!image) return <Reveal className="max-w-[68ch] space-y-4 text-[1.02rem] leading-relaxed text-ink-soft">{children}</Reveal>;
  const a = assets[image];
  return (
    <div className={`grid items-center gap-[clamp(28px,4vw,64px)] lg:grid-cols-2 ${flip ? 'lg:[&>figure]:order-2' : ''}`}>
      <figure>
        <Reveal><div className="rv-mask overflow-hidden rounded-[24px]"><img src={a.src} alt={a.alt} loading="lazy" className="aspect-[4/3] w-full object-cover" /></div></Reveal>
        <figcaption className="mt-3 text-[0.78rem] text-ink-soft">{caption ?? a.alt}</figcaption>
      </figure>
      <Reveal className="space-y-4 text-[1.02rem] leading-relaxed text-ink-soft">{children}</Reveal>
    </div>
  );
}

/** Small call-out line with a link or email. */
export function Callout({ children, tone = 'paper' }: { children: ReactNode; tone?: Tone }) {
  return (
    <Reveal className={`mt-8 flex items-start gap-4 rounded-[18px] p-5 text-[0.98rem] leading-relaxed ${tone === 'blue' ? 'bg-white/10 text-white/90' : 'bg-[rgba(254,151,50,.1)] text-ink'}`}>
      <span aria-hidden="true" className="mt-1 h-5 w-1 shrink-0 rounded bg-sun" />
      <div>{children}</div>
    </Reveal>
  );
}

/* ---------------------------------------------------------------------------------------
 * Inquiry form (every page ends with it, as in the draft). There is no form service yet,
 * so sending opens the visitor's email app with the inquiry written out to info@arcedo.net.
 * --------------------------------------------------------------------------------------- */
export const NEEDS = ['Solar EPC (commercial or utility)', 'Engineering consultancy', 'Operations and maintenance', 'Energy storage', 'Clean power purchase (PPA)', 'EV charging or franchise', 'Microgrid', 'Residential solar (India)', 'Recycling', 'Careers or other'];

/** India / Middle East / USA: which team the inquiry goes to. A row of three radio buttons drawn as a switch. */
export function RegionSwitch({ value, onChange, dark = false, compact = false, className = '' }: { value: Region; onChange: (r: Region) => void; dark?: boolean; compact?: boolean; className?: string }) {
  const uid = useId();
  const pills = (pad: string, cell = 'relative') => REGIONS.map((r) => (
    <label key={r} className={cell}>
      <input type="radio" name="region" value={r} checked={value === r} onChange={() => onChange(r)} className="peer sr-only" />
      <span className={`block cursor-pointer whitespace-nowrap rounded-full text-center font-semibold transition-colors duration-300 peer-checked:bg-sun peer-checked:text-blue-deep peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-sun ${pad} ${dark ? 'text-white/80 hover:text-white' : 'text-blue-deep/75 hover:text-blue-deep'}`}>{r}</span>
    </label>
  ));
  /* compact: the label beside the switch, one line high (the home page form) */
  if (compact) return (
    <div role="radiogroup" aria-labelledby={`${uid}-l`} className={`flex items-center gap-3 ${className}`}>
      <span id={`${uid}-l`} className={`whitespace-nowrap text-[0.8rem] font-semibold ${dark ? 'text-white/80' : 'text-blue-deep/70'}`}>Your region</span>
      <div className={`flex min-w-0 flex-1 gap-0.5 rounded-full p-[3px] sm:flex-none ${dark ? 'bg-white/10 ring-1 ring-white/25' : 'bg-white ring-1 ring-[rgba(153,192,249,.9)]'}`}>{pills('px-2.5 py-1.5 text-[0.8rem] sm:px-3', 'relative flex-auto')}</div>
    </div>
  );
  return (
    <fieldset className={className}>
      <legend className={`text-[0.88rem] font-semibold ${dark ? 'text-white' : 'text-ink'}`}>Your region</legend>
      <div className={`mt-1.5 grid grid-cols-3 gap-1 rounded-full p-1 ${dark ? 'bg-white/10 ring-1 ring-white/25' : 'bg-white ring-1 ring-[rgba(153,192,249,.9)]'}`}>{pills('px-2 py-2 text-[0.86rem]')}</div>
    </fieldset>
  );
}

/** A hidden field that only bots fill in; the endpoint drops any lead that has it. */
export function SpamTrap() {
  return <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] h-px w-px opacity-0" />;
}

export function InquiryForm({ dark = false }: { dark?: boolean }) {
  const [err, setErr] = useState<Record<string, boolean>>({});
  const [region, setRegion] = useState<Region>('India');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<LeadResult | null>(null);
  const field = `mt-1.5 w-full rounded-xl border px-4 py-3 text-[0.97rem] outline-none transition-colors focus:border-sun ${dark ? 'border-white/25 bg-white/10 text-white placeholder:text-white/50' : 'border-[rgba(153,192,249,.9)] bg-white text-ink'}`;
  const lab = `block text-[0.88rem] font-semibold ${dark ? 'text-white' : 'text-ink'}`;
  const hint = (k: string, t: string) => err[k] && <span className="mt-1 block text-[0.8rem] font-semibold text-sun" role="alert">{t}</span>;

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (busy) return;
    const d = new FormData(e.currentTarget);
    const v = (k: string) => String(d.get(k) ?? '').trim();
    const bad = { name: !v('name'), org: !v('org'), email: !/^\S+@\S+\.\S+$/.test(v('email')), need: !v('need') };
    setErr(bad);
    if (Object.values(bad).some(Boolean)) return;
    const fields = { region, name: v('name'), org: v('org'), email: v('email'), phone: v('phone'), need: v('need'), msg: v('msg'), website: v('website') };
    const body = [`Region: ${region}`, `Name: ${v('name')}`, `Company or organization: ${v('org')}`, `Work email: ${v('email')}`, v('phone') && `Phone: ${v('phone')}`, `What I need: ${v('need')}`, v('msg') && `\nProject: ${v('msg')}`].filter(Boolean).join('\n');
    setBusy(true);
    const r = await sendLead('inquiry', fields, { subject: `Inquiry (${region}): ${v('need')}`, body });
    setBusy(false);
    setResult(r);
  };

  if (result && result.status !== 'failed') return (
    <div className={`rounded-[22px] p-8 ${dark ? 'bg-white/10' : 'bg-white ring-1 ring-[rgba(153,192,249,.6)]'}`} role="status">
      {result.status === 'sent' ? (
        <>
          <p className={`h3 ${dark ? 'text-white' : 'text-ink'}`}>Thank you. We have your inquiry.</p>
          <p className={`mt-3 ${dark ? 'text-white/80' : 'text-ink-soft'}`}>The right team in our group will reply within one working day. In a hurry? Call <a className="font-semibold underline" href={contact.phoneHref}>{contact.phone}</a>.</p>
        </>
      ) : (
        <>
          <p className={`h3 ${dark ? 'text-white' : 'text-ink'}`}>Your email is ready to send.</p>
          <p className={`mt-3 ${dark ? 'text-white/80' : 'text-ink-soft'}`}>We have opened your email app with your inquiry written out to {contact.email}. Press send there and the right team in our group will contact you. In a hurry? Call <a className="font-semibold underline" href={contact.phoneHref}>{contact.phone}</a>.</p>
          <button type="button" onClick={() => setResult(null)} className="link-u mt-5 font-semibold text-sun">Edit my inquiry</button>
        </>
      )}
    </div>
  );

  return (
    <form noValidate onSubmit={submit} className={`relative grid gap-4 rounded-[22px] p-[clamp(20px,2.4vw,32px)] sm:grid-cols-2 ${dark ? 'bg-white/[0.08] ring-1 ring-white/15 backdrop-blur' : 'bg-white ring-1 ring-[rgba(153,192,249,.6)] shadow-[0_30px_60px_-40px_rgba(2,98,166,.5)]'}`}>
      <SpamTrap />
      <RegionSwitch value={region} onChange={setRegion} dark={dark} className="sm:col-span-2" />
      <label className={lab}>Your name<input name="name" autoComplete="name" className={field} aria-invalid={!!err.name} />{hint('name', 'Enter your name so we know who to ask for.')}</label>
      <label className={lab}>Company or organization<input name="org" autoComplete="organization" className={field} aria-invalid={!!err.org} />{hint('org', 'Enter your company or organization name.')}</label>
      <label className={lab}>Work email<input name="email" type="email" autoComplete="email" className={field} aria-invalid={!!err.email} />{hint('email', 'Enter an email address we can reply to.')}</label>
      <label className={lab}>Phone, with country code <span className="font-normal opacity-75">(optional)</span><input name="phone" type="tel" autoComplete="tel" className={field} /></label>
      <label className={`${lab} sm:col-span-2`}>What do you need?
        <select name="need" defaultValue="" className={`${field} ${dark ? '[&>option]:text-ink' : ''}`} aria-invalid={!!err.need}>
          <option value="" disabled>Choose one</option>
          {NEEDS.map((n) => <option key={n}>{n}</option>)}
        </select>
        {hint('need', 'Choose the option closest to your need.')}
      </label>
      <label className={`${lab} sm:col-span-2`}>Your country and a few words about the project <span className="font-normal opacity-75">(optional)</span><textarea name="msg" rows={3} className={field} /></label>
      <div className="flex flex-wrap items-center gap-4 sm:col-span-2">
        <button type="submit" className="btn" disabled={busy} aria-disabled={busy}><span>{busy ? 'Sending…' : 'Send inquiry'}</span><Arrow /></button>
        {result?.status === 'failed' && <p role="alert" className="w-full text-[0.88rem] font-semibold text-sun">We couldn't send your inquiry. Please try again, or call <a className="underline" href={contact.phoneHref}>{contact.phone}</a> or email <a className="underline" href={`mailto:${contact.email}`}>{contact.email}</a>.</p>}
        <p className={`max-w-[44ch] text-[0.8rem] ${dark ? 'text-white/70' : 'text-ink-soft'}`}>We reply within one working day. We don't share your details. See our <Link to="/privacy-policy/" className="font-semibold underline">privacy policy</Link>.</p>
      </div>
    </form>
  );
}

/** "Let's talk about your project": the closing block on every inner page. */
export function InquirySection({ title = "Let's talk about", accent = 'your project', lead = 'Tell us what you need and the right team in our group will reply within one working day.' }: { title?: string; accent?: string; lead?: string }) {
  return (
    <section aria-labelledby="inq-title" className="brand-backdrop relative py-[clamp(64px,8vw,120px)] text-white">
      <div className="wrap grid gap-10 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-16">
        <div>
          <RevealHeading id="inq-title" className="h2" lines={[title, <span className="text-sun">{accent}</span>]} />
          <Reveal delay={150}><p className="lead mt-5 max-w-[46ch] text-white/85">{lead}</p></Reveal>
          <Reveal delay={250} className="mt-8 space-y-3">
            <a href={contact.phoneHref} className="flex items-center gap-3 font-semibold"><span className="grid h-10 w-10 place-items-center rounded-full bg-sun text-white" aria-hidden="true"><Phone size={17} /></span>{contact.phone}</a>
            <a href={`mailto:${contact.email}`} className="flex items-center gap-3 font-semibold"><span className="grid h-10 w-10 place-items-center rounded-full bg-sun text-white" aria-hidden="true"><Mail size={17} /></span>{contact.email}</a>
          </Reveal>
        </div>
        <Reveal delay={200}><InquiryForm dark /></Reveal>
      </div>
    </section>
  );
}
