import { type ElementType, type ReactNode, type CSSProperties } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { useReveal } from '../../hooks';

export function Arrow() {
  return <span className="arr" aria-hidden="true"><ArrowUpRight size={18} strokeWidth={2} /></span>;
}

type BtnProps = { href: string; children: ReactNode; variant?: 'sun' | 'ghost' | 'ink'; onClick?: (e: React.MouseEvent<HTMLAnchorElement>) => void; className?: string };
export function Button({ href, children, variant = 'sun', onClick, className = '' }: BtnProps) {
  const v = variant === 'ghost' ? ' btn--ghost' : variant === 'ink' ? ' btn--ink' : '';
  return (
    <a href={href} onClick={onClick} className={`btn${v} ${className}`}>
      <span>{children}</span>
      <Arrow />
    </a>
  );
}

/** Multi-line headline with masked line reveals. Text stays real, selectable and readable. */
export function RevealHeading({ lines, as: Tag = 'h2', className = '', delay = 0, id }: { lines: ReactNode[]; as?: ElementType; className?: string; delay?: number; id?: string }) {
  const ref = useReveal<HTMLHeadingElement>();
  return (
    <Tag ref={ref} id={id} className={className}>
      {lines.map((l, i) => (
        <span className="rv-line" key={i} style={{ '--i': i, '--d': `${delay}ms` } as CSSProperties}>
          <span>{l}</span>
        </span>
      ))}
    </Tag>
  );
}

export function Reveal({ children, as: Tag = 'div', className = '', delay = 0, style }: { children: ReactNode; as?: ElementType; className?: string; delay?: number; style?: CSSProperties }) {
  const ref = useReveal<HTMLElement>();
  return <Tag ref={ref} className={`rv ${className}`} style={{ '--d': `${delay}ms`, ...style } as CSSProperties}>{children}</Tag>;
}

export function SectionLabel({ index, children, tone = 'dark' }: { index: string; children: ReactNode; tone?: 'dark' | 'light' }) {
  return (
    <p className={`label flex items-center gap-3 ${tone === 'light' ? 'text-white/70' : 'text-ink-soft'}`}>
      <span className={tone === 'light' ? 'text-sun' : 'text-[var(--sun-text)]'}>{index}</span>
      <span className={`h-px w-8 ${tone === 'light' ? 'bg-white/30' : 'bg-ink/25'}`} aria-hidden="true" />
      {children}
    </p>
  );
}

/** Image with a fallback panel if the file is missing (never shows a broken image). */
export function Img({ src, alt, className = '', loading = 'lazy', sizes }: { src: string; alt: string; className?: string; loading?: 'lazy' | 'eager'; sizes?: string }) {
  return (
    <img
      src={src} alt={alt} loading={loading} decoding="async" sizes={sizes} className={className}
      onError={(e) => { const t = e.currentTarget; t.style.visibility = 'hidden'; t.parentElement?.classList.add('img-missing'); }}
    />
  );
}
