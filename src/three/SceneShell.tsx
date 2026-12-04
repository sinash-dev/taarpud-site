/** Wraps a 3D scene: lazy-loads it, falls back to 2D on any error, and stops rendering when off-screen. */
import { Component, Suspense, useCallback, useEffect, useState, type ComponentType, type ReactNode } from 'react';
import { motionStopped, readPaused, writePaused } from './motion';
import { useWebGL } from './useWebGL';
import './scene-shell.css';

class Boundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(e: unknown) { console.warn('3D scene failed, showing the 2D version instead.', e); }
  render() { return this.state.failed ? this.props.fallback : this.props.children; }
}

/** True while the element is at least partly on screen. Returns a callback ref. */
export function useOnScreen<T extends Element>(margin = '120px') {
  const [el, setEl] = useState<T | null>(null);
  const [on, setOn] = useState(true);
  useEffect(() => {
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([e]) => setOn(e.isIntersecting), { rootMargin: margin });
    io.observe(el);
    return () => io.disconnect();
  }, [el, margin]);
  return [setEl, on] as const;
}

/**
 * For `defer`: true once the browser has been idle and `el` is within 200 px of the viewport (both at least once).
 * `now` short-cuts it (no deferral).
 */
function useDeferredReady(el: Element | null, now: boolean) {
  const [ready, setReady] = useState(now);
  useEffect(() => {
    if (ready || !el) return;
    let idle = false, near = false;
    const check = () => { if (idle && near) setReady(true); };
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number; cancelIdleCallback?: (id: number) => void };
    const id = w.requestIdleCallback ? w.requestIdleCallback(() => { idle = true; check(); }, { timeout: 1500 }) : window.setTimeout(() => { idle = true; check(); }, 1200);
    let io: IntersectionObserver | null = null;
    if (typeof IntersectionObserver === 'undefined') near = true;
    else {
      io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { near = true; check(); } }, { rootMargin: '200px' });
      io.observe(el);
    }
    return () => {
      if (w.cancelIdleCallback) w.cancelIdleCallback(id);
      else window.clearTimeout(id);
      io?.disconnect();
    };
  }, [el, ready]);
  return ready || now;
}

/** `active`: on screen. `paused`: ambient rotation and pulsing stop (visitor chose Pause, or focus is inside the scene). */
export interface SceneProps { active: boolean; paused?: boolean }

/**
 * `load` returns the scene module (code-split so three.js only loads when used).
 * The scene receives `active` (on screen) and should set `frameloop` accordingly.
 */
export function SceneShell<P extends object>({ load, props, fallback, className, height, defer = false }: {
  load: () => Promise<{ default: ComponentType<P & SceneProps> }>;
  props: P;
  fallback: ReactNode;
  className?: string;
  height: number | string;
  /** Optional. When true, the scene module is fetched only once the page is idle and the frame is near the viewport. */
  defer?: boolean;
}) {
  const allowed = useWebGL();
  const [Scene, setScene] = useState<ComponentType<P & SceneProps> | null>(null);
  const [onRef, on] = useOnScreen<HTMLDivElement>();
  const [box, setBox] = useState<HTMLDivElement | null>(null);
  const ref = useCallback((el: HTMLDivElement | null) => { onRef(el); setBox(el); }, [onRef]);
  const ready = useDeferredReady(defer && allowed ? box : null, !defer);
  const [paused, setPaused] = useState(readPaused);
  const [focused, setFocused] = useState(false);
  // the visitor's own choice wins over the focus pause until focus leaves and comes back
  const toggle = () => { setFocused(false); setPaused((p) => { writePaused(!p); return !p; }); };

  // Load with a plain state update (not React.lazy) so busy pages cannot starve the load.
  useEffect(() => {
    if (!allowed || Scene || !ready) return;
    let live = true;
    load().then((m) => { if (live) setScene(() => m.default); }).catch((e) => console.warn('3D scene could not load.', e));
    return () => { live = false; };
  }, [allowed, Scene, load, ready]);

  if (!allowed) return <>{fallback}</>;
  return (
    <div
      ref={ref}
      className={className}
      style={{ position: 'relative', height }}
      onFocus={() => setFocused(true)}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocused(false); }}
    >
      <button type="button" className="scene-pause" aria-pressed={paused} onClick={toggle}>Pause motion</button>
      <div style={{ position: 'absolute', inset: 0 }} aria-hidden="true">
        {Scene ? (
          <Boundary fallback={fallback}>
            <Suspense fallback={null}>
              <Scene {...props} active={on} paused={motionStopped(paused, focused)} />
            </Suspense>
          </Boundary>
        ) : (
          <div className="scene-loading" />
        )}
      </div>
    </div>
  );
}
