import { useEffect, useRef } from 'react';

/*
 * The site cursor: the Arcedo logo sun, closed into a full circle.
 *  sun     the logo's thick orange ring with eight rounded rays set apart from it (the logo shows half of them);
 *          it trails the pointer with a soft lag, and its rays turn slowly.
 *  core    a small dot glued to the exact pointer position, for precise aim.
 *  hover   over anything clickable the sun grows, its rays open out and a warm glow fills the ring.
 *  press   the sun tightens; on release it sends out a ring of light.
 *  text    over text fields the native caret returns.
 * Desktop with a fine pointer only, and not under reduced motion (the static CSS sun cursor is the fallback).
 */
const CLICKABLE = 'a, button, [role="button"], label, summary, select, .cursor-pointer, [data-cursor="pointer"]';
const TEXT = 'input:not([type="checkbox"]):not([type="radio"]):not([type="submit"]):not([type="button"]), textarea, [contenteditable="true"]';

/* eight rays at 45°, turned a little off the axes as in the logo */
const RAYS = Array.from({ length: 8 }, (_, k) => {
  const a = ((k * 45 - 5) * Math.PI) / 180;
  const p = (r: number) => `${(24 + r * Math.cos(a)).toFixed(2)} ${(24 + r * Math.sin(a)).toFixed(2)}`;
  return `M${p(12.2)} L${p(16.4)}`;
});

export function SunCursor() {
  const core = useRef<HTMLDivElement>(null);
  const corona = useRef<HTMLDivElement>(null);
  const burstHost = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const c = core.current, r = corona.current, host = burstHost.current;
    if (!fine || reduced || !c || !r || !host) return;

    document.documentElement.classList.add('sun-cursor');
    const m = { x: innerWidth / 2, y: innerHeight / 2 }, p = { ...m };
    let hover = false, down = false, text = false, shown = false, raf = 0, s = 1;

    const setState = () => {
      c.dataset.hover = String(hover); r.dataset.hover = String(hover);
      c.dataset.down = String(down); r.dataset.down = String(down);
      const vis = shown && !text ? '1' : '0';
      c.style.opacity = vis; r.style.opacity = vis;
    };
    const move = (e: PointerEvent) => {
      m.x = e.clientX; m.y = e.clientY;
      if (!shown) { p.x = m.x; p.y = m.y; shown = true; }
      const t = e.target as Element | null;
      hover = !!t?.closest?.(CLICKABLE);
      text = !!t?.closest?.(TEXT);
      setState();
    };
    const leave = () => { shown = false; setState(); };
    const press = () => { down = true; setState(); };
    const release = (e: PointerEvent) => {
      down = false; setState();
      const b = document.createElement('span');
      b.className = 'sun-cursor-burst';
      b.style.left = `${e.clientX}px`; b.style.top = `${e.clientY}px`;
      host.appendChild(b);
      b.addEventListener('animationend', () => b.remove(), { once: true });
    };
    let last = performance.now();
    const tick = (now: number) => {
      // time-based easing: the trail feels the same at 30 or 144 fps
      const dt = Math.min(0.1, (now - last) / 1000); last = now;
      const k = 1 - Math.exp(-dt * 16), ks = 1 - Math.exp(-dt * 14);
      p.x += (m.x - p.x) * k; p.y += (m.y - p.y) * k;
      const target = down ? 0.8 : hover ? 1.25 : 1;
      s += (target - s) * ks;
      c.style.transform = `translate3d(${m.x}px, ${m.y}px, 0)`;
      r.style.transform = `translate3d(${p.x}px, ${p.y}px, 0) scale(${s.toFixed(3)})`;
      raf = requestAnimationFrame(tick);
    };
    addEventListener('pointermove', move, { passive: true });
    addEventListener('pointerdown', press);
    addEventListener('pointerup', release);
    document.addEventListener('pointerleave', leave);
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener('pointermove', move);
      removeEventListener('pointerdown', press);
      removeEventListener('pointerup', release);
      document.removeEventListener('pointerleave', leave);
      document.documentElement.classList.remove('sun-cursor');
    };
  }, []);

  return (
    <div aria-hidden="true" className="sun-cursor-layer">
      <div ref={corona} className="sun-cursor-corona" style={{ opacity: 0 }}>
        <svg viewBox="0 0 48 48" width="48" height="48">
          <circle className="halo" cx="24" cy="24" r="7.6" />
          <g className="rays">{RAYS.map((d, k) => <path key={k} d={d} />)}</g>
          <circle className="ring" cx="24" cy="24" r="7.6" />
        </svg>
      </div>
      <div ref={core} className="sun-cursor-core" style={{ opacity: 0 }}><span /></div>
      <div ref={burstHost} />
    </div>
  );
}
