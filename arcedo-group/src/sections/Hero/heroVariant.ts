/*
 * Hero options for client review.
 *  A  "Follow the sun": the previous 3D tracker field (pointer steers the sun, aerial fly-over).
 *  B  "Three worlds, one system": three scenes, scroll wipes with a seam of light (cinematic corporate).
 *  C  "Montage": a full-bleed image montage with a centred headline; the media frames itself on scroll.
 * Pick with ?hero=a, ?hero=b or ?hero=c (shareable links); the last choice is remembered in this browser.
 * Once the client decides, set DEFAULT and remove the switcher (HeroSwitch in Hero.tsx).
 */
export type HeroVariant = 'a' | 'b' | 'c';
export const DEFAULT_HERO: HeroVariant = 'a';
const KEY = 'arcedo-hero';

export function getHeroVariant(): HeroVariant {
  if (typeof window === 'undefined') return DEFAULT_HERO;
  const q = new URLSearchParams(window.location.search).get('hero')?.toLowerCase();
  if (q === 'a' || q === 'b' || q === 'c') {
    try { localStorage.setItem(KEY, q); } catch { /* storage unavailable */ }
    return q;
  }
  try {
    const s = localStorage.getItem(KEY);
    if (s === 'a' || s === 'b' || s === 'c') return s;
  } catch { /* storage unavailable */ }
  return DEFAULT_HERO;
}

/** Switch and reload at the top (both heroes pin the page with ScrollTrigger, so a clean reload is safest). */
export function setHeroVariant(v: HeroVariant) {
  const url = new URL(window.location.href);
  url.searchParams.set('hero', v);
  url.hash = '';
  window.location.assign(url.toString());
}
