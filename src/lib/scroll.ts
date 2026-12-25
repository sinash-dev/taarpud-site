/**
 * Scroll helpers (docs/blueprint-spec-v2.md "Motion system").
 *  - Scrolling is the browser's own: no inertia library.
 *  - One shared rAF loop. Subscribers read layout and write to the DOM; React state is never set per frame.
 * Everything is SSR-safe: nothing here touches `window` at import time or during render.
 */
import { useEffect, type RefObject } from 'react';

const isBrowser = () => typeof window !== 'undefined';

/* ---------- shared rAF loop ---------- */
type Sub = (vh: number) => void;
const subs = new Set<Sub>();
let raf = 0;
let lastY = -1;
let lastVh = -1;
let dirty = true;
let wired = false;

function tick() {
  raf = 0;
  const y = window.scrollY;
  const vh = window.innerHeight;
  if (dirty || y !== lastY || vh !== lastVh) {
    dirty = false;
    lastY = y;
    lastVh = vh;
    subs.forEach((s) => s(vh));
  }
  if (subs.size) kick();
}

function kick() {
  if (!raf && isBrowser() && !document.hidden) raf = requestAnimationFrame(tick);
}

function wire() {
  if (wired || !isBrowser()) return;
  wired = true;
  const mark = () => { dirty = true; kick(); };
  window.addEventListener('resize', mark);
  document.addEventListener('visibilitychange', mark);
  if (typeof ResizeObserver !== 'undefined') new ResizeObserver(mark).observe(document.documentElement);
}

/** Run `fn` on the shared loop whenever the scroll position or viewport changed. Returns the unsubscribe function. */
function onScrollFrame(fn: Sub): () => void {
  wire();
  subs.add(fn);
  dirty = true;
  kick();
  return () => { subs.delete(fn); };
}

/** Jump to the top at once (page changes always land at the top). */
export function scrollToTopNow() {
  if (!isBrowser()) return;
  window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
}

/**
 * Sets `data-tone` (blue | black | white) on the element to the tone of the `[data-tone]` section under `y` px from the
 * top of the viewport. Used by the nav bar to flip its text colour.
 */
export function useSectionTone(ref: RefObject<HTMLElement>, y = 32) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let sections: HTMLElement[] = [];
    let cur = el.dataset.tone ?? '';
    let n = -1;
    return onScrollFrame(() => {
      const all = document.querySelectorAll<HTMLElement>('[data-tone]');
      if (all.length !== n) {
        n = all.length;
        sections = Array.from(all).filter((s) => s !== el);
      }
      let tone = cur;
      for (const s of sections) {
        const r = s.getBoundingClientRect();
        if (r.top <= y && r.bottom > y) tone = s.dataset.tone ?? tone;
      }
      if (tone !== cur) {
        cur = tone;
        el.dataset.tone = tone;
      }
    });
  }, [ref, y]);
}
