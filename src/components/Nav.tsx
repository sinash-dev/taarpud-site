/** Breadcrumbs and the in-page table of contents. */
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import { MENU_LABEL, groupOfPage } from '../data/nav';
import { useRoute } from '../lib/util';
import { Link } from './Link';

type Crumb = { to?: string; label: string };

/** Group names the pages used before the menu was renamed; a trail that starts with one is moved to the menu group. */
const OLD_GROUP_LABELS = ['Learn', 'Tools', 'About', 'Explore'];

/**
 * The breadcrumb group is the menu group: "Home / Rules & standards / EU AI Act". The group comes from the page, so a trail
 * only lists what is below it; a trail that already names the group (or an old group name) is not doubled.
 */
export function withGroup(trail: Crumb[], page: string): Crumb[] {
  const g = groupOfPage(page);
  if (!g) return trail;
  const label = MENU_LABEL[g];
  if (trail.some((t) => t.label === label)) return trail;
  const [first, ...rest] = trail;
  if (first && !first.to && OLD_GROUP_LABELS.includes(first.label)) return [{ label }, ...rest];
  return [{ label }, ...trail];
}

export function Breadcrumbs({ trail }: { trail: Crumb[] }) {
  const { page } = useRoute();
  const crumbs = withGroup(trail, page);
  return (
    <nav aria-label="Breadcrumb" className="crumbs">
      <ol>
        <li><Link to="/">Home</Link></li>
        {crumbs.map((t, i) => (
          <li key={i}>
            {t.to && i < crumbs.length - 1 ? <Link to={t.to}>{t.label}</Link> : <span aria-current={i === crumbs.length - 1 ? 'page' : undefined}>{t.label}</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** Highlights the section currently in view. */
export function useActiveSection(ids: string[]) {
  const [active, setActive] = useState(ids[0]);
  const key = ids.join(',');
  useEffect(() => {
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    if (!els.length || typeof IntersectionObserver === 'undefined') return;
    const seen = new Map<string, number>();
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => seen.set(e.target.id, e.isIntersecting ? e.boundingClientRect.top : Infinity));
        // the topmost section that is in the viewport band wins
        const best = ids.filter((id) => (seen.get(id) ?? Infinity) !== Infinity).sort((a, b) => (seen.get(a)! - seen.get(b)!))[0];
        if (best) setActive(best);
      },
      { rootMargin: '-90px 0px -55% 0px', threshold: [0, 0.01] },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return active;
}

const useLayout = typeof window !== 'undefined' ? useLayoutEffect : useEffect;
const WIDE = '(min-width: 1200px)';
function useWide() {
  return useSyncExternalStore(
    (cb) => { const m = matchMedia(WIDE); m.addEventListener('change', cb); return () => m.removeEventListener('change', cb); },
    () => matchMedia(WIDE).matches,
    () => false,
  );
}

/**
 * Table of contents. Below 1200 px it is a disclosure, "On this page (7)", closed at first, with the full labels in a list.
 * From 1200 px, inside a `with-rail` grid, CSS puts it in a rail, always open and sticky. Elsewhere it stays a disclosure.
 */
export function Toc({ items, label = 'On this page' }: { items: { id: string; label: string }[]; label?: string }) {
  const active = useActiveSection(items.map((i) => i.id));
  const nav = useRef<HTMLElement>(null);
  const wide = useWide();
  const [railed, setRailed] = useState(false);
  const [open, setOpen] = useState(false);
  useLayout(() => { setRailed(!!nav.current?.parentElement?.classList.contains('with-rail')); }, []);
  const forced = railed && wide;
  const go = (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    const el = document.getElementById(id);
    if (!el) return;
    el.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    history.replaceState(history.state, '', `#${id}`);
    el.setAttribute('tabindex', '-1');
    el.focus({ preventScroll: true });
  };
  return (
    <nav className="toc no-print" aria-label={label} ref={nav}>
      <details className="toc-d" open={forced || open} onToggle={(e) => { if (!forced) setOpen(e.currentTarget.open); }}>
        <summary className="toc-sum" tabIndex={forced ? -1 : undefined} onClick={(e) => { if (forced) e.preventDefault(); }}>
          {label}<span className="toc-n"> ({items.length})</span>
        </summary>
        <ul>
          {items.map((i) => (
            <li key={i.id}>
              <a href={`#${i.id}`} onClick={(e) => go(e, i.id)} className={active === i.id ? 'on' : ''} aria-current={active === i.id ? 'location' : undefined}>{i.label}</a>
            </li>
          ))}
        </ul>
      </details>
    </nav>
  );
}
