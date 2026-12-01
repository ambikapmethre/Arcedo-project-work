import { useEffect } from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SmoothScroll } from './components/motion/SmoothScroll';
import { Header } from './components/navigation/Header';
import { Footer } from './components/layout/Footer';
import { Hero } from './sections/Hero/Hero';
import { EnergyEcosystem } from './sections/EnergyEcosystem/EnergyEcosystem';
import { CorporateScale } from './sections/CorporateScale/CorporateScale';
import { Solutions } from './sections/Solutions/Solutions';
import { Portfolio } from './sections/Portfolio/Portfolio';
import { Projects } from './sections/Projects/Projects';
import { Timeline } from './sections/Timeline/Timeline';
import { GlobalPresence } from './sections/GlobalPresence/GlobalPresence';
import { WhyArcedo } from './sections/WhyArcedo/WhyArcedo';
import { Credentials } from './sections/Credentials/Credentials';
import { Standards } from './sections/Standards/Standards';
import { Insights } from './sections/Insights/Insights';
import { Contact } from './sections/Contact/Contact';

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
      <Header />
      <main id="main">
        <Hero />
        <EnergyEcosystem />
        <CorporateScale />
        <Solutions />
        <Projects />
        <Portfolio />
        <Timeline />
        <GlobalPresence />
        <WhyArcedo />
        <Credentials />
        <Standards />
        <Insights />
        <Contact />
      </main>
      <Footer />
    </SmoothScroll>
  );
}
