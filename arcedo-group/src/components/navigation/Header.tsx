import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Menu, Phone, X } from 'lucide-react';
import { nav, solutions, contact } from '../../data/content';
import { companies } from '../../data/companies';
import { assets } from '../../data/assets';
import { useScrollTo } from '../motion/SmoothScroll';
import { selectCompany, selectSolution } from '../../utils/events';
import { getHeroVariant } from '../../sections/Hero/heroVariant';

type Mega = 'companies' | 'solutions' | null;
const groups = ['Build', 'Store & run', 'Advise & finance'] as const;

export function Header() {
  const [solid, setSolid] = useState(false);
  const [open, setOpen] = useState<Mega>(null);
  const [mobile, setMobile] = useState(false);
  const scrollTo = useScrollTo();
  const closeT = useRef<number>();
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    // option B is a dark, pinned cinematic hero: the header stays transparent (white logo) until the hero has left
    const b = getHeroVariant() === 'b'; // B pins a dark hero; A and C turn solid as soon as the page scrolls
    const on = () => {
      if (!b) { setSolid(window.scrollY > 40); return; }
      const top = document.getElementById('top');
      const host = top?.parentElement?.classList.contains('pin-spacer') ? top.parentElement : top;
      setSolid(host ? host.getBoundingClientRect().bottom < 90 : window.scrollY > 40);
    };
    on();
    addEventListener('scroll', on, { passive: true });
    return () => removeEventListener('scroll', on);
  }, []);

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

  const go = (href: string) => (e: React.MouseEvent) => { e.preventDefault(); setOpen(null); setMobile(false); scrollTo(href, -10); };
  const goCompany = (id: string) => (e: React.MouseEvent) => { e.preventDefault(); setOpen(null); setMobile(false); selectCompany(id); };
  const goSolution = (id: string) => (e: React.MouseEvent) => { e.preventDefault(); setOpen(null); setMobile(false); selectSolution(id); scrollTo('#solutions', -10); };

  const dark = !solid && !open; // both hero options sit under a dark, graded scene (white type and logo)
  const enter = (k: Mega) => { window.clearTimeout(closeT.current); setOpen(k); };
  const leave = () => { closeT.current = window.setTimeout(() => setOpen(null), 180); };

  return (
    <header ref={headerRef} className={`fixed inset-x-0 top-0 z-50 transition-[background,box-shadow,color] duration-500 ${dark ? 'text-white' : 'text-ink'} ${solid || open ? 'bg-paper/90 shadow-[0_1px_0_var(--line)] backdrop-blur-xl' : 'bg-transparent'}`}>
      <a href="#main" className="skip">Skip to content</a>
      <div className="wrap flex h-[76px] items-center gap-6">
        <a href="#top" onClick={go('#top')} className="relative block h-9 w-[132px] shrink-0" aria-label="Arcedo Group, home">
          <img src={assets.logo.src} alt="" className={`absolute inset-0 h-full w-auto object-contain transition-opacity duration-500 ${dark ? 'opacity-0' : 'opacity-100'}`} />
          <img src={assets.logoLight.src} alt="" className={`absolute inset-0 h-full w-auto object-contain transition-opacity duration-500 ${dark ? 'opacity-100' : 'opacity-0'}`} />
        </a>

        <nav aria-label="Main" className="ml-auto hidden lg:block">
          <ul className="flex items-center gap-1">
            {nav.map((n) => (
              <li key={n.id} onMouseEnter={() => n.mega && enter(n.mega)} onMouseLeave={() => n.mega && leave()}>
                {n.mega ? (
                  <button
                    type="button" data-mega={n.mega} aria-expanded={open === n.mega} aria-controls={`mega-${n.mega}`}
                    onClick={() => setOpen(open === n.mega ? null : n.mega!)}
                    className="flex items-center gap-1.5 rounded-full px-4 py-2 text-[0.92rem] font-semibold transition-opacity hover:opacity-70"
                  >
                    {n.label}
                    <ChevronDown size={15} className={`transition-transform duration-300 ${open === n.mega ? 'rotate-180' : ''}`} aria-hidden="true" />
                  </button>
                ) : (
                  <a href={n.href} onClick={go(n.href)} className="block rounded-full px-4 py-2 text-[0.92rem] font-semibold">{n.label}</a>
                )}
              </li>
            ))}
          </ul>
        </nav>

        <a href="#contact" onClick={go('#contact')} className="btn ml-2 hidden !min-h-[44px] !py-1 !pl-5 text-[0.9rem] lg:inline-flex">
          <span>Contact</span>
          <span className="arr !h-8 !w-8" aria-hidden="true"><Phone size={14} /></span>
        </a>

        <button type="button" className={`ml-auto grid h-11 w-11 place-items-center rounded-full border ${dark ? "border-white/30" : "border-ink/20"} lg:hidden`} aria-expanded={mobile} aria-controls="mobile-menu" onClick={() => setMobile(true)}>
          <Menu size={20} aria-hidden="true" /><span className="sr-only">Open menu</span>
        </button>
      </div>

      {/* ---------- mega menus ---------- */}
      <div
        id="mega-companies" onMouseEnter={() => enter('companies')} onMouseLeave={leave}
        className={`absolute inset-x-0 top-full hidden border-t border-line bg-paper text-ink shadow-[0_30px_60px_-30px_rgba(2,98,166,.35)] transition-[opacity,transform,visibility] duration-300 lg:block ${open === 'companies' ? 'visible translate-y-0 opacity-100' : 'invisible -translate-y-2 opacity-0'}`}
      >
        <div className="wrap grid grid-cols-[1fr_2.6fr] gap-12 py-10">
          <div>
            <p className="label text-ink-soft">Arcedo Group</p>
            <p className="mt-4 text-2xl font-bold leading-tight tracking-tight">6 companies. 1 connected energy ecosystem.</p>
            <a href="#ecosystem" onClick={go('#ecosystem')} className="link-u mt-6 inline-block font-semibold text-blue-deep">Explore the ecosystem</a>
          </div>
          <ul className="grid grid-cols-3 gap-x-8 gap-y-2">
            {companies.map((c) => (
              <li key={c.id}>
                <a href={`#ecosystem`} onClick={goCompany(c.id)} className="group block rounded-xl p-4 transition-colors hover:bg-white focus-visible:bg-white">
                  <span className="label text-[var(--sun-text)]">{c.stage}</span>
                  <span className="mt-2 block text-lg font-bold tracking-tight">{c.name}</span>
                  <span className="mt-1 block text-sm text-ink-soft">{c.role}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div
        id="mega-solutions" onMouseEnter={() => enter('solutions')} onMouseLeave={leave}
        className={`absolute inset-x-0 top-full hidden border-t border-line bg-paper text-ink shadow-[0_30px_60px_-30px_rgba(2,98,166,.35)] transition-[opacity,transform,visibility] duration-300 lg:block ${open === 'solutions' ? 'visible translate-y-0 opacity-100' : 'invisible -translate-y-2 opacity-0'}`}
      >
        <div className="wrap grid grid-cols-[1fr_2.6fr] gap-12 py-10">
          <div className="relative overflow-hidden rounded-2xl">
            <img src={assets.solarEpc.src} alt="" className="h-full max-h-[260px] w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-navy/85 to-transparent" />
            <p className="absolute bottom-5 left-5 right-5 text-lg font-bold leading-tight text-white">Solar EPC, storage, mobility and advisory, under 1 group.</p>
          </div>
          <div className="grid grid-cols-3 gap-8">
            {groups.map((g) => (
              <div key={g}>
                <p className="label border-b border-line pb-3 text-ink-soft">{g}</p>
                <ul className="mt-3 space-y-1">
                  {solutions.filter((s) => s.group === g).map((s) => (
                    <li key={s.id}><a href="#solutions" onClick={goSolution(s.id)} className="link-u py-1 font-semibold">{s.name}</a></li>
                  ))}
                </ul>
              </div>
            ))}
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
        <nav aria-label="Mobile" className="wrap flex-1 overflow-y-auto pb-10 pt-4">
          <MobileGroup title="Our Companies">
            {companies.map((c) => <a key={c.id} href="#ecosystem" onClick={goCompany(c.id)} className="block py-2.5 text-lg font-semibold">{c.name} <span className="text-sm font-normal text-white/60">· {c.role}</span></a>)}
          </MobileGroup>
          <MobileGroup title="Solutions">
            {solutions.map((s) => <a key={s.id} href="#solutions" onClick={goSolution(s.id)} className="block py-2 text-base font-semibold">{s.name}</a>)}
          </MobileGroup>
          {nav.filter((n) => !n.mega).map((n) => (
            <a key={n.id} href={n.href} onClick={go(n.href)} className="block border-b border-white/10 py-4 text-2xl font-bold tracking-tight">{n.label}</a>
          ))}
          <a href="#contact" onClick={go('#contact')} className="btn mt-8 w-full justify-between"><span>Contact</span><span className="arr" aria-hidden="true"><Phone size={16} /></span></a>
          <a href={contact.phoneHref} className="mt-4 block text-center text-white/75">{contact.phone}</a>
        </nav>
      </div>
    </header>
  );
}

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
