import { useEffect, useRef, useState, type CSSProperties, type MouseEvent, type ReactNode } from 'react';
import { Arrow, Reveal, RevealHeading } from '../components/ui';
import { assets, posOf, type AssetKey } from '../data/assets';
import { companies } from '../data/companies';
import { Link } from '../router';
import { useScrollTo } from '../components/motion/SmoothScroll';
import { Faq } from './kit';
import './biz.css';

/* Business Solutions design system: shared by /business-solutions/ and its company pages only.
   Light editorial heroes (three compositions), a sticky in-page section bar, hairline lists instead of card grids,
   a process rail, an image-led explorer, data sheets, full-bleed image bands and a related-business rail. */

type Crumb = { label: string; to?: string };
export type Fact = { pre?: string; v: string; l?: string };

const isExt = (to: string) => /^(https?:|mailto:)/.test(to);

/** Primary action: the site's orange button. Hash and external links stay plain anchors. */
/** In-page jump that clears the header and the sticky section bar, then moves focus to the target. */
function useJump() {
  const scrollTo = useScrollTo();
  return (e: MouseEvent<HTMLAnchorElement>) => {
    const id = e.currentTarget.getAttribute('href')?.slice(1);
    const el = id ? document.getElementById(id) : null;
    if (!el || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    const bars = (document.querySelector('header')?.getBoundingClientRect().height ?? 76) + (document.querySelector('.bzn')?.getBoundingClientRect().height ?? 0);
    scrollTo(el, -Math.round(bars) + 1);
    history.replaceState(history.state, '', `#${id}`);
    if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
    el.focus({ preventScroll: true });
  };
}

export function BzCta({ to, children, ghost }: { to: string; children: ReactNode; ghost?: boolean }) {
  const cls = `btn${ghost ? ' btn--ink' : ''}`;
  const jump = useJump();
  if (to.startsWith('#') || isExt(to)) {
    return <a href={to} className={cls} onClick={to.startsWith('#') ? jump : undefined} {...(/^https?:/.test(to) ? { target: '_blank', rel: 'noopener noreferrer' } : {})}><span>{children}</span><Arrow /></a>;
  }
  return <Link to={to} className={cls}><span>{children}</span><Arrow /></Link>;
}

/** Secondary action: text with an animated underline. */
export function BzLink({ to, children, light }: { to: string; children: ReactNode; light?: boolean }) {
  const cls = `bz-link${light ? ' bz-link--light' : ''}`;
  const jump = useJump();
  const inner = <><span className="bz-link-t">{children}</span><span aria-hidden="true" className="bz-link-a">→</span></>;
  if (to.startsWith('#') || isExt(to)) return <a href={to} className={cls} onClick={to.startsWith('#') ? jump : undefined} {...(/^https?:/.test(to) ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{inner}</a>;
  return <Link to={to} className={cls}>{inner}</Link>;
}

/* ------------------------------------------------------------------ hero */
/** Light editorial hero. layout: 'bleed' (photograph runs to the right edge), 'frame' (framed portrait photograph),
 *  'wide' (headline over a cinematic full-width photograph). */
export function BzHero({ crumbs, logo, logoAlt, title, accent, lead, image, layout = 'bleed', cta, cta2, facts, caption }: {
  crumbs: Crumb[]; logo?: string; logoAlt?: string; title: string; accent?: string; lead: string; image: AssetKey;
  layout?: 'bleed' | 'frame' | 'wide' | 'home'; cta?: { label: string; to: string }; cta2?: { label: string; to: string }; facts?: Fact[]; caption?: string;
}) {
  const a = assets[image];
  const cap = caption;
  const text = (
    <>
      <nav aria-label="Breadcrumb" className="bzh-crumbs">
        <ol>
          {crumbs.map((c, i) => (
            <li key={c.label}>
              {i > 0 && <span aria-hidden="true" className="text-sun">/</span>}
              {c.to ? <Link to={c.to} className="link-u">{c.label}</Link> : <span aria-current="page">{c.label}</span>}
            </li>
          ))}
        </ol>
      </nav>
      {logo && <Reveal className="bzh-logo"><img src={logo} alt={logoAlt ?? ''} /></Reveal>}
      <RevealHeading as="h1" id="page-title" className="bzh-title" lines={accent ? [title, <span className="text-sun">{accent}</span>] : [title]} />
    </>
  );
  const body = (
    <>
      <Reveal delay={200}><p className="bzh-lead">{lead}</p></Reveal>
      {(cta || cta2) && (
        <Reveal delay={320} className="bzh-ctas">
          {cta && <BzCta to={cta.to}>{cta.label}</BzCta>}
          {cta2 && <BzLink to={cta2.to}>{cta2.label}</BzLink>}
        </Reveal>
      )}
    </>
  );
  const fig = (
    <figure className="bzh-fig">
      <div className="rv-mask is-in bzh-img"><img src={a.src} alt={a.alt} fetchPriority="high" className={posOf(image)} /></div>
      {cap && <figcaption>{cap}</figcaption>}
    </figure>
  );
  const factList = facts && (
    <ul className="bzh-facts">
      {facts.map((f, i) => (
        <Reveal as="li" key={f.v} delay={420 + i * 80} className="bzh-fact">
          {f.pre && <span className="bzh-fact-pre">{f.pre}</span>}
          <span className="bzh-fact-v num">{f.v}</span>
          {f.l && <span className="bzh-fact-l">{f.l}</span>}
        </Reveal>
      ))}
    </ul>
  );
  if (layout === 'home') {
    return (
      <section aria-labelledby="page-title" className="bzh bzh--home">
        <div className="wrap bzh-home">
          <div className="bzh-home-head">{text}</div>
          {fig}
          <div className="bzh-home-body">{body}{factList}</div>
        </div>
      </section>
    );
  }
  return (
    <section aria-labelledby="page-title" className={`bzh bzh--${layout}`}>
      {layout === 'wide' ? (
        <>
          <div className="wrap bzh-wide-top">
            <div>{text}</div>
            <div className="bzh-wide-body">{body}</div>
          </div>
          {fig}
        </>
      ) : (
        <div className="wrap bzh-grid">
          <div className="bzh-text">{text}{body}</div>
          {fig}
        </div>
      )}
      {factList && <div className="wrap">{factList}</div>}
    </section>
  );
}

/* ------------------------------------------------------------------ sticky section bar */
/** Sticky in-page navigation with scroll spy; the last item is the enquiry form. */
export function BzNav({ name, items }: { name: string; items: [string, string][] }) {
  const [active, setActive] = useState(items[0]?.[0]);
  const jump = useJump();
  const list = useRef<HTMLUListElement>(null);
  useEffect(() => {
    const ul = list.current; const a = ul?.querySelector<HTMLElement>('[aria-current]');
    if (!ul || !a || ul.scrollWidth <= ul.clientWidth) return;
    ul.scrollTo({ left: Math.max(0, a.offsetLeft - ul.offsetLeft - 40), behavior: 'smooth' });
  }, [active]);
  useEffect(() => {
    const els = items.map(([id]) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => { if (e.isIntersecting) setActive(e.target.id); });
    }, { rootMargin: '-40% 0px -55% 0px' });
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [items]);
  return (
    <nav aria-label={`${name}: on this page`} className="bzn">
      <div className="wrap bzn-in">
        <p className="bzn-name">{name}</p>
        <ul ref={list} className="bzn-list" onScroll={(e) => e.currentTarget.toggleAttribute('data-scrolled', e.currentTarget.scrollLeft > 4)}>
          {items.map(([id, label]) => (
            <li key={id}><a href={`#${id}`} aria-current={active === id ? 'location' : undefined} className="bzn-a" onClick={jump}>{label}</a></li>
          ))}
        </ul>
        <a href="#enquire" className="bzn-cta" onClick={jump}>Inquire<Arrow /></a>
      </div>
    </nav>
  );
}

/* ------------------------------------------------------------------ section shell + heading */
export function BzSection({ id, tone = 'white', children, className = '', bg }: { id?: string; tone?: 'white' | 'paper' | 'blue'; children: ReactNode; className?: string; bg?: AssetKey }) {
  return (
    <section id={id} aria-labelledby={id ? `${id}-t` : undefined} className={`bzs bzs--${tone}${bg ? ' bzs--photo' : ''} ${className}`}>
      {bg && <div aria-hidden="true" className="bzs-bg"><img src={assets[bg].src} alt="" loading="lazy" decoding="async" /></div>}
      <div className="wrap">{children}</div>
    </section>
  );
}

/** A photograph block (real photography only; renders nothing without one). */
export function BzPhoto({ image, ratio = 'wide', className = '' }: { image?: AssetKey; ratio?: 'wide' | 'cine' | 'tall' | 'card' | 'pano'; className?: string }) {
  if (!image) return null;
  const a = assets[image];
  return (
    <Reveal className={`bzph-wrap ${className}`}>
      <figure className={`bzph bzph--${ratio}`}>
        <img src={a.src} alt={a.alt} loading="lazy" decoding="async" />
      </figure>
    </Reveal>
  );
}

/** Content beside a photograph that stays in view while the content scrolls. */
export function BzAside({ image, children, reverse }: { image?: AssetKey; children: ReactNode; reverse?: boolean }) {
  if (!image) return <div className="bzas-body bzas-body--solo">{children}</div>;
  return (
    <div className={`bzas${reverse ? ' bzas--rev' : ''}`}>
      <div className="bzas-fig"><BzPhoto image={image} ratio="tall" /></div>
      <div className="bzas-body">{children}</div>
    </div>
  );
}

/** Asymmetric section heading: title on the left, the introduction set against it on the right. */
export function BzHead({ id, title, accent, intro, light, aside }: { id?: string; title: string; accent?: string; intro?: ReactNode; light?: boolean; aside?: ReactNode }) {
  return (
    <div className={`bz-head${light ? ' bz-head--light' : ''}${intro || aside ? '' : ' bz-head--solo'}`}>
      <RevealHeading id={id ? `${id}-t` : undefined} className="bz-h2" lines={[<>{title}{title && accent ? ' ' : ''}{accent && <span className="text-sun">{accent}</span>}</>]} />
      {(intro || aside) && <Reveal delay={140} className="bz-head-intro">{intro && <p>{intro}</p>}{aside}</Reveal>}
    </div>
  );
}

/* ------------------------------------------------------------------ numbered hairline index */
export function BzIndex({ items, cols = 1, light }: { items: { title: string; text: ReactNode }[]; cols?: 1 | 2; light?: boolean }) {
  return (
    <ol className={`bzi bzi--${cols}${light ? ' bzi--light' : ''}`}>
      {items.map((it, i) => (
        <Reveal as="li" key={it.title} delay={(i % (cols === 2 ? 2 : 6)) * 70} className="bzi-row">
          <span aria-hidden="true" className="num bzi-n">{String(i + 1).padStart(2, '0')}</span>
          <h3 className="bzi-t">{it.title}</h3>
          <p className="bzi-p">{it.text}</p>
        </Reveal>
      ))}
    </ol>
  );
}

/* ------------------------------------------------------------------ process rail */
export function BzRail({ items, light, image, reverse }: { items: { title: string; text: string }[]; light?: boolean; image?: AssetKey; reverse?: boolean }) {
  return (
    <div className={image ? `bzr-wrap${reverse ? ' bzr-wrap--rev' : ''}` : undefined}>
    {image && <BzPhoto image={image} ratio="tall" className="bzr-photo" />}
    <ol className={`bzr${light ? ' bzr--light' : ''}`} style={{ '--n': items.length } as CSSProperties}>
      {items.map((s, i) => (
        <Reveal as="li" key={s.title} delay={i * 110} className="bzr-step">
          <span aria-hidden="true" className="num bzr-dot">{String(i + 1).padStart(2, '0')}</span>
          <h3 className="bzr-t">{s.title}</h3>
          <p className="bzr-p">{s.text}</p>
        </Reveal>
      ))}
    </ol>
    </div>
  );
}

/* ------------------------------------------------------------------ image-led explorer */
export type ExploreItem = { title: string; text: ReactNode; image?: AssetKey; meta?: string; big?: string };
/** A list beside one large stage; hovering, focusing or tapping an item brings it forward. Items without a photograph show a brand panel. */
export function BzExplorer({ items, reverse }: { items: ExploreItem[]; reverse?: boolean }) {
  const [on, setOn] = useState(0);
  return (
    <div className={`bze${reverse ? ' bze--rev' : ''}`}>
      <ol className="bze-list">
        {items.map((it, i) => (
          <Reveal as="li" key={it.title} delay={i * 60}>
            <div className={`bze-item${on === i ? ' is-on' : ''}`}>
              <button type="button" aria-expanded={on === i} onClick={() => setOn(i)} onMouseEnter={() => setOn(i)} onFocus={() => setOn(i)} className="bze-btn">
                <span aria-hidden="true" className="num bze-n">{String(i + 1).padStart(2, '0')}</span>
                <span className="bze-t">{it.title}</span>
                {it.meta && <span className="bze-meta">{it.meta}</span>}
              </button>
              <div className="bze-body"><div>
                {it.image && <img src={assets[it.image].src} alt={assets[it.image].alt} loading="lazy" className="bze-thumb" />}
                <p className="bze-p">{it.text}</p>
              </div></div>
            </div>
          </Reveal>
        ))}
      </ol>
      <Reveal className="bze-stage">
        {items.map((it, i) => it.image ? (
          <img key={it.title} src={assets[it.image].src} alt="" aria-hidden="true" loading="lazy" className={`bze-img${on === i ? ' is-on' : ''}`} />
        ) : (
          <div key={it.title} aria-hidden="true" className={`bze-img bze-panel${on === i ? ' is-on' : ''}`}><span>{it.big ?? it.title}</span></div>
        ))}
        <span aria-hidden="true" className="bze-shade" />
        <div aria-hidden="true" className="bze-cap">
          {items.map((it, i) => (
            <p key={it.title} className={`bze-cap-i${on === i ? ' is-on' : ''}`}>
              <span className="num">{String(i + 1).padStart(2, '0')}</span>{it.title}
            </p>
          ))}
        </div>
      </Reveal>
    </div>
  );
}

/* ------------------------------------------------------------------ data sheet */
export function BzSpecs({ rows, light }: { rows: { k: string; v: ReactNode }[]; light?: boolean }) {
  return (
    <dl className={`bzd${light ? ' bzd--light' : ''}`}>
      {rows.map((r, i) => (
        <Reveal key={r.k} delay={(i % 2) * 80} className="bzd-row"><dt>{r.k}</dt><dd>{r.v}</dd></Reveal>
      ))}
    </dl>
  );
}

/* ------------------------------------------------------------------ large figures */
export function BzFigures({ items, light }: { items: Fact[]; light?: boolean }) {
  return (
    <dl className={`bzf${light ? ' bzf--light' : ''}`} style={{ '--n': items.length } as CSSProperties}>
      {items.map((f, i) => (
        <Reveal key={f.l} delay={i * 90} className="bzf-i"><dd className="num">{f.v}</dd><dt>{f.l}</dt></Reveal>
      ))}
    </dl>
  );
}

/* ------------------------------------------------------------------ full-bleed photograph band */
export function BzBand({ id, image, caption, children, align = 'left' }: { id?: string; image?: AssetKey; caption?: string; children: ReactNode; align?: 'left' | 'right' }) {
  const a = image ? assets[image] : undefined;
  const cap = caption;
  return (
    <section id={id} aria-labelledby={id ? `${id}-t` : undefined} className={`bzb bzb--${align}${a ? '' : ' bzb--brand'}`}>
      {a && <img src={a.src} alt={a.alt} loading="lazy" className="bzb-img" />}
      <span aria-hidden="true" className="bzb-shade" />
      <div className="wrap bzb-in"><Reveal className="bzb-card">{children}</Reveal></div>
      {cap && <p className="bzb-cap">{cap}</p>}
    </section>
  );
}

/* ------------------------------------------------------------------ project ledger */
export function BzLedger({ rows, image, reverse }: { rows: { cap: string; title: string; meta: string }[]; image?: AssetKey; reverse?: boolean }) {
  const list = (
    <ul className="bzl">
      {rows.map((r, i) => {
        const m = r.cap.match(/^([\d.]+)\s*(.*)$/);
        return (
          <Reveal as="li" key={r.cap + r.title} delay={i * 60} className="bzl-row">
            <p className="bzl-cap"><span className="num">{m ? m[1] : r.cap}</span>{m && <span className="bzl-u">{m[2]}</span>}</p>
            <p className="bzl-t">{r.title}</p>
            <p className="bzl-m">{r.meta}</p>
          </Reveal>
        );
      })}
    </ul>
  );
  if (!image) return list;
  return <div className={`bzl-split${reverse ? ' bzl-split--rev' : ''}`}><div className="bzl-fig"><BzPhoto image={image} ratio="tall" /></div>{list}</div>;
}

/* ------------------------------------------------------------------ FAQ */
export function BzFaq({ id = 'faq', items }: { id?: string; items: { q: string; a: ReactNode }[] }) {
  return (
    <section id={id} aria-labelledby={`${id}-t`} className="bzs bzs--paper">
      <div className="wrap bzq">
        <div className="bzq-head">
          <RevealHeading id={`${id}-t`} className="bz-h2" lines={[<>Frequently asked <span className="text-sun">questions</span></>]} />
        </div>
        <Reveal delay={100} className="bzq-list"><Faq items={items} /></Reveal>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ related businesses */
/** Company descriptions exactly as in the draft's "Our businesses" menu (Arcedo Group.md). */
export const MENU: Record<string, string> = {
  'arcedo-systems': 'Solar EPC, engineering consultancy and O&M',
  'alt-plus': 'Clean power from solar plants we own and run',
  suryon: 'Rooftop solar for homes and communities',
  storen: 'Battery energy storage and microgrids',
  'as-mena': 'Our UAE company, in Dubai',
  'vigor-ev': 'DC fast EV charging and networks',
  ecoloop: 'Recycling for solar panels and batteries',
};

export function BzRelated({ current }: { current: string }) {
  /* A S MENA has no page of its own yet, so it is not offered as a related business */
  const others = companies.filter((c) => c.id !== current && c.id !== 'as-mena' && MENU[c.id]);
  return (
    <section aria-labelledby="bz-rel-t" className="bzs bzs--white bz-rel">
      <div className="wrap">
        <div className="bz-head">
          <RevealHeading id="bz-rel-t" className="bz-h2" lines={[<>Our <span className="text-sun">businesses</span></>]} />
        </div>
        <ul className="bzx">
          {others.map((c, i) => {
            return (
              <Reveal as="li" key={c.id} delay={i * 70} className="bzx-i">
                <Link to={c.route} className="bzx-a">
                  <span className="bzx-ph bzx-ph--logo"><img src={c.logo} alt="" loading="lazy" /></span>
                  <span className="bzx-body">
                    <span className="bzx-name">{c.name}</span>
                    <span className="bzx-role">{MENU[c.id]}</span>
                    <span aria-hidden="true" className="bzx-go"><Arrow /></span>
                  </span>
                </Link>
              </Reveal>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

/** Anchor target for the shared enquiry form, so "Enquire" links land on it. */
export function BzEnquire({ children }: { children: ReactNode }) {
  return <div id="enquire" className="scroll-mt-[var(--header-h)]">{children}</div>;
}
