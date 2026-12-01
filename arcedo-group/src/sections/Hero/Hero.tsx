import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { HeroA } from './HeroA';
import { HeroB } from './HeroB';
import { HeroC } from './HeroC';
import { getHeroVariant, setHeroVariant, type HeroVariant } from './heroVariant';

const OPTIONS: { v: HeroVariant; label: string; note: string }[] = [
  { v: 'a', label: 'A', note: 'Follow the sun' },
  { v: 'b', label: 'B', note: 'Three worlds' },
  { v: 'c', label: 'C', note: 'Montage' },
];

/** Review switcher: a small fixed control so the client can compare the two hero options. */
function HeroSwitch({ current }: { current: HeroVariant }) {
  // only while the hero is on screen, so it never covers content further down.
  // It stays mounted (hidden with CSS) and renders into <body>: the hero is moved into a ScrollTrigger
  // pin-spacer, so mounting/unmounting a sibling next to it would make React's DOM insert fail.
  const [show, setShow] = useState(true);
  useEffect(() => {
    const on = () => setShow(window.scrollY < window.innerHeight * 0.6);
    on(); window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  return createPortal(
    <div role="group" aria-label="Hero option for review" aria-hidden={!show} className={`transition-opacity duration-300 ${show ? 'opacity-100' : 'pointer-events-none opacity-0'} fixed right-4 top-[calc(var(--header-h)+10px)] z-[60] flex items-center gap-1 rounded-full bg-white/95 p-1 pl-3 text-[0.72rem] shadow-[0_10px_30px_-12px_rgba(2,98,166,.55)] ring-1 ring-[rgba(2,98,166,.15)] backdrop-blur-md`}>
      <span className="mr-1 font-semibold text-ink">Hero option</span>
      {OPTIONS.map((o) => {
        const on = o.v === current;
        return (
          <button key={o.v} type="button" aria-pressed={on} title={o.note} onClick={() => !on && setHeroVariant(o.v)}
            className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 font-semibold transition-colors ${on ? 'bg-blue text-white' : 'text-ink hover:bg-blue-mist'}`}>
            {o.label}<span className={`hidden font-normal sm:inline ${on ? 'text-white/85' : 'text-ink-soft'}`}>· {o.note}</span>
          </button>
        );
      })}
    </div>,
    document.body,
  );
}

export function Hero() {
  const [v] = useState(getHeroVariant);
  return (
    <>
      {v === 'a' ? <HeroA /> : v === 'b' ? <HeroB /> : <HeroC />}
      <HeroSwitch current={v} />
    </>
  );
}
