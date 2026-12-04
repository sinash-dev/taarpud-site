/**
 * Motion helpers for the sub-page template (docs/blueprint-spec-v2.md "Motion system").
 *  - Lenis smooth scrolling: sub-pages only, off under reduced motion, native on coarse pointers. Lenis loads lazily.
 *  - One shared rAF loop. Subscribers read layout and write CSS variables (`--p`); React state is never set per frame.
 * Everything is SSR-safe: nothing here touches `window` at import time or during render.
 */
import { useEffect, useState, type RefObject } from 'react';

type LenisType = import('lenis').default;

const isBrowser = () => typeof window !== 'undefined';
const reduced = () => isBrowser() && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const coarse = () => isBrowser() && !!window.matchMedia?.('(pointer: coarse)').matches;

/* ---------- shared rAF loop ---------- */
type Sub = (vh: number) => void;
const subs = new Set<Sub>();
let raf = 0;
let lenis: LenisType | null = null;
let lastY = -1;
let lastVh = -1;
let dirty = true;
let wired = false;

function tick(t: number) {
  raf = 0;
  lenis?.raf(t);
  const y = window.scrollY;
  const vh = window.innerHeight;
  if (dirty || y !== lastY || vh !== lastVh) {
    dirty = false;
    lastY = y;
    lastVh = vh;
    subs.forEach((s) => s(vh));
  }
  if (subs.size || lenis) kick();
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
export function onScrollFrame(fn: Sub): () => void {
  wire();
  subs.add(fn);
  dirty = true;
  kick();
  return () => { subs.delete(fn); };
}

/* ---------- Lenis ---------- */
/** Start smooth scrolling. Returns a teardown. A no-op under reduced motion and on coarse pointers. */
export function startSmoothScroll(): () => void {
  if (!isBrowser() || reduced() || coarse()) return () => {};
  let dead = false;
  let mine: LenisType | null = null;
  void import('lenis').then(({ default: Lenis }) => {
    if (dead) return;
    mine = new Lenis({ autoRaf: false, lerp: 0.1, smoothWheel: true, anchors: false });
    lenis = mine;
    dirty = true;
    kick();
  });
  return () => {
    dead = true;
    if (mine) {
      mine.destroy();
      if (lenis === mine) lenis = null;
    }
  };
}

/** Jump to the top at once (page changes always land at the top). */
export function scrollToTopNow() {
  if (!isBrowser()) return;
  lenis?.scrollTo(0, { immediate: true, force: true });
  window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
}

/** Scroll to an element id: eased by Lenis when active, otherwise the browser's smooth (or instant) scroll. */
export function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  if (lenis) lenis.scrollTo(el, { offset: 0 });
  else el.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth' });
}

/* ---------- scroll progress ---------- */
export interface ProgressOpts {
  /**
   * pass:  0 when the element's top hits the viewport top, 1 when its bottom has left (the first 100vh of an opening).
   * pin:   0 when its top hits the viewport top, 1 when its bottom reaches the viewport bottom (a sticky section).
   * enter: 0 when its top enters at the viewport bottom, 1 when its bottom has left at the top.
   */
  mode?: 'pass' | 'pin' | 'enter';
  /** CSS custom property to write; default `--p` */
  prop?: string;
}

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

/**
 * Writes a `--p` (0..1) CSS variable on the element from its scroll position, through the shared rAF loop.
 * No React state is set. Does nothing under reduced motion (CSS then shows the static state).
 */
export function useScrollProgress(ref: RefObject<HTMLElement>, opts: ProgressOpts = {}) {
  const { mode = 'pass', prop = '--p' } = opts;
  useEffect(() => {
    const el = ref.current;
    if (!el || reduced()) return;
    let last = -1;
    el.dataset.scrub = 'on'; // CSS pins and scrubs only once JS is driving --p
    const off = onScrollFrame((vh) => {
      const r = el.getBoundingClientRect();
      let p: number;
      if (mode === 'pin') p = clamp01(-r.top / Math.max(1, r.height - vh));
      else if (mode === 'enter') p = clamp01((vh - r.top) / (vh + r.height));
      else p = clamp01(-r.top / Math.max(1, r.height));
      p = Math.round(p * 10000) / 10000;
      if (p !== last) {
        last = p;
        el.style.setProperty(prop, String(p));
      }
    });
    return () => {
      off();
      delete el.dataset.scrub;
      el.style.removeProperty(prop);
    };
  }, [ref, mode, prop]);
}

/**
 * The index of the child of `ref` whose top has passed the reading line (55% down the viewport). State changes only
 * when the active step changes, never per frame. Stays 0 on the server and under reduced motion.
 */
export function useActiveIndex(ref: RefObject<HTMLElement>, count: number): number {
  const [idx, setIdx] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el || reduced() || count < 1) return;
    return onScrollFrame((vh) => {
      const kids = el.children;
      let a = 0;
      for (let i = 0; i < kids.length; i++) {
        if (kids[i].getBoundingClientRect().top <= vh * 0.55) a = i;
      }
      setIdx((cur) => (cur === a ? cur : a));
    });
  }, [ref, count]);
  return idx;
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

/**
 * Fade-up reveal for `[data-reveal-item]` children: they are hidden only once JS has run (so the prerender and no-JS
 * view show everything), then revealed as they enter. Does nothing under reduced motion.
 */
export function useReveal(ref: RefObject<HTMLElement>) {
  useEffect(() => {
    const el = ref.current;
    if (!el || reduced() || typeof IntersectionObserver === 'undefined') return;
    const items = Array.from(el.querySelectorAll<HTMLElement>('[data-reveal-item]'));
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            (e.target as HTMLElement).dataset.in = 'true';
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: '0px 0px -8% 0px' },
    );
    el.dataset.reveal = 'on';
    items.forEach((i) => io.observe(i));
    return () => {
      io.disconnect();
      delete el.dataset.reveal;
      items.forEach((i) => delete i.dataset.in);
    };
  }, [ref]);
}
