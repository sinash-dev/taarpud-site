/**
 * Obligation Compression Engine: the flagship 3D figure.
 * This file must never import 'three' statically. The WebGL engine lives in ./scope-stage/engine and is
 * loaded with a dynamic import only when WebGL exists, motion is allowed, and the stage is near the viewport.
 * Until then (and permanently otherwise) the static SVG fallback is shown.
 */
import { useCallback, useEffect, useId, useRef, useState } from 'react';
import type { Engine } from './scope-stage/engine';
import { Fallback } from './scope-stage/Fallback';
import { easeOut } from './scope-stage/layout';
import { prefersReducedMotion } from '../lib/util';
import './scope-stage.css';

export type ScopeMode = 'before' | 'after';

export interface ScopeCompressionStageProps {
  /** controlled state, owned by the page */
  mode: ScopeMode;
  onModeChange: (mode: ScopeMode) => void;
  /** optional caption under the figure */
  caption?: string;
}

/** Sample case (synthetic): 3 components x 26 obligations before, 2 x 26 after (26 instances drop out). */
export const NODES_BEFORE = 78;
export const NODES_AFTER = 52;

const COUNT_MS = 1300;

function hasWebGL(): boolean {
  try {
    const c = document.createElement('canvas');
    const gl = (c.getContext('webgl2') || c.getContext('webgl')) as WebGLRenderingContext | null;
    if (!gl) return false;
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return true;
  } catch {
    return false;
  }
}

const DESCRIPTION: Record<ScopeMode, string> = {
  before:
    'Sample high-risk architecture (synthetic): 3 high-risk components, 78 obligation instances, drawn as a dense, entangled cluster of nodes joined by many cross-links.',
  after:
    'After moving one component out of the high-risk area: 2 high-risk components, 52 obligation instances, eligible, subject to counsel. 26 instances drop out of the cluster.',
};
const ANNOUNCE: Record<ScopeMode, string> = {
  before: 'Showing the sample high-risk state: 3 high-risk components, 78 obligation instances.',
  after: 'Showing the state after moving one component out of the high-risk area: 2 high-risk components, 52 obligation instances, eligible, subject to counsel.',
};

export function ScopeCompressionStage({ mode, onModeChange, caption }: ScopeCompressionStageProps) {
  const uid = useId();
  const descId = `${uid}-desc`;
  const rootRef = useRef<HTMLElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const hostRef = useRef<HTMLDivElement>(null);
  const countRef = useRef<HTMLSpanElement>(null);
  const rowRef = useRef<HTMLSpanElement>(null);
  const unitRef = useRef<HTMLSpanElement>(null);
  const engineRef = useRef<Engine | null>(null);
  const modeRef = useRef(mode);
  const shownRef = useRef(mode === 'after' ? NODES_AFTER : NODES_BEFORE);
  const tweenRef = useRef(0);
  const [renderer, setRenderer] = useState<'svg' | 'webgl'>('svg');
  const [announce, setAnnounce] = useState('');
  const prevMode = useRef(mode);
  modeRef.current = mode;

  const paintCount = useCallback((n: number) => {
    shownRef.current = n;
    if (countRef.current) countRef.current.textContent = String(n);
    if (rowRef.current) rowRef.current.dataset.done = String(n <= NODES_AFTER && modeRef.current === 'after');
    if (unitRef.current) unitRef.current.textContent = 'obligations';
  }, []);

  /* load the engine lazily */
  useEffect(() => {
    const host = hostRef.current;
    const root = rootRef.current;
    if (!host || !root || prefersReducedMotion() || typeof IntersectionObserver === 'undefined' || !hasWebGL()) return;

    let cancelled = false;
    let canvas: HTMLCanvasElement | null = null;
    let engine: Engine | null = null;

    const teardown = () => {
      engine?.dispose();
      engine = null;
      engineRef.current = null;
      canvas?.remove();
      canvas = null;
    };

    const boot = () => {
      import('./scope-stage/engine')
        .then(({ createEngine }) => {
          if (cancelled) return;
          // a fresh canvas each time: a context-lost canvas can never get a new context
          canvas = document.createElement('canvas');
          canvas.className = 'ss-canvas';
          canvas.setAttribute('aria-hidden', 'true');
          host.appendChild(canvas);
          try {
            engine = createEngine(canvas, {
              mode: modeRef.current,
              parallax: !window.matchMedia('(pointer: coarse), (hover: none)').matches,
              onCount: paintCount,
              onLost: () => {
                teardown();
                setRenderer('svg');
              },
            });
          } catch {
            teardown();
            return;
          }
          engineRef.current = engine;
          cancelAnimationFrame(tweenRef.current);
          setRenderer('webgl');
        })
        .catch(() => {
          /* keep the SVG */
        });
    };

    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          io.disconnect();
          boot();
        }
      },
      { rootMargin: '200px' },
    );
    io.observe(root);

    return () => {
      cancelled = true;
      io.disconnect();
      teardown();
      setRenderer('svg');
    };
  }, [paintCount]);

  /* mode changes: drive the engine, or tween the counter for the SVG */
  useEffect(() => {
    if (prevMode.current === mode) {
      paintCount(mode === 'after' ? NODES_AFTER : NODES_BEFORE);
      return;
    }
    prevMode.current = mode;
    setAnnounce(ANNOUNCE[mode]);
    const goal = mode === 'after' ? NODES_AFTER : NODES_BEFORE;
    if (engineRef.current) {
      engineRef.current.setMode(mode);
      return;
    }
    cancelAnimationFrame(tweenRef.current);
    if (prefersReducedMotion()) {
      paintCount(goal);
      return;
    }
    const from = shownRef.current;
    const t0 = performance.now();
    const step = (now: number) => {
      const x = Math.min(1, (now - t0) / COUNT_MS);
      paintCount(Math.round(from + (goal - from) * easeOut(x)));
      if (x < 1) tweenRef.current = requestAnimationFrame(step);
    };
    tweenRef.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(tweenRef.current);
  }, [mode, paintCount]);

  /* pointer parallax (mouse/pen only) */
  const onPointerMove = (e: React.PointerEvent) => {
    const eng = engineRef.current;
    const box = boxRef.current;
    if (!eng || !box || e.pointerType === 'touch') return;
    const r = box.getBoundingClientRect();
    eng.setPointer(((e.clientX - r.left) / r.width) * 2 - 1, -(((e.clientY - r.top) / r.height) * 2 - 1));
  };
  const onPointerLeave = () => engineRef.current?.setPointer(0, 0);

  const pick = (m: ScopeMode) => () => {
    if (m !== mode) onModeChange(m);
  };

  return (
    <figure
      ref={rootRef}
      className="stage ss"
      data-mode={mode}
      data-renderer={renderer}
      aria-describedby={descId}
    >
      <div className="stage-bar">
        <span className="stage-label">Obligation Compression Engine</span>
        <div className="seg" role="group" aria-label="Scope state">
          <button type="button" aria-pressed={mode === 'before'} onClick={pick('before')}>
            <span className="ss-long">Before · Default high-risk</span>
            <span className="ss-short">Before</span>
          </button>
          <button type="button" aria-pressed={mode === 'after'} onClick={pick('after')}>
            <span className="ss-long">After · Taarpud de-scoped</span>
            <span className="ss-short">After</span>
          </button>
        </div>
      </div>

      <div className="stage-body ss-body">
        <div className="ss-box" ref={boxRef} onPointerMove={onPointerMove} onPointerLeave={onPointerLeave}>
          <Fallback mode={mode} />
          <div className="ss-gl" ref={hostRef} />
          <div className="ss-hud" aria-hidden="true">
            <div className="ss-count">
              <span className="ss-count-row" ref={rowRef} data-done={mode === 'after'}>
                <span className="ss-count-n" ref={countRef}>{mode === 'after' ? NODES_AFTER : NODES_BEFORE}</span>
                <span className="ss-count-unit" ref={unitRef}>obligations</span>
              </span>
              <span className="ss-count-sub">
                {mode === 'after' ? `${NODES_BEFORE - NODES_AFTER} dropped out of scope, subject to counsel` : 'all in scope'}
              </span>
            </div>
            <ul className="ss-legend">
              <li><i className="ss-dot ss-dot-bad" />Obligation</li>
              <li><i className="ss-dot ss-dot-amber" />Dependent duty</li>
              <li><i className="ss-dot ss-dot-accent" />Remaining obligation</li>
              <li className="ss-legend-ghost"><i className="ss-dot ss-dot-ghost" />Pruned</li>
            </ul>
          </div>
        </div>
      </div>

      {caption && <figcaption className="stage-caption">{caption}</figcaption>}
      <p className="stage-caption ss-disclaimer">Synthetic sample case. Best-effort engineering analysis � legal sign-off required.</p>
      <p id={descId} className="sr-only">{DESCRIPTION[mode]}</p>
      <p className="sr-only" role="status" aria-live="polite">{announce}</p>
    </figure>
  );
}
