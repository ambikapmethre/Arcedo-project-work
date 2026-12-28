import { useEffect, type RefObject } from 'react';
import type { VirtualScrollData } from 'lenis';
import { lenisRef, setWheelFilter } from './SmoothScroll';

/**
 * Home page, desktop (1024 px and wider): one wheel or trackpad gesture moves the page to the next section, and the
 * page stops there until the next gesture; the same upwards. Each stop puts the section just under the fixed header
 * (a full-screen section such as the hero fills the screen instead). A section taller than the screen (short windows)
 * scrolls normally until its end, then the next gesture moves on. Touch, keyboard, sideways scrolling, pinch-zoom and
 * reduced motion (no Lenis) keep the normal scrolling.
 */
export function useSectionSnap(root: RefObject<HTMLElement>) {
  useEffect(() => {
    const wide = window.matchMedia('(min-width: 1024px)');
    const TOL = 12;        // px: "already at this stop"
    const GAP = 220;       // ms without wheel events that marks a new gesture (trackpads keep sending after a swipe)
    let busy = false, held = false, last = 0;

    const stops = () => {
      const l = lenisRef.current!;
      const vh = window.innerHeight;
      const hh = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-h')) || 0;
      const max = l.limit;
      const els = [...(root.current?.querySelectorAll<HTMLElement>(':scope > section') ?? []), document.querySelector<HTMLElement>('footer')].filter(Boolean) as HTMLElement[];
      const out: { start: number; end: number }[] = [];
      for (const e of els) {
        const top = e.getBoundingClientRect().top + window.scrollY;
        const h = e.offsetHeight;
        const fits = h <= vh + 8;
        const clamp = (v: number) => Math.min(max, Math.max(0, Math.round(v)));
        const start = clamp(fits ? Math.min(top, Math.max(top - hh, top + h - vh)) : top - hh);
        const end = fits ? start : Math.max(start, clamp(top + h - vh));
        const prev = out[out.length - 1];
        if (prev && start <= prev.end + 1) { prev.end = Math.max(prev.end, end); continue; } // the same place: one stop
        out.push({ start, end });
      }
      return out;
    };

    const go = (y: number) => {
      const l = lenisRef.current!;
      busy = held = true;
      l.scrollTo(y, { duration: 1, easing: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2), lock: true, force: true,
        onComplete: () => { busy = false; } });
    };

    const filter = ({ deltaX, deltaY, event }: VirtualScrollData) => {
      if (event.type !== 'wheel' || !wide.matches || (event as WheelEvent).ctrlKey) return true;
      if (Math.abs(deltaX) > Math.abs(deltaY) || !deltaY) return true;
      if ((event.target as Element | null)?.closest?.('[data-lenis-prevent], input, textarea, select')) return true;
      // an event handled here: Lenis ignores it, so the browser's own scroll must be cancelled here too
      const take = () => { if (event.cancelable) event.preventDefault(); return false; };
      const now = performance.now();
      const gap = now - last;
      last = now;
      if (busy) return take();
      if (held) { if (gap < GAP) return take(); held = false; } // the rest of the gesture that just moved the page
      const l = lenisRef.current;
      if (!l) return true;
      const S = stops();
      if (!S.length) return true;
      const y = l.targetScroll;
      let i = 0;
      S.forEach((s, k) => { if (s.start <= y + TOL) i = k; });
      const s = S[i];
      if (deltaY > 0) {
        if (y < s.end - TOL) return y + deltaY <= s.end ? true : (go(s.end), take());  // inside a tall section: read on, stop at its end
        const next = S[i + 1];
        return next ? (go(next.start), take()) : true;
      }
      if (y > s.start + TOL) return s.end > s.start + TOL && y + deltaY >= s.start ? true : (go(s.start), take());
      const prev = S[i - 1];
      return prev ? (go(prev.end), take()) : true;
    };

    setWheelFilter(filter);
    return () => setWheelFilter(null);
  }, [root]);
}
