/**
 * Home 3D hub: the first screen of "/". A gradient field with the Taarpud mark rebuilt as voxel blocks.
 * This file must never import 'three' statically. The WebGL engine (./logo-hub/engine) is loaded with a dynamic
 * import on idle, only when WebGL exists. Until then, and permanently without WebGL, the four labels are a plain
 * 2x2 grid of real links in <nav aria-label="Services">.
 *
 * The React-owned <a> nodes are never reparented or duplicated: once the engine runs, CSS positions them absolutely
 * and this component writes their transforms (and the SVG leader lines) through refs on every engine frame.
 * There is no React state in the render loop.
 */
import { useEffect, useRef, useState, type MouseEvent as ReactMouseEvent } from 'react';
import { HUB, HUB_LABELS, HUB_STATUS } from '../data/hub';
import { ctaHref } from '../data/site';
import { navigateAfter, prefersReducedMotion, url, BASE } from '../lib/util';
import type { Engine, HubFrame } from './logo-hub/engine';
import './logo-hub/logo-hub.css';

const TICK_MS = 3200;
const FLY_MS = 750;
const VEIL_AT_MS = 600; // the last 150 ms of the flight cross-fade to the blue veil
const VEIL_REDUCED_MS = 200;
const VEIL_COLOR = '#1C39BB';
const MOBILE_Q = '(max-width: 719px)';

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

/** Status line: cycles the phrases with a short crossfade; static for reduced motion. The list is read once by SR. */
function Ticker() {
  const [i, setI] = useState(0);
  const [out, setOut] = useState(false);
  useEffect(() => {
    if (prefersReducedMotion()) return;
    let t2 = 0;
    const t1 = window.setInterval(() => {
      setOut(true);
      t2 = window.setTimeout(() => {
        setI((n) => (n + 1) % HUB_STATUS.length);
        setOut(false);
      }, 250);
    }, TICK_MS);
    return () => {
      clearInterval(t1);
      clearTimeout(t2);
    };
  }, []);
  return (
    <p className="hub-status" aria-live="off">
      <span className="hub-glyph" aria-hidden="true" />
      <span className="sr-only">{HUB_STATUS.join('. ')}</span>
      <span className="hub-status-t" data-out={out} aria-hidden="true">{HUB_STATUS[i]}</span>
    </p>
  );
}

/** Full-screen blue layer on <body>: it outlives the hub, so the route change never flashes the new page unpainted. */
function makeVeil(): HTMLDivElement {
  const v = document.createElement('div');
  v.setAttribute('aria-hidden', 'true');
  v.style.cssText = `position:fixed;inset:0;z-index:1000;background:${VEIL_COLOR};opacity:0;pointer-events:auto;`;
  document.body.appendChild(v);
  return v;
}
function releaseVeil(v: HTMLDivElement) {
  // two frames for the new page to paint, then fade the veil out over its own (identically blue) opening
  requestAnimationFrame(() => requestAnimationFrame(() => {
    v.style.transition = 'opacity 250ms ease';
    v.style.opacity = '0';
    window.setTimeout(() => v.remove(), 300);
  }));
}

interface Slot { xIn: number; xOut: number; ly: number; side: 'left' | 'right' }

export function LogoHub() {
  const hubRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const liRefs = useRef<(HTMLLIElement | null)[]>([]);
  const linkRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const pathRefs = useRef<(SVGPathElement | null)[]>([]);
  const engineRef = useRef<Engine | null>(null);
  const hotRef = useRef(-1);
  const hotFromCube = useRef(false);
  const flyingRef = useRef(false);
  const veilRef = useRef<HTMLDivElement | null>(null);
  const href = ctaHref();
  const external = /^https?:/.test(href);

  /** mark label i (and its leader line) hot, and tell the engine */
  const setHot = (i: number) => {
    if (hotRef.current === i) return;
    hotRef.current = i;
    const hub = hubRef.current;
    if (hub) hub.dataset.hot = i >= 0 ? 'true' : 'false';
    liRefs.current.forEach((el, k) => { if (el) el.dataset.hot = String(k === i); });
    pathRefs.current.forEach((el, k) => { if (el) el.dataset.hot = String(k === i); });
    engineRef.current?.setHot(i);
  };

  /* lazy engine boot */
  useEffect(() => {
    const hub = hubRef.current;
    const stage = stageRef.current;
    if (!hub || !stage || typeof IntersectionObserver === 'undefined' || typeof ResizeObserver === 'undefined' || !hasWebGL()) return;

    const reduced = prefersReducedMotion();
    const mobileMq = window.matchMedia(MOBILE_Q);
    let cancelled = false;
    let canvas: HTMLCanvasElement | null = null;
    let engine: Engine | null = null;
    let slots: Slot[] = [];
    let layoutKey = '';

    const clearLayout = () => {
      layoutKey = '';
      liRefs.current.forEach((el) => { if (el) { el.style.transform = ''; el.style.maxWidth = ''; } });
      pathRefs.current.forEach((el) => el?.setAttribute('d', ''));
    };

    const layout = (f: HubFrame) => {
      if (!hub.dataset.assembled && f.assembled) hub.dataset.assembled = 'true';
      if (mobileMq.matches) {
        if (layoutKey !== 'mobile') { clearLayout(); layoutKey = 'mobile'; }
        return;
      }
      const { bounds, width, height } = f;
      const key = `${width}|${height}|${Math.round(bounds.left)}|${Math.round(bounds.right)}`;
      if (key !== layoutKey) {
        layoutKey = key;
        const gap = 28;
        const margin = 24;
        slots = HUB_LABELS.map((l, i) => {
          const left = l.side === 'left';
          const avail = (left ? bounds.left : width - bounds.right) - gap - margin;
          const maxW = Math.max(150, Math.min(270, avail));
          const xIn = left ? bounds.left - gap : bounds.right + gap;
          const ly = height * (l.slot === 'upper' ? 0.4 : 0.66);
          const li = liRefs.current[i];
          let w = maxW;
          if (li) {
            // shrink-to-fit: the hairline spans the text block only
            li.style.maxWidth = `${maxW}px`;
            w = li.offsetWidth;
          }
          const xOut = left ? xIn - w : xIn + w;
          if (li) {
            const lh = li.offsetHeight;
            const x = left ? xOut : xIn;
            li.style.transform = `translate3d(${Math.round(x)}px, ${Math.round(ly - 10 - lh)}px, 0)`;
          }
          return { xIn, xOut, ly, side: l.side };
        });
      }
      f.points.forEach((p, i) => {
        const s = slots[i];
        const path = pathRefs.current[i];
        if (!s || !path) return;
        const dir = s.side === 'left' ? -1 : 1;
        const dy = Math.abs(s.ly - p.y);
        let ex = p.x + dir * dy; // 45 degree run, then one elbow
        // never overshoot the label's inner edge
        ex = dir < 0 ? Math.max(ex, s.xIn) : Math.min(ex, s.xIn);
        path.setAttribute('d', `M${p.x.toFixed(1)} ${p.y.toFixed(1)}L${ex.toFixed(1)} ${s.ly.toFixed(1)}L${s.xOut.toFixed(1)} ${s.ly.toFixed(1)}`);
      });
    };

    const teardown = () => {
      engine?.dispose();
      engine = null;
      engineRef.current = null;
      canvas?.remove();
      canvas = null;
      clearLayout();
      delete hub.dataset.renderer;
      delete hub.dataset.assembled;
      setHot(-1);
    };

    const boot = () => {
      import('./logo-hub/engine')
        .then(({ createEngine }) => {
          if (cancelled) return;
          // a fresh canvas each time: a context-lost canvas can never get a new context
          canvas = document.createElement('canvas');
          canvas.className = 'hub-canvas';
          canvas.setAttribute('aria-hidden', 'true');
          stage.insertBefore(canvas, stage.firstChild);
          // CSS positions the links absolutely from here on, so measure after this is set
          hub.dataset.renderer = 'webgl';
          try {
            engine = createEngine(canvas, {
              reducedMotion: reduced,
              parallax: !reduced && !window.matchMedia('(pointer: coarse), (hover: none)').matches,
              onFrame: layout,
              onLost: teardown,
            });
          } catch {
            teardown();
            return;
          }
          engineRef.current = engine;
        })
        .catch(() => {
          /* keep the plain links */
        });
    };

    let idleId = 0;
    let timeoutId = 0;
    const ric = (window as unknown as { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
    if (ric) idleId = ric(boot, { timeout: 1500 });
    else timeoutId = window.setTimeout(boot, 200);

    const onMq = () => { clearLayout(); engine?.resize(); };
    mobileMq.addEventListener?.('change', onMq);

    return () => {
      cancelled = true;
      const cic = (window as unknown as { cancelIdleCallback?: (n: number) => void }).cancelIdleCallback;
      if (idleId && cic) cic(idleId);
      clearTimeout(timeoutId);
      mobileMq.removeEventListener?.('change', onMq);
      teardown();
    };
  }, []);

  // a hub that unmounts mid-flight (Back, or the route changing) must not leave the veil behind
  useEffect(() => () => {
    flyingRef.current = false;
    const v = veilRef.current;
    if (v) { veilRef.current = null; releaseVeil(v); }
  }, []);

  /* pointer: parallax, raycast hover (mouse and pen only), click on a cube */
  const onPointerMove = (e: React.PointerEvent) => {
    const eng = engineRef.current;
    const hub = hubRef.current;
    if (!eng || !hub || e.pointerType === 'touch') return;
    const r = hub.getBoundingClientRect();
    eng.setPointer(((e.clientX - r.left) / r.width) * 2 - 1, -(((e.clientY - r.top) / r.height) * 2 - 1));
    if ((e.target as Element).closest('a, button')) return; // links drive their own hover
    const i = eng.pick(e.clientX, e.clientY);
    hub.style.cursor = i >= 0 ? 'pointer' : '';
    if (i >= 0) {
      hotFromCube.current = true;
      setHot(i);
    } else if (hotFromCube.current) {
      hotFromCube.current = false;
      setHot(-1);
    }
  };
  const onPointerLeave = () => {
    engineRef.current?.setPointer(0, 0);
    if (hotFromCube.current) {
      hotFromCube.current = false;
      setHot(-1);
    }
    if (hubRef.current) hubRef.current.style.cursor = '';
  };
  const onHubClick = (e: ReactMouseEvent) => {
    const eng = engineRef.current;
    if (!eng || flyingRef.current || (e.target as Element).closest('a, button')) return;
    const i = eng.pick(e.clientX, e.clientY);
    if (i >= 0) linkRefs.current[i]?.click(); // one navigation path: the link's own handler
  };

  /** sub-page links fly the camera into their cube (or, without the engine / with reduced motion, fade to blue), then navigate */
  const onLink = (e: ReactMouseEvent<HTMLAnchorElement>, to: string, index: number) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (flyingRef.current) return;
    const hub = hubRef.current;
    if (!hub) return;
    flyingRef.current = true;
    hub.dataset.flying = 'true';
    const veil = makeVeil();
    veilRef.current = veil;
    const eng = engineRef.current;
    let done: Promise<unknown>;
    if (eng && !prefersReducedMotion()) {
      window.setTimeout(() => {
        veil.style.transition = `opacity ${FLY_MS - VEIL_AT_MS}ms linear`;
        veil.style.opacity = '1';
      }, VEIL_AT_MS);
      done = eng.flyTo(index);
    } else {
      requestAnimationFrame(() => {
        veil.style.transition = `opacity ${VEIL_REDUCED_MS}ms linear`;
        veil.style.opacity = '1';
      });
      done = new Promise((r) => window.setTimeout(r, VEIL_REDUCED_MS));
    }
    void navigateAfter(done, to);
  };

  return (
    <section
      id="hub"
      ref={hubRef}
      className="hub"
      aria-labelledby="hub-h"
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      onClick={onHubClick}
    >
      <div className="hub-stage" ref={stageRef} aria-hidden="true">
        <svg className="hub-leaders" focusable="false">
          {HUB_LABELS.map((l, i) => (
            <path key={l.id} ref={(el) => { pathRefs.current[i] = el; }} className="hub-leader" data-hot="false" fill="none" />
          ))}
        </svg>
      </div>

      <h1 id="hub-h" className="hub-h1">
        {HUB.h1} <span className="hub-muted">{HUB.h1Muted}</span>
      </h1>
      <p className="hub-tr">
        <span>{HUB.topRight[0]}</span>
        <span className="hub-muted">{HUB.topRight[1]}</span>
      </p>

      <nav className="hub-nav" aria-label={HUB.navLabel}>
        <ul>
          {HUB_LABELS.map((l, i) => (
            <li
              key={l.id}
              ref={(el) => { liRefs.current[i] = el; }}
              className="hub-label"
              data-side={l.side}
              data-hot="false"
            >
              <a
                ref={(el) => { linkRefs.current[i] = el; }}
                href={url(l.href)}
                onClick={(e) => onLink(e, l.href, i)}
                onMouseEnter={() => { hotFromCube.current = false; setHot(i); }}
                onMouseLeave={() => setHot(-1)}
                onFocus={() => { hotFromCube.current = false; setHot(i); }}
                onBlur={() => setHot(-1)}
              >
                <span className="hub-label-t">{l.title}</span>
                <span className="hub-label-l">{l.lines[0]}</span>
                <span className="hub-label-l">{l.lines[1]}</span>
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <Ticker />
      <div className="hub-actions">
        <a
          className="hub-cta"
          href={href}
          {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
        >
          {HUB.cta}
          {external && <span className="sr-only"> (opens in a new tab)</span>}
        </a>
        <a className="hub-demo" href={`${BASE}workbench/`} data-full-page>
          <span className="hub-demo-t">Try the workbench<span aria-hidden="true"> →</span></span>
          <span className="hub-demo-s">Live demo in your browser · invented example companies</span>
        </a>
      </div>
    </section>
  );
}
