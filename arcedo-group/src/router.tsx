import { useSyncExternalStore, type AnchorHTMLAttributes, type ReactNode } from 'react';

/**
 * A small path router for the multi-page site (sitemap: /know-us/, /business-solutions/..., /credentials/...).
 * Real paths, not hash routes, so every page has its own address. Vercel rewrites every path to index.html.
 * Paths are normalised to end with "/" (as in the sitemap).
 */
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());
if (typeof window !== 'undefined') window.addEventListener('popstate', emit);

export const norm = (p: string) => (p.endsWith('/') ? p : `${p}/`);
const snap = () => (typeof window === 'undefined' ? '/' : norm(window.location.pathname) + window.location.hash);

export function useLocation() {
  const s = useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, snap, () => '/');
  const i = s.indexOf('#');
  return { path: i < 0 ? s : s.slice(0, i), hash: i < 0 ? '' : s.slice(i) };
}

/** Go to a path ("/know-us/"), a home section ("/#journey") or a section on this page ("#contact"). */
export function navigate(to: string) {
  const url = new URL(to, window.location.href);
  const next = norm(url.pathname) + url.search + url.hash;
  if (next === norm(window.location.pathname) + window.location.search + window.location.hash && !url.hash) { window.scrollTo({ top: 0 }); return; }
  window.history.pushState(null, '', next);
  emit();
}

type LinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & { to: string; children: ReactNode };
/** An anchor that changes page without a reload; external, mail and phone links pass straight through. */
export function Link({ to, onClick, children, ...rest }: LinkProps) {
  const internal = to.startsWith('/') || to.startsWith('#');
  return (
    <a
      href={to}
      {...rest}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented || !internal || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0 || rest.target) return;
        e.preventDefault();
        navigate(to);
      }}
    >
      {children}
    </a>
  );
}
