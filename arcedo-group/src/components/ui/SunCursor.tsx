import { useEffect, useRef } from 'react';

/*
 * The site cursor: a small sun.
 *  core    a glowing sun-orange core, glued to the pointer.
 *  corona  a ring of tapered rays that turns slowly and trails the core with a soft lag.
 *  hover   over anything clickable the rays open out, a warm halo fills in and the core draws in.
 *  press   the sun tightens; on release it sends out a ring of light.
 *  text    over text fields the native caret returns.
 * Desktop with a fine pointer only, and not under reduced motion (the static CSS sun cursor is the fallback).
 */
const CLICKABLE = 'a, button, [role="button"], label, summary, select, .cursor-pointer, [data-cursor="pointer"]';
const TEXT = 'input:not([type="checkbox"]):not([type="radio"]):not([type="submit"]):not([type="button"]), textarea, [contenteditable="true"]';

/* 12 tapered rays, alternating long and short */
const RAYS = Array.from({ length: 12 }, (_, k) => {
  const a = (k * 30 * Math.PI) / 180, long = k % 2 === 0;
  const r0 = 11, r1 = long ? 19 : 15.5, w = long ? 0.13 : 0.1;
  const p = (r: number, d: number) => `${(24 + r * Math.cos(a + d)).toFixed(2)} ${(24 + r * Math.sin(a + d)).toFixed(2)}`;
  return `M${p(r0, -w)} L${p(r1, 0)} L${p(r0, w)} Z`;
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
      const target = down ? 0.78 : hover ? 1.55 : 1;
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
          <circle className="halo" cx="24" cy="24" r="17" />
          <g className="rays">{RAYS.map((d, k) => <path key={k} d={d} />)}</g>
          <circle className="rim" cx="24" cy="24" r="8.5" />
        </svg>
      </div>
      <div ref={core} className="sun-cursor-core" style={{ opacity: 0 }}><span /></div>
      <div ref={burstHost} />
    </div>
  );
}
