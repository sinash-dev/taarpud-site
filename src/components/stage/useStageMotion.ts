import { useCallback, useEffect, useState } from 'react';
import { readPaused, writePaused } from '../../three/motion';
import { motionAllowed } from './logic';

/** Whether the visitor asks for reduced motion. False on the server and before the first effect. */
export function useReducedMotionQuery(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    if (typeof matchMedia !== 'function') return;
    const mq = matchMedia('(prefers-reduced-motion: reduce)');
    const on = () => setReduced(mq.matches);
    on();
    mq.addEventListener?.('change', on);
    return () => mq.removeEventListener?.('change', on);
  }, []);
  return reduced;
}

/** The "Pause motion" choice, shared with the 3D scenes and kept for the browser session. */
export function usePausedChoice(): [boolean, (paused: boolean) => void] {
  const [paused, setPaused] = useState(false);
  useEffect(() => { setPaused(readPaused()); }, []);
  const set = useCallback((p: boolean) => { setPaused(p); writePaused(p); }, []);
  return [paused, set];
}

/**
 * Draw once: `idle` until the element exists, `pending` while it waits to scroll into view, `drawn` after it has been
 * seen once. With reduced motion, a pause, or no IntersectionObserver the state goes straight to `drawn`, so the end
 * state is what is shown. CSS reads it as `data-draw`; markup without the attribute (server render, print) is the end state.
 */
export function useDrawOnce<T extends Element>(): [(el: T | null) => void, 'idle' | 'pending' | 'drawn'] {
  const [el, setEl] = useState<T | null>(null);
  const [state, setState] = useState<'idle' | 'pending' | 'drawn'>('idle');
  const reduced = useReducedMotionQuery();
  const [paused] = usePausedChoice();
  useEffect(() => {
    if (!el) return;
    if (!motionAllowed(reduced, paused) || typeof IntersectionObserver === 'undefined') { setState('drawn'); return; }
    setState((s) => (s === 'drawn' ? s : 'pending'));
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setState('drawn'); io.disconnect(); } }, { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, [el, reduced, paused]);
  return [setEl, state];
}
