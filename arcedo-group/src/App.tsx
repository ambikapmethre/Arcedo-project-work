import { useEffect, useLayoutEffect, useRef } from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SmoothScroll, useScrollTo } from './components/motion/SmoothScroll';
import { useSectionSnap } from './components/motion/SectionSnap';
import { Header } from './components/navigation/Header';
import { Footer } from './components/layout/Footer';
import { SunCursor } from './components/ui/SunCursor';
import { Hero } from './sections/Hero/Hero';
import { EnergyEcosystem } from './sections/EnergyEcosystem/EnergyEcosystem';
import { Timeline } from './sections/Timeline/Timeline';
import { GlobalPresence } from './sections/GlobalPresence/GlobalPresence';
import { Credentials } from './sections/Credentials/Credentials';
import { Contact } from './sections/Contact/Contact';
import { useLocation } from './router';
import { HOME, notFound, routes } from './pages/routes';

/** The home page, the same in every hero option (the drone showreel will open it once the footage arrives).
    "Complex energy challenges. Engineered solutions." (sections/Solutions) and
    "Real infrastructure. Measurable impact." (sections/Projects), "Engineered for scale" (sections/CorporateScale,
    its figures now sit in hero A) "Every project, on the record." (sections/Portfolio) and
    "Engineering confidence at every stage." (sections/WhyArcedo) were removed at the user's request, 2026-12-03.
    Order follows the home page in Arcedo Group.html (hero, our journey, ecosystem, clients, contact); the location
    section (GlobalPresence) is kept by the user's choice. The standards block lives on /credentials/certifications/. */
function HomePage() {
  // one wrapper element: pinned sections get wrapped by GSAP, so React removes this container rather than each section
  const root = useRef<HTMLDivElement>(null);
  useSectionSnap(root); // desktop: one scroll gesture = one section
  return (
    <div ref={root}>
      <Hero />
      <Timeline />
      <EnergyEcosystem />
      <GlobalPresence />
      <Credentials />
      <Contact />
    </div>
  );
}

function setMeta(title: string, desc: string, noindex?: boolean) {
  document.title = title;
  const set = (name: string, v: string) => {
    let m = document.head.querySelector<HTMLMetaElement>(`meta[name="${name}"]`);
    if (!m) { m = document.createElement('meta'); m.name = name; document.head.appendChild(m); }
    m.content = v;
  };
  set('description', desc);
  set('robots', noindex ? 'noindex' : 'index,follow');
}

function Pages() {
  const { path, hash } = useLocation();
  const scrollTo = useScrollTo();
  const home = path === '/';
  const route = home ? null : routes[path] ?? notFound;

  // a new page opens at the top; a link to a section ("/#journey", "#documents") lands on it
  useLayoutEffect(() => {
    const r = route ?? HOME;
    setMeta(r.title, r.desc, route?.noindex);
    if (!hash) scrollTo(0, 0, true);
  }, [path]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    ScrollTrigger.refresh();
    if (!hash) return;
    const t = window.setTimeout(() => { ScrollTrigger.refresh(); scrollTo(hash, -10); }, 150);
    return () => window.clearTimeout(t);
  }, [path, hash]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!route) return <HomePage />;
  const P = route.Page;
  return <div key={path}><P /></div>;
}

export default function App() {
  // re-measure pinned sections once fonts and late images have settled
  useEffect(() => {
    const r = () => ScrollTrigger.refresh();
    document.fonts?.ready.then(r);
    addEventListener('load', r);
    return () => removeEventListener('load', r);
  }, []);

  return (
    <SmoothScroll>
      <SunCursor />
      <Header />
      <main id="main" tabIndex={-1} className="outline-none">
        <Pages />
      </main>
      <Footer />
    </SmoothScroll>
  );
}
