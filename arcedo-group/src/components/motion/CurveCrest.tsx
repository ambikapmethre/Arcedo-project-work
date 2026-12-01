import { useEffect, useRef } from 'react';
import { useReducedMotion } from '../../hooks';

/**
 * Curved section boundary (adapted from the Details reference "Savvia").
 * Rendered as the first child of a light section that follows a dark one: a crest of the
 * section's own colour rises over the section above, spreads sideways and flattens as you scroll.
 *
 *   p          = clamp((vh − sectionTop) / (0.72 · vh), 0, 1)
 *   amplitude  = 1 − (1 − p)^2.2
 *   width      = 12 + 310·p⁴   (doubled below 768px)
 *   y(x)       = 100 − 100 · amplitude / (1 + ((x − 50) / width)²)^1.5
 * 121 points, denser near the centre. Fully reversible; reduced motion renders nothing.
 */
const N = 121;
const XS = Array.from({ length: N }, (_, i) => {
  const u = (i / (N - 1)) * 2 - 1;               // −1 … 1
  return 50 + 50 * Math.sign(u) * Math.pow(Math.abs(u), 1.6); // denser near the crest
});

export function CurveCrest({ color }: { color: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const el = ref.current, section = el?.parentElement;
    if (!el || !section || reduced) return;
    let raf = 0, visible = false, last = -1;
    const draw = () => {
      raf = 0;
      const vh = window.innerHeight;
      const p = Math.round(Math.min(1, Math.max(0, (vh - section.getBoundingClientRect().top) / (0.72 * vh))) * 1000) / 1000;
      if (p === last) return;
      last = p;
      const amp = 1 - Math.pow(1 - p, 2.2);
      const w = (12 + 310 * Math.pow(p, 4)) * (window.innerWidth < 768 ? 2 : 1);
      const pts = XS.map((x) => `${x.toFixed(2)}% ${(100 - (100 * amp) / Math.pow(1 + ((x - 50) / w) ** 2, 1.5)).toFixed(2)}%`);
      el.style.clipPath = `polygon(${pts.join(',')},100% 100%,0% 100%)`;
    };
    const queue = () => { if (visible && !raf) raf = requestAnimationFrame(draw); };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) { last = -1; queue(); } }, { rootMargin: '20% 0px' });
    io.observe(section);
    addEventListener('scroll', queue, { passive: true });
    addEventListener('resize', () => { last = -1; queue(); }, { passive: true });
    return () => { io.disconnect(); removeEventListener('scroll', queue); cancelAnimationFrame(raf); };
  }, [reduced]);

  if (reduced) return null;
  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 z-[1] h-[clamp(56px,16lvh,160px)] -translate-y-[calc(100%-1px)] max-md:h-[clamp(44px,9lvh,80px)]"
      style={{ background: color, clipPath: 'polygon(0% 100%,100% 100%,100% 100%,0% 100%)' }}
    />
  );
}
