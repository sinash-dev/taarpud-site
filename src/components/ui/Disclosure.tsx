import { createContext, useContext, useEffect, useRef, useState, type ElementType, type ReactNode } from 'react';
import { MAX_DISCLOSURE_DEPTH, hashId, openAllLabel } from './logic';
import './ui.css';

const Depth = createContext(0);
/** Put this attribute on the element that holds a group of disclosures; `OpenAll` toggles the ones inside it. */
export const DISCLOSURE_GROUP = 'data-ui-disclosures';

/**
 * A native `<details>`: the whole text is always in the DOM, so find-in-page, copy, print and screen readers see
 * it. It opens when the URL fragment names it (or `watchId`, an element it belongs to, or anything inside it), before
 * printing, and through `OpenAll`. Never put a price, date, fine, duty or caveat only inside a closed one: pass
 * `open` for a panel that holds one (see `holdsKeyFact`). Nest at most two deep.
 */
export function Disclosure({ summary, count, id, watchId, open = false, as: Heading = 'h3', className, children }: {
  summary: ReactNode;
  /** What is inside, for example "5 questions". Shown beside the summary. */
  count?: ReactNode;
  id?: string;
  /** Id of an outer element (a list item with the anchor) that should also open this panel. */
  watchId?: string;
  /** Starts open. Only the initial state: the visitor stays in control afterwards. */
  open?: boolean;
  /** Heading level of the summary text, or 'span' for none. */
  as?: ElementType;
  className?: string;
  children?: ReactNode;
}) {
  const depth = useContext(Depth);
  const ref = useRef<HTMLDetailsElement>(null);
  if (depth >= MAX_DISCLOSURE_DEPTH && import.meta.env?.DEV) {
    console.warn(`Disclosure nested ${depth + 1} deep; the limit is ${MAX_DISCLOSURE_DEPTH}.`);
  }

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const run = () => {
      const target = idTarget(hashId(location.hash));
      if (!target) return;
      const watched = watchId ? document.getElementById(watchId) : null;
      const inside = el.contains(target) || (!!watched && watched.contains(target));
      if (!inside) return;
      el.open = true;
      // Landing on the panel (or the item it belongs to) itself: bring it to the top and give the summary focus.
      if (target === el || target === watched) {
        const reduce = !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
        const sum = el.querySelector<HTMLElement>(':scope > summary');
        target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
        sum?.focus({ preventScroll: true });
        // On first load the browser handles the fragment after this effect and drops focus to the body.
        [60, 300, 800].forEach((ms) => timers.push(setTimeout(() => {
          if (document.activeElement === document.body && sum?.isConnected) sum.focus({ preventScroll: true });
        }, ms)));
      }
    };
    run();
    const reopened: boolean[] = [];
    const beforePrint = () => { reopened.push(!el.open); el.open = true; };
    const afterPrint = () => { if (reopened.pop()) el.open = false; };
    window.addEventListener('hashchange', run);
    window.addEventListener('popstate', run);
    window.addEventListener('routechange', run);
    window.addEventListener('beforeprint', beforePrint);
    window.addEventListener('afterprint', afterPrint);
    return () => {
      timers.forEach(clearTimeout);
      window.removeEventListener('hashchange', run);
      window.removeEventListener('popstate', run);
      window.removeEventListener('routechange', run);
      window.removeEventListener('beforeprint', beforePrint);
      window.removeEventListener('afterprint', afterPrint);
    };
  }, [watchId]);

  return (
    <details ref={ref} id={id} className={['ui-disc', className].filter(Boolean).join(' ')} open={open || undefined}>
      <summary className="ui-disc-sum">
        <Heading className="ui-disc-title">{summary}</Heading>
        {count != null && <span className="ui-disc-count">{count}</span>}
      </summary>
      <div className="ui-disc-body">
        <Depth.Provider value={depth + 1}>{children}</Depth.Provider>
      </div>
    </details>
  );
}

function idTarget(id: string | undefined): HTMLElement | null {
  return id ? document.getElementById(id) : null;
}

/**
 * One button that opens every disclosure in its group, and closes them again. The group is the closest ancestor
 * with `data-ui-disclosures`, else `main`. Works on the DOM, so a list that filters itself stays in step.
 */
export function OpenAll({ openLabel = 'Open all', closeLabel = 'Close all', className = 'btn' }: { openLabel?: string; closeLabel?: string; className?: string }) {
  const btn = useRef<HTMLButtonElement>(null);
  const [all, setAll] = useState(false);
  const root = () => btn.current?.closest(`[${DISCLOSURE_GROUP}]`) ?? document.querySelector('main') ?? document;
  useEffect(() => {
    const scope = root();
    const sync = () => {
      const list = scope.querySelectorAll<HTMLDetailsElement>('details.ui-disc');
      setAll(list.length > 0 && Array.from(list).every((d) => d.open));
    };
    sync();
    scope.addEventListener('toggle', sync, true);
    const mo = new MutationObserver(sync);
    mo.observe(scope, { childList: true, subtree: true });
    return () => { scope.removeEventListener('toggle', sync, true); mo.disconnect(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const toggle = () => root().querySelectorAll<HTMLDetailsElement>('details.ui-disc').forEach((d) => { d.open = !all; });
  return (
    <button ref={btn} type="button" className={`${className} ui-open-all no-print`} onClick={toggle}>
      {openAllLabel(all, openLabel, closeLabel)}
    </button>
  );
}
