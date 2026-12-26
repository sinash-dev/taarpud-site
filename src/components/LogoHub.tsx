/**
 * The closing hub of the home page: the logo again, now as the way to the expert sprints. Four blocks carry a leader
 * line to a label (the finding that leads there, and the sprint's name); a click flies into the block and opens its
 * page. Each sprint stands in one place: finding, name, line, then its text and link. Without motion or WebGL the
 * same labels stand around a still picture of the logo; on a narrow screen they are a list under it.
 * This file must never import 'three' statically.
 */
import { useEffect, useRef, type MouseEvent as ReactMouseEvent } from 'react';
import { home } from '../content/pages';
import { UI } from '../content/ui';
import { HUB_LABELS } from '../data/hub';
import { type Lang, langPath } from '../i18n';
import { REDUCED_MOTION, navigate } from '../lib/util';
import { pageHref } from '../site/links';
import { Still } from './scene/Picture';
import { FRAME_DEG, type Frame, type Transform, blockOnCell, clamp01, fit, flight, mix, sceneFrame, topOf } from './scene/scene';
import { canRender, type Loop, runStage } from './scene/useStage';
import './logo-hub/logo-hub.css';

const FLY_MS = 750;
const VEIL_AT_MS = 600; // the last 150 ms of the flight cross-fade to the blue veil
const VEIL_REDUCED_MS = 200;
const VEIL_COLOR = '#1C39BB';
const NARROW = '(max-width: 1099px)';

/** block (and so sample app) that stands on each label's cell */
const ANCHOR_BLOCKS = HUB_LABELS.map((l) => blockOnCell(l.anchor.row, l.anchor.col));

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

export function LogoHub({ lang }: { lang: Lang }) {
  const t = home(lang).sprints;
  const items = HUB_LABELS.map((l) => t.items.find((i) => i.page === l.page)!);
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const holderRef = useRef<HTMLDivElement>(null);
  const linkRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const pathRefs = useRef<(SVGPathElement | null)[]>([]);
  const dotRefs = useRef<(SVGCircleElement | null)[]>([]);
  const hot = useRef(-1);
  const flying = useRef<{ index: number; start: number; done: () => void } | null>(null);
  const loop = useRef<Loop | null>(null);
  const veil = useRef<HTMLDivElement | null>(null);
  const tops = useRef<{ x: number; y: number; r: number }[]>([]);
  /** takes back a click whose flight has not landed yet */
  const cancel = useRef<(() => void) | null>(null);

  const setHot = (i: number) => {
    hot.current = i;
    pathRefs.current.forEach((el, k) => el?.setAttribute('data-hot', String(k === i)));
    loop.current?.wake();
  };

  useEffect(() => {
    const section = sectionRef.current!;
    const stage = stageRef.current!;
    const holder = holderRef.current!;
    const reduce = window.matchMedia(REDUCED_MOTION);
    const run = (): (() => void) => {
    if (!canRender()) return () => {};
    section.dataset.live = 'true';
    const narrow = window.matchMedia(NARROW);
    const fine = window.matchMedia('(pointer: fine)').matches;
    let px = 0, py = 0, cx = 0, cy = 0, frames = 0;
    const lift = [0, 0, 0, 0];

    const still = () => {
      delete section.dataset.live;
      delete section.dataset.renderer;
      pathRefs.current.forEach((p) => p?.setAttribute('d', ''));
      dotRefs.current.forEach((d) => d?.setAttribute('r', '0'));
    };

    const lines = (frame: Frame, tr: Transform) => {
      ANCHOR_BLOCKS.forEach((block, i) => {
        const to = topOf(frame.blocks[block], frame.view, tr);
        tops.current[i] = { ...to, r: tr.scale * 0.75 };
        const link = linkRefs.current[i];
        const path = pathRefs.current[i];
        const dot = dotRefs.current[i];
        if (!link || !path || !dot || narrow.matches) return;
        const s = stage.getBoundingClientRect();
        const r = link.getBoundingClientRect();
        const left = HUB_LABELS[i].side === 'left';
        const y = r.bottom - s.top + 8;
        const outer = (left ? r.left : r.right) - s.left;
        const inner = (left ? r.right : r.left) - s.left;
        const dir = left ? -1 : 1;
        const elbow = left ? Math.max(to.x - Math.abs(to.y - y), inner) : Math.min(to.x + Math.abs(to.y - y), inner);
        const x = dir * (inner - to.x) > 0 ? elbow : inner;
        const f = (n: number) => n.toFixed(1);
        path.setAttribute('d', `M${f(to.x)} ${f(to.y)}L${f(x)} ${f(y)}L${f(outer)} ${f(y)}`);
        dot.setAttribute('cx', f(to.x));
        dot.setAttribute('cy', f(to.y));
        dot.setAttribute('r', '3.5');
      });
    };

    const start = () => {
      loop.current = runStage(holder, (engine, now, width, height) => {
        const base = sceneFrame(0);
        cx = mix(cx, px, 0.06);
        cy = mix(cy, py, 0.06);
        const bob = 0.07 * Math.sin(now / 1300);
        ANCHOR_BLOCKS.forEach((_, i) => { lift[i] = mix(lift[i], hot.current === i ? 0.55 : 0, 0.15); });
        const frame: Frame = {
          view: { yaw: base.view.yaw + cx * 4 * FRAME_DEG, pitch: base.view.pitch + cy * 2.5 * FRAME_DEG },
          blocks: base.blocks.map((b, i) => {
            const a = ANCHOR_BLOCKS.indexOf(i);
            if (a < 0) return { ...b, y: bob, edge: hot.current < 0 ? b.edge : 0.3 };
            return { ...b, y: bob + lift[a], color: hot.current === a ? 0x6f88ee : 0x3654cf, fill: 1, edge: 1 };
          }),
        };
        const pad = narrow.matches ? { x: 12, y: 8 } : { x: Math.min(300, width * 0.26), y: 12 };
        const tr = fit(base, { left: pad.x, top: pad.y, right: width - pad.x, bottom: height - pad.y });
        const fly = flying.current;
        if (fly) {
          const u = clamp01((now - fly.start) / FLY_MS);
          const shot = flight(frame, tr, ANCHOR_BLOCKS[fly.index], u, width, height);
          engine.draw(shot.frame, shot.transform, width, height);
          if (u >= 1) fly.done();
        } else {
          engine.draw(frame, tr, width, height);
          lines(frame, tr);
        }
        section.dataset.renderer = 'webgl';
        section.dataset.frames = String(++frames);
        return true;
      }, still);
    };
    // the second canvas is made only when the visitor comes near it
    const near = new IntersectionObserver((e) => {
      if (!e.some((x) => x.isIntersecting)) return;
      near.disconnect();
      start();
    }, { rootMargin: '400px' });
    near.observe(section);

    const onPointer = (e: PointerEvent) => {
      if (!fine) return;
      px = (e.clientX / window.innerWidth) * 2 - 1;
      py = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('pointermove', onPointer, { passive: true });

    return () => {
      near.disconnect();
      window.removeEventListener('pointermove', onPointer);
      loop.current?.stop();
      loop.current = null;
      still();
    };
    };
    let stop = run();
    // switched on or off while the page is open
    const again = () => { stop(); stop = run(); };
    reduce.addEventListener('change', again);
    return () => {
      reduce.removeEventListener('change', again);
      stop();
    };
  }, [lang]);

  // Back during the flight, or the hub going away: the click is taken back, no veil stays behind
  useEffect(() => {
    const drop = () => {
      cancel.current?.();
      cancel.current = null;
      flying.current = null;
      delete sectionRef.current?.dataset.flying;
      if (veil.current) { releaseVeil(veil.current); veil.current = null; }
    };
    window.addEventListener('popstate', drop);
    return () => {
      window.removeEventListener('popstate', drop);
      drop();
    };
  }, []);

  const blockAt = (e: ReactMouseEvent) => {
    const r = stageRef.current!.getBoundingClientRect();
    return tops.current.findIndex((p) => Math.hypot(e.clientX - r.left - p.x, e.clientY - r.top - p.y) <= p.r);
  };

  /** a plain click flies the camera into the block (or fades to blue without the 3D scene), then navigates */
  const onLink = (e: ReactMouseEvent<HTMLAnchorElement>, to: string, index: number) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (veil.current) return;
    const section = sectionRef.current!;
    section.dataset.flying = 'true';
    const v = makeVeil();
    veil.current = v;
    let done: Promise<unknown>;
    const fade = (ms: number) => { v.style.transition = `opacity ${ms}ms linear`; v.style.opacity = '1'; };
    if (section.dataset.renderer === 'webgl') {
      done = new Promise<void>((resolve) => {
        // a hidden tab never runs frames: do not hang the navigation
        const timer = window.setTimeout(resolve, FLY_MS + 120);
        flying.current = { index, start: performance.now(), done: () => { clearTimeout(timer); resolve(); } };
        loop.current?.wake();
      });
      window.setTimeout(() => fade(FLY_MS - VEIL_AT_MS), VEIL_AT_MS);
    } else {
      requestAnimationFrame(() => fade(VEIL_REDUCED_MS));
      done = new Promise((r) => window.setTimeout(r, VEIL_REDUCED_MS));
    }
    let taken = false;
    cancel.current = () => { taken = true; };
    const go = () => { if (!taken) navigate(to); };
    void done.then(go, go);
  };

  return (
    <section className="hub" id="sprints" ref={sectionRef} data-tone="black" aria-labelledby="sprints-h">
      <div className="hub-head">
        <h2 id="sprints-h">{t.heading}</h2>
        <p>{t.text}</p>
      </div>
      <div
        className="hub-stage"
        ref={stageRef}
        onClick={(e) => { if (!(e.target as Element).closest('a')) linkRefs.current[blockAt(e)]?.click(); }}
        onPointerMove={(e) => {
          if (e.pointerType === 'touch' || (e.target as Element).closest('a')) return;
          const i = blockAt(e);
          e.currentTarget.style.cursor = i >= 0 ? 'pointer' : '';
          if (i !== hot.current) setHot(i);
        }}
        onPointerLeave={() => setHot(-1)}
      >
        <div className="hub-canvas" ref={holderRef}>
          <Still state={0} className="hub-still" />
        </div>
        <svg className="hub-leaders" aria-hidden="true" focusable="false">
          {HUB_LABELS.map((l, i) => (
            <g key={l.page}>
              <path ref={(el) => { pathRefs.current[i] = el; }} />
              <circle ref={(el) => { dotRefs.current[i] = el; }} r="0" />
            </g>
          ))}
        </svg>
        <nav className="hub-nav" aria-label={UI[lang].services}>
          <ul>
            {HUB_LABELS.map((l, i) => {
              const href = pageHref(l.page, lang, items[i].hash);
              const go = (e: ReactMouseEvent<HTMLAnchorElement>) => onLink(e, langPath(l.page, lang) + items[i].hash, i);
              const hover = { onMouseEnter: () => setHot(i), onMouseLeave: () => setHot(-1), onFocus: () => setHot(i), onBlur: () => setHot(-1) };
              return (
                <li key={l.page} data-side={l.side} data-slot={l.slot}>
                  <a className="hub-go" ref={(el) => { linkRefs.current[i] = el; }} href={href} onClick={go} {...hover}>
                    <span className="hub-finding">{items[i].finding}</span>
                    <span className="sr-only"> </span>
                    <span className="hub-title">{items[i].title}<span aria-hidden="true"> →</span></span>
                  </a>
                  <p className="hub-text">{items[i].text}</p>
                  <p className="hub-price">{items[i].price}</p>
                  <a className="hub-more" href={href} onClick={go} {...hover}>{items[i].link}</a>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
      <p className="hub-note">{home(lang).sprints.priceNote}</p>
    </section>
  );
}
