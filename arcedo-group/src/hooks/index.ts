import { useEffect, useRef, useState, type RefObject } from 'react';

export function useMediaQuery(q: string) {
  const [m, setM] = useState(() => (typeof window !== 'undefined' ? window.matchMedia(q).matches : false));
  useEffect(() => {
    const mq = window.matchMedia(q);
    const on = () => setM(mq.matches);
    on();
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, [q]);
  return m;
}

export const useReducedMotion = () => useMediaQuery('(prefers-reduced-motion: reduce)');
export const useIsMobile = () => useMediaQuery('(max-width: 899px)');

/** Adds `is-in` once the element enters the viewport. */
export function useReveal<T extends HTMLElement>(opts: { threshold?: number; rootMargin?: string } = {}): RefObject<T> {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }),
      { threshold: opts.threshold ?? 0.18, rootMargin: opts.rootMargin ?? '0px 0px -8% 0px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [opts.threshold, opts.rootMargin]);
  return ref;
}

/** True while the element is within (or near) the viewport; used to pause / mount WebGL. */
export function useInView<T extends HTMLElement>(rootMargin = '200px 0px'): [RefObject<T>, boolean] {
  const ref = useRef<T>(null);
  const [v, setV] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setV(e.isIntersecting), { rootMargin });
    io.observe(el);
    return () => io.disconnect();
  }, [rootMargin]);
  return [ref, v];
}

let glOk: boolean | null = null;
export function webglAvailable() {
  if (glOk !== null) return glOk;
  try {
    const c = document.createElement('canvas');
    glOk = !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
  } catch { glOk = false; }
  return glOk;
}

/** Device-aware quality tier for 3D. */
export function useQuality() {
  const mobile = useIsMobile();
  const lowCores = typeof navigator !== 'undefined' && (navigator.hardwareConcurrency ?? 8) <= 4;
  const tier: 'high' | 'low' = mobile || lowCores ? 'low' : 'high';
  return { tier, dpr: (tier === 'high' ? [1, 1.75] : [1, 1.4]) as [number, number], shadows: tier === 'high' };
}

/** Count from 0 → value once `run` turns true. */
export function useCountUp(value: number, run: boolean, ms = 1600, instant = false) {
  const [n, setN] = useState(instant ? value : 0);
  useEffect(() => {
    if (!run) return;
    if (instant) { setN(value); return; }
    let raf = 0, t0 = -1;
    const tick = (t: number) => {
      if (t0 < 0) t0 = t; // start on the first frame, on the frame clock
      const p = Math.min(1, Math.max(0, (t - t0) / ms));
      setN(Math.round(value * (1 - Math.pow(1 - p, 4))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [run, value, ms, instant]);
  return n;
}
