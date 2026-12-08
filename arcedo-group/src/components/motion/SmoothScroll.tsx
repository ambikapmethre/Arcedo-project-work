import { createContext, useContext, useEffect, useRef, type ReactNode } from 'react';
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useReducedMotion } from '../../hooks';

gsap.registerPlugin(ScrollTrigger);

type ScrollApi = { scrollTo: (target: string | number | HTMLElement, offset?: number, immediate?: boolean) => void };
const Ctx = createContext<ScrollApi>({ scrollTo: () => {} });
export const useScrollTo = () => useContext(Ctx).scrollTo;

/**
 * One scroll controller for the whole page: Lenis drives the scroll position,
 * GSAP's ticker drives Lenis, and ScrollTrigger reads from it.
 * Disabled entirely for reduced-motion users (native scrolling, no inertia).
 */
export function SmoothScroll({ children }: { children: ReactNode }) {
  const reduced = useReducedMotion();
  const lenis = useRef<Lenis | null>(null);

  useEffect(() => {
    if (reduced) return;
    const l = new Lenis({ duration: 1.1, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true });
    lenis.current = l;
    l.on('scroll', ScrollTrigger.update);
    const raf = (time: number) => l.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);
    return () => { gsap.ticker.remove(raf); l.destroy(); lenis.current = null; };
  }, [reduced]);

  const api: ScrollApi = {
    scrollTo: (target, offset = 0, immediate = false) => {
      const el = typeof target === 'string' ? document.querySelector<HTMLElement>(target) : target;
      if (el === null) return; // the section is not on this page
      if (lenis.current) { lenis.current.scrollTo(el as HTMLElement | number, { offset, duration: 1.4, immediate, force: true }); return; }
      const y = typeof el === 'number' ? el : el.getBoundingClientRect().top + window.scrollY + offset;
      window.scrollTo({ top: y, behavior: reduced || immediate ? 'auto' : 'smooth' });
    },
  };
  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}
