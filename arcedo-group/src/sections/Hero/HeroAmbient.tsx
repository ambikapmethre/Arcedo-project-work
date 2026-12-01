import { useEffect, useRef } from 'react';

/*
 * HeroAmbient: the "live" layer shared by hero options B and C, so the hero keeps breathing while nobody scrolls.
 *  rays     slow, warm sun rays from the top right (CSS, screen blend)
 *  flare    a soft warm glow that wanders very slowly
 *  motes    light particles that rise and sway like dust in sunlight; they ease away from the cursor
 *  streaks  now and then a thin current of light runs across the lower half (energy on the move)
 * One canvas, capped DPR, paused off screen and in hidden tabs. Not rendered for reduced motion (callers decide).
 */
type Mote = { x: number; y: number; r: number; vy: number; sw: number; ph: number; tw: number; warm: boolean; ox: number; oy: number };
type Streak = { x: number; y: number; len: number; v: number; amp: number; ph: number; warm: boolean; life: number };

export function HeroAmbient({ density = 1, streaks = true, rays = true, className = '' }: { density?: number; streaks?: boolean; rays?: boolean; className?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = canvas.current;
    const ctx = cv?.getContext('2d');
    if (!cv || !ctx) return;
    let W = 0, H = 0, dpr = 1, raf = 0, visible = true, last = performance.now(), nextStreak = 1200;
    const px = { x: -9999, y: -9999 };
    let motes: Mote[] = [];
    const lines: Streak[] = [];

    const mk = (anyY: boolean): Mote => ({
      x: Math.random() * W, y: anyY ? Math.random() * H : H + 10 + Math.random() * 40,
      r: 0.6 + Math.random() ** 2 * 2.1, vy: 9 + Math.random() * 22, sw: 6 + Math.random() * 18, ph: Math.random() * 6.28,
      tw: 0.6 + Math.random() * 1.6, warm: Math.random() < 0.22, ox: 0, oy: 0,
    });
    const size = () => {
      const r = cv.getBoundingClientRect();
      dpr = Math.min(2, devicePixelRatio || 1);
      W = r.width; H = r.height;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round(Math.min(90, (W * H) / 16000) * density);
      motes = Array.from({ length: n }, () => mk(true));
    };

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (!visible || document.hidden) return;
      const t = now / 1000;
      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'lighter';

      for (const m of motes) {
        m.y -= m.vy * dt;
        if (m.y < -12) Object.assign(m, mk(false));
        // ease away from the cursor
        const dx = m.x + m.ox - px.x, dy = m.y + m.oy - px.y, d2 = dx * dx + dy * dy;
        if (d2 < 140 * 140) { const f = (1 - Math.sqrt(d2) / 140) * 1.8; m.ox += (dx / (Math.sqrt(d2) + 1)) * f; m.oy += (dy / (Math.sqrt(d2) + 1)) * f; }
        m.ox *= 0.96; m.oy *= 0.96;
        const x = m.x + Math.sin(t * 0.6 + m.ph) * m.sw + m.ox, y = m.y + m.oy;
        const edge = Math.min(1, y / (H * 0.15), (H - y) / (H * 0.2));
        const a = Math.max(0, edge) * (0.35 + 0.45 * (0.5 + 0.5 * Math.sin(t * m.tw + m.ph)));
        const g = ctx.createRadialGradient(x, y, 0, x, y, m.r * 4);
        const c = m.warm ? '254,151,50' : '255,255,255';
        g.addColorStop(0, `rgba(${c},${a})`); g.addColorStop(0.35, `rgba(${c},${a * 0.45})`); g.addColorStop(1, `rgba(${c},0)`);
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(x, y, m.r * 4, 0, 6.283); ctx.fill();
      }

      if (streaks) {
        nextStreak -= dt * 1000;
        if (nextStreak <= 0 && lines.length < 3) {
          nextStreak = 1800 + Math.random() * 2600;
          lines.push({ x: -0.3 * W, y: H * (0.55 + Math.random() * 0.38), len: W * (0.18 + Math.random() * 0.14), v: W * (0.32 + Math.random() * 0.22), amp: 8 + Math.random() * 22, ph: Math.random() * 6.28, warm: Math.random() < 0.6, life: 0 });
        }
        for (let i = lines.length - 1; i >= 0; i--) {
          const s = lines[i];
          s.x += s.v * dt; s.life += dt;
          if (s.x - s.len > W) { lines.splice(i, 1); continue; }
          const c = s.warm ? '254,151,50' : '255,255,255';
          const tail = s.x - s.len, steps = 24;
          const yAt = (x: number) => s.y + Math.sin(x / W * 5 + s.ph) * s.amp;
          const grad = ctx.createLinearGradient(tail, 0, s.x, 0);
          grad.addColorStop(0, `rgba(${c},0)`); grad.addColorStop(0.85, `rgba(${c},.38)`); grad.addColorStop(1, `rgba(${c},.85)`);
          ctx.strokeStyle = grad; ctx.lineWidth = 1.2; ctx.lineCap = 'round';
          ctx.beginPath();
          for (let k = 0; k <= steps; k++) { const x = tail + (s.len * k) / steps; k ? ctx.lineTo(x, yAt(x)) : ctx.moveTo(x, yAt(x)); }
          ctx.stroke();
          // bright head
          const hy = yAt(s.x), hg = ctx.createRadialGradient(s.x, hy, 0, s.x, hy, 14);
          hg.addColorStop(0, `rgba(${c},.7)`); hg.addColorStop(1, `rgba(${c},0)`);
          ctx.fillStyle = hg; ctx.beginPath(); ctx.arc(s.x, hy, 14, 0, 6.283); ctx.fill();
        }
      }
    };

    size();
    const ro = new ResizeObserver(size); ro.observe(cv);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }); io.observe(cv);
    const move = (e: PointerEvent) => { const r = cv.getBoundingClientRect(); px.x = e.clientX - r.left; px.y = e.clientY - r.top; };
    const out = () => { px.x = px.y = -9999; };
    addEventListener('pointermove', move, { passive: true });
    document.addEventListener('pointerleave', out);
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); removeEventListener('pointermove', move); document.removeEventListener('pointerleave', out); };
  }, [density, streaks]);

  return (
    <div aria-hidden="true" className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
      {rays && (
        <>
          <div className="absolute -right-[20%] -top-[45%] h-[150%] w-[90%] origin-[70%_10%] animate-[heroRays_22s_ease-in-out_infinite_alternate] mix-blend-screen [background:repeating-conic-gradient(from_200deg_at_75%_8%,rgba(255,226,190,0)_0deg,rgba(255,226,190,.07)_4deg,rgba(255,226,190,0)_9deg,rgba(255,226,190,0)_15deg)] [mask-image:radial-gradient(ellipse_70%_60%_at_75%_10%,#000,transparent_75%)]" />
          <div className="absolute right-[6%] top-[4%] h-[46vmin] w-[46vmin] animate-[heroFlare_30s_ease-in-out_infinite_alternate] rounded-full mix-blend-screen [background:radial-gradient(circle,rgba(254,151,50,.22),rgba(254,151,50,.08)_40%,rgba(254,151,50,0)_70%)]" />
        </>
      )}
      <canvas ref={canvas} className="absolute inset-0 h-full w-full" />
    </div>
  );
}
