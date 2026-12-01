import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { Mail, MessageCircle, Phone } from 'lucide-react';
import { Button, RevealHeading, Reveal } from '../../components/ui';
import { assets } from '../../data/assets';
import { contact } from '../../data/content';
import { useReducedMotion } from '../../hooks';
import { useScrollTo } from '../../components/motion/SmoothScroll';

export function Contact() {
  const sec = useRef<HTMLElement>(null);
  const img = useRef<HTMLImageElement>(null);
  const reduced = useReducedMotion();
  const scrollTo = useScrollTo();

  useEffect(() => {
    if (reduced || !img.current || !sec.current) return;
    const tw = gsap.fromTo(img.current, { scale: 1.18, yPercent: -6 }, { scale: 1, yPercent: 6, ease: 'none', scrollTrigger: { trigger: sec.current, start: 'top bottom', end: 'bottom top', scrub: true } });
    return () => { tw.scrollTrigger?.kill(); tw.kill(); };
  }, [reduced]);

  return (
    <section id="contact" ref={sec} aria-labelledby="ct-title" className="relative isolate overflow-hidden bg-navy text-white">
      <img ref={img} src={assets.contactGoldenHour.src} alt="" className="absolute inset-0 -z-20 h-full w-full object-cover" loading="lazy" />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(2,98,166,.55)_0%,rgba(2,98,166,.35)_40%,rgba(2,98,166,.92)_100%)]" />

      <div className="wrap flex min-h-[min(100svh,980px)] flex-col justify-end pb-14 pt-40">
        <RevealHeading id="ct-title" className="h-display uppercase" lines={['Let’s build', <span className="text-sun">what comes next.</span>]} />
        <div className="mt-10 grid gap-10 lg:grid-cols-[1.2fr_1fr] lg:items-end">
          <Reveal>
            <p className="lead max-w-[44ch] text-white/85">Tell us about your site, your load and your timeline. An Arcedo engineer will come back to you.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button href={`mailto:${contact.email}?subject=Project%20enquiry`}>Start a Conversation</Button>
              <Button href="#solutions" variant="ghost" onClick={(e) => { e.preventDefault(); scrollTo('#solutions', -10); }}>Explore Our Solutions</Button>
            </div>
          </Reveal>
          <Reveal delay={150} className="grid gap-2 sm:grid-cols-3 lg:grid-cols-1">
            {[
              { href: contact.phoneHref, icon: <Phone size={18} />, k: 'Call', v: contact.phone },
              { href: `mailto:${contact.email}`, icon: <Mail size={18} />, k: 'Email', v: contact.email },
              { href: contact.whatsapp, icon: <MessageCircle size={18} />, k: 'WhatsApp', v: 'Message us' },
            ].map((c) => (
              <a key={c.k} href={c.href} target={c.k === 'WhatsApp' ? '_blank' : undefined} rel={c.k === 'WhatsApp' ? 'noopener noreferrer' : undefined} className="group flex items-center gap-4 rounded-2xl border border-white/15 bg-white/5 p-4 backdrop-blur transition-colors hover:border-sun/70">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-sun text-navy" aria-hidden="true">{c.icon}</span>
                <span><span className="label block text-[0.62rem] text-white/60">{c.k}</span><span className="font-semibold">{c.v}</span></span>
              </a>
            ))}
          </Reveal>
        </div>
      </div>
    </section>
  );
}
