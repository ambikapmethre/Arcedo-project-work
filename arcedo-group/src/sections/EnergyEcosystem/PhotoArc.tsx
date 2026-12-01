import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { assets, type AssetKey } from '../../data/assets';

/*
 * Photo arc, adapted from the Delta Cafés "sensory profile" source (Details aa10510b…):
 *  • cards follow a semicircular path, auto-rotated to its tangent, duplicated to fill it;
 *  • spacing = arc length of the chord (min(card w, h) + gap), first card half a card in,
 *    cards beyond the usable extent are hidden;
 *  • the whole arc rotates −20° → +20° around its bottom centre, scrubbed by page scroll
 *    (start: element top − 25% of screen height reaching the viewport bottom; end: bottom/top).
 * Cards alternate white and navy frames with a caption above and below the photo.
 */
type Photo = { image: AssetKey; top: string; bottom: string };

export function PhotoArc({ photos, radius, cardW, gap, trigger, reduced, span = 0.5 }: { photos: Photo[]; radius: number; cardW: number; gap: number; trigger: React.RefObject<HTMLElement>; reduced: boolean; span?: number }) {
  const ring = useRef<HTMLDivElement>(null);
  const [slots, setSlots] = useState<{ x: number; y: number; rot: number }[]>([]);
  const list = [...photos, ...photos];
  const cardH = Math.round(cardW * 1.256);

  // place cards along the arc (positions as fractions of arc length, as in the source)
  useLayoutEffect(() => {
    const R = radius, w = Math.PI * R;
    const F = Math.min(cardW, cardH) + gap;
    const it = Math.min(1, Math.max(0, F / (2 * R)));
    const step = (2 * R * Math.asin(it)) / w;
    const j = (cardW * 0.5) / w, z = 1 - j;
    const out: { x: number; y: number; rot: number }[] = [];
    for (let k = 0; k < list.length; k++) {
      const f = j + k * step;
      if (f > z) break;
      if (Math.abs(f - 0.5) > span) continue; // keep only the upper part of the arc when asked
      out.push({ x: R - R * Math.cos(Math.PI * f), y: R - R * Math.sin(Math.PI * f), rot: 180 * f - 90 });
    }
    setSlots(out);
  }, [radius, cardW, cardH, gap, list.length, span]);

  // scroll-scrubbed rotation of the whole arc
  useEffect(() => {
    const el = ring.current, tr = trigger.current;
    if (!el || !tr || reduced) return;
    const tw = gsap.fromTo(el, { rotation: -20, transformOrigin: '50% 100%' }, {
      rotation: 20, ease: 'none',
      scrollTrigger: { trigger: tr, start: () => `top-=${screen.height * 0.25}px bottom`, end: 'bottom top', scrub: true, invalidateOnRefresh: true },
    });
    return () => { tw.scrollTrigger?.kill(); tw.kill(); };
  }, [trigger, reduced]);

  return (
    <div ref={ring} aria-hidden="true" className="pointer-events-none absolute" style={{ width: radius * 2, height: radius, left: -radius, top: -radius }}>
      {slots.map((s, k) => {
        const p = list[k];
        const dark = k % 2 === 1;
        return (
          <figure
            key={k}
            className={`absolute m-0 flex flex-col items-center justify-between shadow-[0_24px_48px_-28px_rgba(2,98,166,.55)] ${dark ? 'bg-navy text-white/70' : 'bg-white text-ink-soft'}`}
            style={{ width: cardW, height: cardH, left: s.x - cardW / 2, top: s.y - cardH / 2, transform: `rotate(${s.rot}deg)`, padding: cardW * 0.075 }}
          >
            <span className="text-[0.68rem] font-medium leading-none">{p.top}</span>
            <img src={assets[p.image].src} alt="" loading="lazy" className="my-[7%] w-full flex-1 object-cover" style={{ minHeight: 0 }} />
            <span className="text-[0.68rem] font-medium leading-none">{p.bottom}</span>
          </figure>
        );
      })}
    </div>
  );
}
