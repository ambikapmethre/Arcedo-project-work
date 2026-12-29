import { useEffect, useId, useRef, useState, type CSSProperties } from 'react';
import { BatteryCharging, Briefcase, Building2, ChevronDown, Compass, Handshake, House, Lock, Mail, MessageSquareText, Network, Phone, PlugZap, Recycle, Sun, Timer, User, Wrench, type LucideIcon } from 'lucide-react';
import { NEEDS, RegionSwitch, SpamTrap } from '../../pages/kit';
import { assets } from '../../data/assets';
import { contact, indiaCounterShown, indiaCounterReady } from '../../data/content';
import { sendLead, type LeadResult, type Region } from '../../data/lead';
import { useInView } from '../../hooks';
import { Link } from '../../router';

/*
 * LET'S TALK ABOUT YOUR ENERGY GOALS (home page, last section)
 * One card, two halves, one fold:
 * · left, a natural photograph of the team at golden hour (no colour wash, a dark gradient only where text sits):
 *   the heading and lead, the phone and email as large direct actions, and below them the India counter (projects,
 *   kWh generated, CO2 saved) once its figures are in content.ts; until then, the three offices.
 * · right, a clean white form. "What do you need?" is answered first from a dropdown (an accessible listbox with an
 *   icon per option: mouse, touch and keyboard), then the contact fields, with the India / Middle East / USA
 *   switch on top. Sending posts the lead to api/lead.js (data/lead.ts); until a service is connected there, it opens the
 *   visitor's email app as before.
 * Motion: the card rises once when it comes into view; the rest is hover and focus. Reduced motion: none.
 * Every word is from Arcedo Group.html (home contact block and the inquiry form).
 */

const OFFICES = [
  { k: 'India (head office)', city: 'Hyderabad' },
  { k: 'United Arab Emirates', city: 'Dubai Investment Park, Dubai' },
  { k: 'United States', city: 'Raleigh, North Carolina' },
];

/* one icon per option of NEEDS, in the same order */
const NEED_ICONS = [Sun, Compass, Wrench, BatteryCharging, Handshake, PlugZap, Network, House, Recycle, Briefcase];


export function Contact() {
  const [root, inView] = useInView<HTMLElement>('-15% 0px');
  const [seen, setSeen] = useState(false);
  useEffect(() => { if (inView) setSeen(true); }, [inView]);

  return (
    <section id="contact" ref={root} aria-labelledby="ct-title" data-in={seen || undefined} className="ct relative isolate overflow-hidden bg-white py-[clamp(48px,5.5vw,96px)] text-blue-deep lg:flex lg:h-[calc(100svh-var(--header-h))] lg:min-h-[600px] lg:flex-col lg:justify-center lg:py-[clamp(14px,3vh,40px)]">
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 -z-10 h-2/3 bg-[linear-gradient(180deg,rgba(153,192,249,0),rgba(153,192,249,.22))]" />
      <div aria-hidden="true" className="ct-sun absolute -right-[180px] -top-[220px] -z-10 h-[520px] w-[520px] rounded-full" />
      <div className="wrap w-full">
        {/* heading row */}
        <div className="grid items-end gap-x-12 gap-y-5 lg:grid-cols-12">
          <h2 id="ct-title" className="font-bold uppercase leading-[0.98] tracking-[-0.035em] text-[clamp(1.85rem,8.2vw,2.3rem)] sm:text-[clamp(2.3rem,1.2rem+3.4vw,5rem)] lg:col-span-7 lg:text-[min(clamp(2.3rem,1.2rem+3.4vw,5rem),6.6vh)]">
            <span className="block overflow-hidden pb-[0.05em]"><span className="ct-line block">Let's talk about</span></span>
            <span className="block overflow-hidden pb-[0.05em]"><span className="ct-line block text-sun" style={{ '--l': 1 } as CSSProperties}>your energy goals</span></span>
          </h2>
          <p className="ct-up max-w-[40ch] text-[clamp(0.98rem,0.9rem+0.25vw,1.1rem)] leading-relaxed text-blue-deep/75 lg:col-span-5 lg:max-w-[50ch] lg:justify-self-end lg:pb-2 lg:text-[min(clamp(0.98rem,0.9rem+0.25vw,1.1rem),2.3vh)]">
            Tell us what you need, whether that's a solar plant, battery storage, EV charging or a power purchase agreement. The right team in our group will reply within one working day.
          </p>
        </div>

        <div className="mt-[clamp(28px,3vw,48px)] grid gap-5 lg:mt-[clamp(14px,2.6vh,36px)] lg:grid-cols-12">
          {/* the people behind the reply */}
          <aside className="ct-card relative isolate flex min-h-[440px] flex-col justify-end lg:min-h-0 overflow-hidden rounded-[28px] p-[clamp(20px,2.4vw,32px)] text-white lg:col-span-4">
            <img src={assets.homeEnergyGoals.src} alt="" className="ct-photo absolute inset-0 -z-20 h-full w-full object-cover object-[50%_30%]" loading="lazy" />
            <span aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(0,0,0,.28)_0%,rgba(0,0,0,0)_28%,rgba(0,0,0,.4)_56%,rgba(0,0,0,.86)_100%)]" />
            <div className="grid gap-2.5">
              <a href={contact.phoneHref} className="ct-direct"><span className="ct-ico"><Phone size={17} /></span><span className="truncate">{contact.phone}</span></a>
              <a href={`mailto:${contact.email}`} className="ct-direct"><span className="ct-ico"><Mail size={17} /></span><span className="truncate">{contact.email}</span></a>
            </div>
            {indiaCounterReady ? (
              <dl aria-label="Arcedo in India" className="mt-6 grid divide-x divide-white/20 border-t border-white/20 pt-5" style={{ gridTemplateColumns: `repeat(${indiaCounterShown.length}, minmax(0, 1fr))` }}>
                {indiaCounterShown.map((c) => (
                  <div key={c.label} className="flex flex-col-reverse justify-end px-3 first:pl-0 last:pr-0">
                    <dt className="mt-1.5 text-[0.75rem] leading-snug text-white/75">{c.label}</dt>
                    <dd className="text-[1.45rem] font-semibold leading-none tabular-nums">{c.value}{c.unit && <span className="text-[0.75em] text-sun"> {c.unit}</span>}</dd>
                  </div>
                ))}
              </dl>
            ) : (
              <ul className="mt-6 grid grid-cols-3 divide-x divide-white/20 border-t border-white/20 pt-5">
                {OFFICES.map((o) => (
                  <li key={o.k} className="px-3 first:pl-0 last:pr-0">
                    <p className="min-h-[2.5em] text-[0.62rem] font-semibold uppercase leading-tight tracking-[0.12em] text-sun max-sm:tracking-[0.03em]">{o.k}</p>
                    <p className="mt-1.5 text-[0.78rem] leading-snug text-white/85">{o.city}</p>
                  </li>
                ))}
              </ul>
            )}
          </aside>

          {/* the form */}
          <div className="ct-card ct-panel rounded-[28px] p-[clamp(20px,2.8vw,44px)] lg:col-span-8 lg:p-[clamp(18px,3vh,40px)]" style={{ '--k': 1 } as CSSProperties}>
            <TalkForm />
          </div>
        </div>
      </div>
    </section>
  );
}

/* the four required answers, and how each is checked */
const REQUIRED = ['need', 'name', 'org', 'email'] as const;
type Req = typeof REQUIRED[number];
const ok = (k: string, v: string) => (k === 'email' ? /^\S+@\S+\.\S+$/.test(v) : v.trim().length > 0);

function TalkForm() {
  const [err, setErr] = useState<Record<string, boolean>>({});
  const [done, setDone] = useState<Record<string, boolean>>({});
  const [region, setRegion] = useState<Region>('India');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<LeadResult | null>(null);
  const [need, setNeed] = useState('');
  const hint = (k: string, t: string) => err[k] && <span id={`ct-err-${k}`} className="mt-1.5 block text-[0.78rem] font-semibold text-sun-deep" role="alert">{t}</span>;
  const count = REQUIRED.filter((k) => done[k]).length;
  const left = REQUIRED.length - count;

  /* as the visitor types: mark a field done, and clear its error the moment it is fixed */
  const typing = (k: string, v: string) => {
    const good = ok(k, v);
    setDone((d) => (d[k] === good ? d : { ...d, [k]: good }));
    if (good) setErr((e) => (e[k] ? { ...e, [k]: false } : e));
  };
  /* on leaving a field: say what is wrong (only once something was typed, or it was skipped after a submit) */
  const leaving = (k: string, v: string) => { if (v.trim() && !ok(k, v)) setErr((e) => ({ ...e, [k]: true })); };

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (busy) return;
    const d = new FormData(e.currentTarget);
    const v = (k: string) => String(d.get(k) ?? '').trim();
    const bad = Object.fromEntries(REQUIRED.map((k) => [k, !ok(k, v(k))])) as Record<Req, boolean>;
    setErr(bad);
    const first = REQUIRED.find((k) => bad[k]);
    if (first) { e.currentTarget.querySelector<HTMLElement>(first === 'need' ? '.ct-select' : `[name="${first}"]`)?.focus(); return; }
    const fields = { region, name: v('name'), org: v('org'), email: v('email'), phone: v('phone'), need: v('need'), msg: v('msg'), website: v('website') };
    const body = [`Region: ${region}`, `Name: ${v('name')}`, `Company or organization: ${v('org')}`, `Work email: ${v('email')}`, v('phone') && `Phone: ${v('phone')}`, `What I need: ${v('need')}`, v('msg') && `\nProject: ${v('msg')}`].filter(Boolean).join('\n');
    setBusy(true);
    const r = await sendLead('inquiry', fields, { subject: `Inquiry (${region}): ${v('need')}`, body });
    setBusy(false);
    setResult(r);
  };

  if (result && result.status !== 'failed') return (
    <div role="status" className="flex h-full flex-col justify-center">
      <span aria-hidden="true" className="grid h-14 w-14 place-items-center rounded-full bg-sun text-white"><Check /></span>
      {result.status === 'sent' ? (
        <>
          <p className="mt-6 text-[clamp(1.4rem,1.1rem+1vw,2rem)] font-semibold leading-tight text-blue-deep">Thank you. We have your inquiry.</p>
          <p className="mt-3 max-w-[52ch] text-blue-deep/75">The right team in our group will reply within one working day. In a hurry? Call <a className="font-semibold underline" href={contact.phoneHref}>{contact.phone}</a>.</p>
        </>
      ) : (
        <>
          <p className="mt-6 text-[clamp(1.4rem,1.1rem+1vw,2rem)] font-semibold leading-tight text-blue-deep">Your email is ready to send.</p>
          <p className="mt-3 max-w-[52ch] text-blue-deep/75">We have opened your email app with your inquiry written out to {contact.email}. Press send there and the right team in our group will contact you. In a hurry? Call <a className="font-semibold underline" href={contact.phoneHref}>{contact.phone}</a>.</p>
          <button type="button" onClick={() => setResult(null)} className="link-u mt-6 w-max font-semibold text-sun-deep">Edit my inquiry</button>
        </>
      )}
    </div>
  );

  return (
    <form noValidate onSubmit={submit} className="ct-form relative text-blue-deep">
      <SpamTrap />
      {/* progress: the four required answers */}
      <div className="mb-7 flex items-center gap-4 lg:mb-[clamp(10px,2vh,24px)]">
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-blue-soft/25" role="progressbar" aria-label="Required answers" aria-valuemin={0} aria-valuemax={REQUIRED.length} aria-valuenow={count}>
          <div className="h-full rounded-full bg-[linear-gradient(90deg,#FE9732,#EF9033)] transition-[width] duration-500 ease-out" style={{ width: `${(count / REQUIRED.length) * 100}%` }} />
        </div>
        <span className="num shrink-0 text-[0.78rem] font-semibold tabular-nums text-blue-deep/70">{count} of {REQUIRED.length} required</span>
      </div>

      {/* the India / Middle East / USA switch shares the first step's line, so the card keeps its height */}
      <Step n="01" title="What do you need?" id="need-label" done={!!done.need} aside={<RegionSwitch compact value={region} onChange={setRegion} className="max-sm:w-full" />} />
      <div className="mt-4 lg:mt-[clamp(8px,1.4vh,16px)]">
        <NeedSelect value={need} onChange={(v) => { setNeed(v); typing('need', v); }} bad={!!err.need} labelledBy="need-label" />
        {hint('need', 'Choose the option closest to your need.')}
      </div>

      <Step n="02" title="Your details" className="mt-8 lg:mt-[clamp(14px,2.6vh,32px)]" done={!!(done.name && done.org && done.email)} />
      <div className="mt-4 grid gap-x-4 gap-y-4 sm:grid-cols-2 lg:mt-[clamp(8px,1.4vh,16px)] lg:gap-y-[clamp(8px,1.4vh,16px)]">
        <Field name="name" label="Your name" auto="name" icon={User} bad={err.name} good={done.name} onType={typing} onLeave={leaving}>{hint('name', 'Enter your name so we know who to ask for.')}</Field>
        <Field name="org" label="Company or organization" auto="organization" icon={Building2} bad={err.org} good={done.org} onType={typing} onLeave={leaving}>{hint('org', 'Enter your company or organization name.')}</Field>
        <Field name="email" type="email" label="Work email" auto="email" icon={Mail} bad={err.email} good={done.email} onType={typing} onLeave={leaving}>{hint('email', 'Enter an email address we can reply to.')}</Field>
        <Field name="phone" type="tel" label="Phone, with country code" optional auto="tel" icon={Phone} />
        <Field name="msg" label="Your country and a few words about the project" optional icon={MessageSquareText} area className="sm:col-span-2" />
      </div>

      <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-4 border-t border-blue/10 pt-6 lg:mt-[clamp(12px,2.2vh,28px)] lg:pt-[clamp(10px,2vh,24px)]">
        <button type="submit" disabled={busy} aria-disabled={busy} className={`ct-send group max-sm:w-full max-sm:justify-between ${left ? '' : 'is-ready'}`}>
          <span>{busy ? 'Sending…' : 'Send inquiry'}</span>
          <span aria-hidden="true" className="grid h-10 w-10 place-items-center rounded-full bg-white/20 transition-transform duration-500 group-hover:translate-x-1"><ArrowR /></span>
        </button>
        {result?.status === 'failed' && <p role="alert" className="w-full text-[0.85rem] font-semibold text-sun-deep">We couldn't send your inquiry. Please try again, or call <a className="underline" href={contact.phoneHref}>{contact.phone}</a> or email <a className="underline" href={`mailto:${contact.email}`}>{contact.email}</a>.</p>}
        <ul className="grid gap-1.5 text-[0.8rem] leading-snug text-blue-deep/70">
          <li className="flex items-center gap-2"><Timer aria-hidden="true" size={15} className="shrink-0 text-sun-deep" />We reply within one working day.</li>
          <li className="flex items-center gap-2"><Lock aria-hidden="true" size={15} className="shrink-0 text-sun-deep" /><span>We don't share your details. See our <Link to="/privacy-policy/" className="font-semibold text-blue-deep underline">privacy policy</Link>.</span></li>
        </ul>
      </div>
    </form>
  );
}

function Step({ n, title, id, className = '', done = false, aside }: { n: string; title?: string; id?: string; className?: string; done?: boolean; aside?: React.ReactNode }) {
  return (
    <div className={`flex flex-wrap items-center gap-x-3 gap-y-3 text-[clamp(1.05rem,0.95rem+0.4vw,1.3rem)] font-semibold lg:text-[min(clamp(1.05rem,0.95rem+0.4vw,1.3rem),2.7vh)] ${className}`}>
      <span aria-hidden="true" className={`grid h-8 w-8 place-items-center rounded-full text-[0.75rem] text-white transition-colors duration-500 ${done ? 'bg-sun' : 'bg-blue-deep'}`}>{done ? <Check /> : n}</span>
      <span id={id}>{title}</span>
      <span aria-hidden="true" className="h-px min-w-[24px] flex-1 bg-blue/15" />
      {aside}
    </div>
  );
}

/* "What do you need?": a dropdown (button + listbox). Arrow keys, Home/End, Enter/Space, Escape and type-ahead work;
   the choice is sent in a hidden "need" field like the old radio group. */
function NeedSelect({ value, onChange, bad, labelledBy }: { value: string; onChange: (v: string) => void; bad: boolean; labelledBy: string }) {
  const uid = useId();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const sel = NEEDS.indexOf(value);
  const SelIcon = sel >= 0 ? NEED_ICONS[sel] ?? Briefcase : null;

  useEffect(() => {
    if (!open) return;
    const off = (e: PointerEvent) => { if (!root.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('pointerdown', off);
    return () => document.removeEventListener('pointerdown', off);
  }, [open]);
  useEffect(() => {
    if (open) list.current?.querySelector<HTMLElement>(`[data-i="${active}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [open, active]);

  const show = () => { setActive(sel >= 0 ? sel : 0); setOpen(true); };
  const choose = (i: number) => { onChange(NEEDS[i]); setOpen(false); };
  const key = (e: React.KeyboardEvent) => {
    const last = NEEDS.length - 1;
    if (!open) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) { e.preventDefault(); show(); }
      return;
    }
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(last, a + 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(0, a - 1)); }
    else if (e.key === 'Home') { e.preventDefault(); setActive(0); }
    else if (e.key === 'End') { e.preventDefault(); setActive(last); }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(active); }
    else if (e.key === 'Escape') { e.preventDefault(); setOpen(false); }
    else if (e.key === 'Tab') setOpen(false);
    else if (e.key.length === 1) {
      const k = e.key.toLowerCase();
      const from = (active + 1) % NEEDS.length;
      const hit = [...NEEDS.slice(from), ...NEEDS.slice(0, from)].findIndex((x) => x.toLowerCase().startsWith(k));
      if (hit >= 0) setActive((from + hit) % NEEDS.length);
    }
  };

  return (
    <div ref={root} className="relative">
      <input type="hidden" name="need" value={value} />
      <button type="button" id={`${uid}-btn`} aria-haspopup="listbox" aria-expanded={open} aria-controls={`${uid}-list`}
        aria-labelledby={`${labelledBy} ${uid}-btn`} aria-invalid={bad} aria-activedescendant={open ? `${uid}-o${active}` : undefined}
        onClick={() => (open ? setOpen(false) : show())} onKeyDown={key}
        className={`ct-input ct-select ${open ? 'is-open' : ''}`}>
        <span className={`ct-select-ico ${SelIcon ? 'is-set' : ''}`} aria-hidden="true">{SelIcon ? <SelIcon size={17} strokeWidth={1.9} /> : <Sun size={17} strokeWidth={1.9} />}</span>
        <span className={`min-w-0 flex-1 truncate text-left ${value ? 'font-semibold' : 'text-blue-deep/55'}`}>{value || 'Select an option'}</span>
        <ChevronDown aria-hidden="true" size={18} className={`shrink-0 text-blue transition-transform duration-300 ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <ul ref={list} id={`${uid}-list`} role="listbox" aria-labelledby={labelledBy} tabIndex={-1} className="ct-menu">
          {NEEDS.map((n, i) => {
            const Icon = NEED_ICONS[i] ?? Briefcase;
            return (
              <li key={n} id={`${uid}-o${i}`} data-i={i} role="option" aria-selected={i === sel}
                data-active={i === active || undefined} onPointerEnter={() => setActive(i)} onPointerDown={(e) => e.preventDefault()} onClick={() => choose(i)}
                className="ct-opt">
                <span aria-hidden="true" className="ct-opt-ico"><Icon size={16} strokeWidth={1.9} /></span>
                <span className="flex-1">{n}</span>
                {i === sel && <span aria-hidden="true" className="text-sun-deep"><Check /></span>}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

/* a field with its icon and a label that sits inside and floats up once the field is in use; a tick when it is done */
function Field({ name, label, type = 'text', auto, optional, bad, good, icon: Icon, area, className = '', onType, onLeave, children }: {
  name: string; label: string; type?: string; auto?: string; optional?: boolean; bad?: boolean; good?: boolean; icon: LucideIcon; area?: boolean; className?: string;
  onType?: (k: string, v: string) => void; onLeave?: (k: string, v: string) => void; children?: React.ReactNode;
}) {
  const id = `ct-${name}`;
  const common = {
    id, name, placeholder: ' ', 'aria-invalid': !!bad, 'aria-describedby': bad ? `ct-err-${name}` : undefined,
    onInput: (e: React.FormEvent<HTMLInputElement | HTMLTextAreaElement>) => onType?.(name, e.currentTarget.value),
    onBlur: (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => onLeave?.(name, e.currentTarget.value),
  };
  return (
    <div className={className}>
      <div className={`ct-float ${area ? 'is-area' : ''}`}>
        <Icon aria-hidden="true" size={17} strokeWidth={1.9} className="ct-float-ico" />
        {area ? <textarea {...common} rows={3} className="ct-input ct-float-in min-h-[104px] resize-y" />
          : <input {...common} type={type} autoComplete={auto} className="ct-input ct-float-in" />}
        <label htmlFor={id} className="ct-float-lb">{label}{optional && <span className="font-normal opacity-70"> (optional)</span>}</label>
        {good && <span aria-hidden="true" className="ct-ok"><Check /></span>}
      </div>
      {children}
    </div>
  );
}

function Check() {
  return <svg viewBox="0 0 16 16" aria-hidden="true" className="h-[1em] w-[1em]" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M3.5 8.5l3 3 6-7" /></svg>;
}
function ArrowR() {
  return <svg viewBox="0 0 16 16" aria-hidden="true" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M3 8h10M9 4l4 4-4 4" /></svg>;
}
