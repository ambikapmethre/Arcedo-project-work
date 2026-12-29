import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Mail, Menu, Phone, Send, X } from 'lucide-react';
import { nav, contact, knowUsLinks, credentialLinks } from '../../data/content';
import { businesses } from '../../data/companies';
import { assets } from '../../data/assets';
import { Link, useLocation } from '../../router';
import { routes } from '../../pages/routes';

type Mega = 'know' | 'business' | 'credentials' | null;
/** Pages that open on a light background: the header is solid there from the start. */
const LIGHT_TOP = new Set(['/privacy-policy/', '/terms/', '/thank-you/', '/news-and-events/',
  // Business Solutions pages open on a light editorial hero (pages/biz.tsx)
  '/business-solutions/', '/business-solutions/solar-epc/', '/business-solutions/clean-power/', '/business-solutions/residential-solar/',
  '/business-solutions/energy-storage/', '/business-solutions/ev-charging/', '/business-solutions/recycling/']);

export function Header() {
  const { path } = useLocation();
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState<Mega>(null);
  const [mobile, setMobile] = useState(false);
  const closeT = useRef<number>();
  const headerRef = useRef<HTMLElement>(null);
  const home = path === '/';
  const lightTop = !home && (LIGHT_TOP.has(path) || !routes[path]);

  useEffect(() => {
    const on = () => setSolid(window.scrollY > 40);
    on();
    addEventListener('scroll', on, { passive: true });
    return () => removeEventListener('scroll', on);
  }, [home, path]);

  // close menus when the page changes
  useEffect(() => { setOpen(null); setMobile(false); }, [path]);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (open) { const btn = headerRef.current?.querySelector<HTMLButtonElement>(`[data-mega="${open}"]`); setOpen(null); btn?.focus(); }
      if (mobile) setMobile(false);
    };
    const click = (e: MouseEvent) => { if (open && !headerRef.current?.contains(e.target as Node)) setOpen(null); };
    addEventListener('keydown', key); addEventListener('click', click);
    return () => { removeEventListener('keydown', key); removeEventListener('click', click); };
  }, [open, mobile]);

  useEffect(() => { document.documentElement.style.overflow = mobile ? 'hidden' : ''; }, [mobile]);

  const dark = !solid && !open && !lightTop; // pages open under a dark, graded photo or brand blue (white type and logo)
  const enter = (k: Mega) => { window.clearTimeout(closeT.current); setOpen(k); };
  const leave = () => { closeT.current = window.setTimeout(() => setOpen(null), 180); };
  const current = (to: string) => (to === '/' ? home : path.startsWith(to));
  const panel = (k: Mega) => `absolute inset-x-0 top-full hidden border-t border-line bg-paper text-ink shadow-[0_30px_60px_-30px_rgba(2,98,166,.35)] transition-[opacity,transform,visibility] duration-300 lg:block ${open === k ? 'visible translate-y-0 opacity-100' : 'invisible -translate-y-2 opacity-0'}`;
  const md = 'group block rounded-xl p-4 transition-colors hover:bg-white focus-visible:bg-white';

  return (
    <>
      <header ref={headerRef} className={`fixed inset-x-0 top-0 z-50 transition-[background,box-shadow,color] duration-500 ${dark ? 'text-white' : 'text-ink'} ${!dark ? 'bg-paper/90 shadow-[0_1px_0_var(--line)] backdrop-blur-xl' : 'bg-transparent'}`}>
        <a href="#main" className="skip">Skip to content</a>
        <div className="wrap flex h-[76px] items-center gap-4">
          <Link to="/" className="relative block h-9 w-[132px] shrink-0" aria-label="Arcedo Group, home">
            <img src={assets.logo.src} alt="" className={`absolute inset-0 h-full w-auto object-contain transition-opacity duration-500 ${dark ? 'opacity-0' : 'opacity-100'}`} />
            <img src={assets.logoLight.src} alt="" className={`absolute inset-0 h-full w-auto object-contain transition-opacity duration-500 ${dark ? 'opacity-100' : 'opacity-0'}`} />
          </Link>

          <nav aria-label="Main" className="ml-auto hidden lg:block">
            <ul className="flex items-center">
              {nav.map((n) => (
                <li key={n.id} onMouseEnter={() => n.mega && enter(n.mega)} onMouseLeave={() => n.mega && leave()}>
                  {n.mega ? (
                    <button type="button" data-mega={n.mega} aria-expanded={open === n.mega} aria-controls={`mega-${n.mega}`} onClick={() => setOpen(open === n.mega ? null : n.mega!)}
                      className={`flex items-center gap-1.5 rounded-full whitespace-nowrap px-2 py-2 text-[0.8rem] font-semibold xl:text-[0.88rem] transition-opacity hover:opacity-70 xl:px-4 ${current(n.to) ? 'text-sun' : ''}`}>
                      {n.label}
                      <ChevronDown size={14} className={`shrink-0 transition-transform duration-300 ${open === n.mega ? 'rotate-180' : ''}`} aria-hidden="true" />
                    </button>
                  ) : (
                    <Link to={n.to} aria-current={current(n.to) ? 'page' : undefined} className={`block rounded-full whitespace-nowrap px-2 py-2 text-[0.8rem] font-semibold xl:text-[0.88rem] transition-opacity hover:opacity-70 xl:px-4 ${current(n.to) ? 'text-sun' : ''}`}>{n.label}</Link>
                  )}
                </li>
              ))}
            </ul>
          </nav>

          <Link to="/contact-us/" className="btn ml-1 hidden !min-h-[44px] !gap-2 !py-1 !pl-4 text-[0.8rem] lg:inline-flex xl:ml-2 xl:!pl-5 xl:text-[0.88rem]">
            <span className="whitespace-nowrap">Contact Us</span>
            <span className="arr !h-8 !w-8" aria-hidden="true"><Phone size={14} /></span>
          </Link>

          <button type="button" className={`ml-auto grid h-11 w-11 place-items-center rounded-full border ${dark ? 'border-white/30' : 'border-ink/20'} lg:hidden`} aria-expanded={mobile} aria-controls="mobile-menu" onClick={() => setMobile(true)}>
            <Menu size={20} aria-hidden="true" /><span className="sr-only">Open menu</span>
          </button>
        </div>

        {/* ---------- mega menus ---------- */}
        <div id="mega-know" onMouseEnter={() => enter('know')} onMouseLeave={leave} className={panel('know')}>
          <div className="wrap grid grid-cols-[2fr_1fr_1fr] gap-12 py-10">
            <div>
              <p className="label text-ink-soft">Know Us</p>
              <ul className="mt-3 grid grid-cols-2 gap-x-6">
                {knowUsLinks.map((l) => <li key={l.to}><Link to={l.to} className={md}><span className="block text-lg font-bold tracking-tight">{l.label}</span><span className="mt-1 block text-sm text-ink-soft">{l.note}</span></Link></li>)}
              </ul>
            </div>
            <div>
              <p className="label text-ink-soft">At a glance</p>
              <p className="mt-4 text-lg font-semibold leading-snug">10+ years · 500+ MW installed · 650+ MW engineering consultancy · 300+ people in 5 countries.</p>
            </div>
            <div>
              <p className="label text-ink-soft">Talk to us</p>
              <a href={`mailto:${contact.email}`} className="link-u mt-4 block w-fit font-semibold text-blue-deep">{contact.email}</a>
              <Link to="/contact-us/" className="link-u mt-2 block w-fit font-semibold text-blue-deep">Contact us</Link>
            </div>
          </div>
        </div>

        <div id="mega-business" onMouseEnter={() => enter('business')} onMouseLeave={leave} className={panel('business')}>
          <div className="wrap py-10">
            <div className="flex items-baseline justify-between">
              <p className="label text-ink-soft">Our businesses</p>
              <Link to="/business-solutions/" className="link-u text-sm font-semibold text-blue-deep">Seven businesses, one clean energy group →</Link>
            </div>
            <ul className="mt-4 grid grid-cols-3 gap-x-8 gap-y-2">
              {businesses.map((c) => (
                <li key={c.id}>
                  <Link to={c.route} className={`${md} flex items-center gap-4`}>
                    <span className="grid h-12 w-[88px] shrink-0 place-items-center rounded-xl bg-white ring-1 ring-[rgba(153,192,249,.6)]"><img src={c.logo} alt="" className="max-h-8 w-auto max-w-[72px] object-contain" /></span>
                    <span><span className="block text-lg font-bold tracking-tight">{c.name}</span><span className="block text-sm text-ink-soft">{NOTE[c.id]}</span></span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div id="mega-credentials" onMouseEnter={() => enter('credentials')} onMouseLeave={leave} className={panel('credentials')}>
          <div className="wrap grid grid-cols-[1fr_1.4fr] gap-12 py-10">
            <div>
              <p className="label text-ink-soft">Credentials</p>
              <ul className="mt-3 grid grid-cols-2 gap-x-6">
                {credentialLinks.map((l) => <li key={l.to}><Link to={l.to} className={md}><span className="block text-lg font-bold tracking-tight">{l.label}</span></Link></li>)}
              </ul>
            </div>
            <div>
              <p className="label text-ink-soft">Proof</p>
              <p className="mt-4 text-lg font-semibold leading-snug">500+ MW of solar, storage and EV charging for corporations, manufacturers and utilities in five countries.</p>
            </div>
          </div>
        </div>

        {/* ---------- mobile menu ---------- */}
        <div id="mobile-menu" role="dialog" aria-modal="true" aria-label="Menu" className={`fixed inset-0 z-[60] flex flex-col bg-navy text-white transition-[opacity,visibility] duration-300 lg:hidden ${mobile ? 'visible opacity-100' : 'invisible opacity-0'}`}>
          <div className="wrap flex h-[76px] items-center">
            <img src={assets.logoLight.src} alt="Arcedo" className="h-9 w-auto" />
            <button type="button" className="ml-auto grid h-11 w-11 place-items-center rounded-full border border-white/25" onClick={() => setMobile(false)}>
              <X size={20} aria-hidden="true" /><span className="sr-only">Close menu</span>
            </button>
          </div>
          <nav aria-label="Mobile" className="wrap min-h-0 flex-1 overflow-y-auto overscroll-contain pb-10 pt-4">
            <Link to="/" className="block border-b border-white/10 py-4 text-2xl font-bold tracking-tight">Home</Link>
            <MobileGroup title="Know Us">
              {knowUsLinks.map((l) => <Link key={l.to} to={l.to} className="block py-2.5 text-lg font-semibold">{l.label}</Link>)}
            </MobileGroup>
            <MobileGroup title="Business Solutions">
              <Link to="/business-solutions/" className="block py-2.5 text-lg font-semibold">Our businesses</Link>
              {businesses.map((c) => <Link key={c.id} to={c.route} className="block py-2.5 text-lg font-semibold">{c.name} <span className="text-sm font-normal text-white/60">· {c.role}</span></Link>)}
            </MobileGroup>
            <MobileGroup title="Credentials">
              {credentialLinks.map((l) => <Link key={l.to} to={l.to} className="block py-2.5 text-lg font-semibold">{l.label}</Link>)}
            </MobileGroup>
            <Link to="/news-and-events/" className="block border-b border-white/10 py-4 text-2xl font-bold tracking-tight">News and Events</Link>
            <Link to="/investor-relations/" className="block border-b border-white/10 py-4 text-2xl font-bold tracking-tight">Investor Relations</Link>
            <Link to="/contact-us/" className="btn mt-8 w-full justify-between"><span>Contact Us</span><span className="arr" aria-hidden="true"><Phone size={16} /></span></Link>
            <a href={contact.phoneHref} className="mt-4 block text-center text-white/75">{contact.phone}</a>
          </nav>
        </div>
      </header>

      {/* phones: a bottom bar with the three ways to reach us */}
      <nav aria-label="Quick contact" className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-3 border-t border-white/15 bg-navy/95 text-white backdrop-blur pb-[env(safe-area-inset-bottom)] lg:hidden">
        <a href={contact.phoneHref} className="flex flex-col items-center gap-1 py-2.5 text-[0.75rem] font-semibold"><Phone size={18} aria-hidden="true" className="text-sun" />Call</a>
        <a href={`mailto:${contact.email}`} className="flex flex-col items-center gap-1 border-x border-white/15 py-2.5 text-[0.75rem] font-semibold"><Mail size={18} aria-hidden="true" className="text-sun" />Email</a>
        <Link to="/contact-us/" className="flex flex-col items-center gap-1 py-2.5 text-[0.75rem] font-semibold"><Send size={18} aria-hidden="true" className="text-sun" />Inquire</Link>
      </nav>
    </>
  );
}

/** One-line descriptions from the draft's Business Solutions menu. */
const NOTE: Record<string, string> = {
  'arcedo-systems': 'Solar EPC, engineering consultancy and O&M',
  'alt-plus': 'Clean power from solar plants we own and run',
  suryon: 'Rooftop solar for homes and communities',
  storen: 'Battery energy storage and microgrids',
  'as-mena': 'Our UAE company, in Dubai',
  'vigor-ev': 'DC fast EV charging and networks',
  ecoloop: 'Recycling for solar panels and batteries',
};

function MobileGroup({ title, children }: { title: string; children: React.ReactNode }) {
  const [o, setO] = useState(false);
  return (
    <div className="border-b border-white/10">
      <button type="button" aria-expanded={o} onClick={() => setO(!o)} className="flex w-full items-center justify-between py-4 text-2xl font-bold tracking-tight">
        {title}<ChevronDown size={22} className={`transition-transform ${o ? 'rotate-180' : ''}`} aria-hidden="true" />
      </button>
      <div className={`grid transition-[grid-template-rows] duration-500 ease-out ${o ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
        <div className="overflow-hidden"><div className="pb-4">{children}</div></div>
      </div>
    </div>
  );
}
