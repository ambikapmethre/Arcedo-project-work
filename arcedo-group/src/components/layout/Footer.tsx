import { companies } from '../../data/companies';
import { contact, offices, solutions, certifications } from '../../data/content';
import { assets } from '../../data/assets';
import { useScrollTo } from '../motion/SmoothScroll';
import { selectCompany, selectSolution } from '../../utils/events';

export function Footer() {
  const scrollTo = useScrollTo();
  const go = (h: string) => (e: React.MouseEvent) => { e.preventDefault(); scrollTo(h, -10); };
  const company = [['About', '#journey'], ['Projects', '#projects'], ['Credentials', '#credentials'], ['Insights', '#insights'], ['Contact', '#contact']];

  return (
    <footer className="brand-backdrop pb-28 pt-20 text-white lg:pb-10">
      <div className="wrap">
        <div className="grid gap-12 border-b border-white/15 pb-14 lg:grid-cols-[1.3fr_repeat(3,1fr)]">
          <div>
            <img src={assets.logoLight.src} alt="Arcedo" className="h-10 w-auto" loading="lazy" />
            <p className="mt-6 max-w-[34ch] text-white/70"><strong className="text-white">Arcedo Group.</strong> Reshaping energy for the future: solar EPC, home solar, clean power generation, battery storage, EV charging and recycling, since 2016.</p>
            <div className="mt-6 space-y-1 text-white/80">
              <a href={contact.phoneHref} className="link-u block w-fit">{contact.phone}</a>
              <a href={`mailto:${contact.email}`} className="link-u block w-fit">{contact.email}</a>
              <a href={contact.whatsapp} target="_blank" rel="noopener noreferrer" className="link-u block w-fit">WhatsApp</a>
            </div>
          </div>
          <FooterCol title="Companies">
            {companies.map((c) => <li key={c.id}><a href="#ecosystem" onClick={(e) => { e.preventDefault(); selectCompany(c.id); }} className="link-u">{c.name}</a></li>)}
          </FooterCol>
          <FooterCol title="Solutions">
            {solutions.slice(0, 8).map((s) => <li key={s.id}><a href="#solutions" onClick={(e) => { e.preventDefault(); selectSolution(s.id); scrollTo('#solutions', -10); }} className="link-u">{s.name}</a></li>)}
          </FooterCol>
          <FooterCol title="Company">
            {company.map(([l, h]) => <li key={l}><a href={h} onClick={go(h)} className="link-u">{l}</a></li>)}
            <li className="text-white/45">Careers <span className="text-xs">(page to be added)</span></li>
          </FooterCol>
        </div>

        <div className="grid gap-8 border-b border-white/15 py-12 md:grid-cols-3">
          {offices.map((o) => (
            <address key={o.id} className="not-italic">
              <p className="label text-sun">{o.city} · {o.country}</p>
              <p className="mt-3 font-semibold">{o.entity}</p>
              <p className="mt-1 text-sm leading-relaxed text-white/65">{o.lines.map((l) => <span key={l} className="block">{l}</span>)}</p>
              {o.phone && <a href={contact.phoneHref} className="link-u mt-2 inline-block text-sm text-white/80">{o.phone}</a>}
            </address>
          ))}
        </div>

        <div className="flex flex-col gap-4 pt-8 text-sm text-white/55 md:flex-row md:items-center md:justify-between">
          <p>© 2026 Arcedo Group · Arcedo Systems Pvt Ltd</p>
          <p className="flex flex-wrap gap-x-4 gap-y-1">{certifications.map((c) => <span key={c.name}>{c.name.split(':')[0]}</span>)}<span>NTPC empanelled</span><span>SECI</span><span>TSREDCO</span></p>
          <p className="flex gap-4"><span>Privacy policy</span><span>Terms of use</span><span className="text-xs">(pages to be added)</span></p>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="label text-white/50">{title}</p>
      <ul className="mt-5 space-y-2.5 text-white/85">{children}</ul>
    </div>
  );
}
