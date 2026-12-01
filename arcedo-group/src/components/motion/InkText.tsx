import { useEffect, useMemo, useRef, type ElementType } from 'react';
import { useReducedMotion } from '../../hooks';

/**
 * Sequential text inking (adapted from the Details reference "Savvia").
 * The paragraph fades in over its first 40 progress units (quintic smootherstep), then each
 * character darkens from 0.2 to 1 across overlapping 10-unit ramps, left to right.
 * Progress runs from (top − 80% vh) to (bottom − 80% vh). Text is unchanged and stays readable to
 * assistive tech (one visually hidden copy; the per-character copy is aria-hidden).
 */
const smoother = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);

export function InkText({ text, as: Tag = 'p', className = '' }: { text: string; as?: ElementType; className?: string }) {
  const reduced = useReducedMotion();
  const root = useRef<HTMLElement>(null);
  const words = useMemo(() => text.split(' '), [text]);

  useEffect(() => {
    const el = root.current;
    if (!el || reduced) return;
    const chars = Array.from(el.querySelectorAll<HTMLSpanElement>('[data-ch]'));
    const n = chars.length;
    const total = 40 + n + 10;
    let raf = 0, visible = false;
    const prev = new Float32Array(n).fill(-1);
    let prevBlock = -1;
    const draw = () => {
      raf = 0;
      const r = el.getBoundingClientRect(), off = window.innerHeight * 0.8;
      const p = Math.min(1, Math.max(0, (off - r.top) / Math.max(r.height, window.innerHeight * 0.35))); // one short paragraph: stretch the range so it reads, not flashes
      const u = p * total;
      const block = Math.round(smoother(Math.min(1, u / 40)) * 1000) / 1000;
      if (block !== prevBlock) { el.style.opacity = String(block); prevBlock = block; }
      for (let i = 0; i < n; i++) {
        const o = Math.round((0.2 + 0.8 * Math.min(1, Math.max(0, (u - 40 - i) / 10))) * 50) / 50; // quantised to 0.02
        if (o !== prev[i]) { chars[i].style.opacity = String(o); prev[i] = o; }
      }
    };
    const queue = () => { if (visible && !raf) raf = requestAnimationFrame(draw); };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; queue(); }, { rootMargin: '25% 0px' });
    io.observe(el);
    addEventListener('scroll', queue, { passive: true });
    addEventListener('resize', queue, { passive: true });
    return () => { io.disconnect(); removeEventListener('scroll', queue); removeEventListener('resize', queue); cancelAnimationFrame(raf); };
  }, [reduced, text]);

  if (reduced) return <Tag className={className}>{text}</Tag>;
  return (
    <Tag ref={root} className={className} style={{ opacity: 0, transition: 'opacity .35s ease-out' }}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((w, wi) => (
          <span key={wi}>
            <span className="inline-block whitespace-nowrap">
              {[...w].map((c, ci) => <span key={ci} data-ch style={{ opacity: 0.2 }}>{c}</span>)}
            </span>
            {wi < words.length - 1 && ' '}
          </span>
        ))}
      </span>
    </Tag>
  );
}
