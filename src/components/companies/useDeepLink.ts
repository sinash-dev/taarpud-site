import { useEffect, useRef, useState } from 'react';
import { scrollBehaviorFor, needsScrollStop } from './logic';

/**
 * Calls `onTarget(id)` for the entry the URL fragment points at: on mount, and on hashchange, popstate and
 * `routechange` (the site's own navigate() fires that one, then scrolls to the id itself after 120 ms).
 * Returns nothing; `useScrollTo` does the scrolling once the target is open.
 */
export function useHashTarget(resolve: (hash: string) => string | undefined, key: string, onTarget: (id: string) => void) {
  const r = useRef(resolve);
  const t = useRef(onTarget);
  r.current = resolve;
  t.current = onTarget;
  useEffect(() => {
    const run = () => { const id = r.current(location.hash); if (id) t.current(id); };
    run();
    window.addEventListener('hashchange', run);
    window.addEventListener('popstate', run);
    window.addEventListener('routechange', run);
    return () => {
      window.removeEventListener('hashchange', run);
      window.removeEventListener('popstate', run);
      window.removeEventListener('routechange', run);
    };
  }, [key]);
}

/**
 * On first load the browser handles the fragment itself after our effect and drops focus to the body. Take
 * it back then: 800 ms is comfortably past that moment. Stops as soon as the visitor does anything.
 */
function keepFocus(button: HTMLElement, focus: () => void): () => void {
  const timers = [60, 300, 800].map((ms) => setTimeout(() => {
    if (document.activeElement === document.body && button.isConnected) focus();
  }, ms));
  const stop = () => {
    timers.forEach(clearTimeout);
    window.removeEventListener('pointerdown', stop);
    window.removeEventListener('keydown', stop);
  };
  window.addEventListener('pointerdown', stop);
  window.addEventListener('keydown', stop);
  return stop;
}

/**
 * Scrolls the element `domId(jump)` to the top of the viewport and focuses its button, after render
 * (so the panel is already open). Uses block: 'start' on the same element as the site's navigate(),
 * so both scrolls end in the same place.
 */
export function useScrollTo(jump: string | null, clear: () => void, domId: (id: string) => string, focusSelector: string) {
  const first = useRef(true);
  const cancel = useRef<() => void>();
  useEffect(() => () => cancel.current?.(), []);
  useEffect(() => {
    if (!jump) return;
    cancel.current?.();
    const el = document.getElementById(domId(jump));
    if (el) {
      const reduce = !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      el.scrollIntoView({ behavior: scrollBehaviorFor(reduce), block: 'start' });
      const button = el.querySelector<HTMLElement>(focusSelector);
      const focus = () => button?.focus({ preventScroll: true });
      focus();
      if (first.current && button) cancel.current = keepFocus(button, focus);
      first.current = false;
    }
    clear();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jump]);
}

/** Keyboard stop only while the box actually scrolls. */
export function useScrollable<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [scrolls, setScrolls] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => setScrolls(needsScrollStop(el.scrollWidth, el.clientWidth));
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    if (el.firstElementChild) ro.observe(el.firstElementChild);
    return () => ro.disconnect();
  }, []);
  return { ref, tabIndex: scrolls ? 0 : undefined };
}
