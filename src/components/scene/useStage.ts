/** The engine on a canvas: loaded after the page, and only when the visitor can have motion and WebGL. */
import { prefersReducedMotion } from '../../lib/util';
import type { Engine } from './engine';

export function canRender(): boolean {
  if (prefersReducedMotion() || typeof ResizeObserver === 'undefined' || typeof IntersectionObserver === 'undefined') return false;
  try {
    const c = document.createElement('canvas');
    const gl = (c.getContext('webgl2') || c.getContext('webgl')) as WebGLRenderingContext | null;
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
    return !!gl;
  } catch {
    return false;
  }
}

export interface Loop {
  /** draw again on the next frame */
  wake(): void;
  stop(): void;
}

/**
 * Puts a fresh canvas into `stage` and calls `draw` while the stage is on screen. `draw` returns true while something
 * is still moving; otherwise the loop sleeps until wake(), a scroll or a resize. `lost` runs if there is no picture.
 */
export function runStage(
  stage: HTMLElement,
  draw: (engine: Engine, now: number, width: number, height: number) => boolean,
  lost: () => void,
): Loop {
  let engine: Engine | null = null;
  let canvas: HTMLCanvasElement | null = null;
  let raf = 0;
  let visible = true;
  let stopped = false;

  const frame = (now: number) => {
    raf = 0;
    if (stopped || !engine || !visible || document.hidden) return;
    if (draw(engine, now, stage.clientWidth, stage.clientHeight)) wake();
  };
  const wake = () => {
    if (!raf && !stopped) raf = requestAnimationFrame(frame);
  };
  const io = new IntersectionObserver((e) => { visible = e[e.length - 1].isIntersecting; wake(); });
  const ro = new ResizeObserver(wake);
  const stop = () => {
    if (stopped) return;
    stopped = true;
    cancelAnimationFrame(raf);
    io.disconnect();
    ro.disconnect();
    window.removeEventListener('scroll', wake);
    document.removeEventListener('visibilitychange', wake);
    engine?.dispose();
    canvas?.remove();
    engine = null;
  };
  const fail = () => { stop(); lost(); };

  io.observe(stage);
  ro.observe(stage);
  window.addEventListener('scroll', wake, { passive: true });
  document.addEventListener('visibilitychange', wake);
  import('./engine')
    .then(({ createEngine }) => {
      if (stopped) return;
      // a fresh canvas each time: a canvas whose context was lost can never get a new one
      canvas = document.createElement('canvas');
      canvas.setAttribute('aria-hidden', 'true');
      stage.prepend(canvas);
      engine = createEngine(canvas, { onLost: fail });
      wake();
    })
    .catch(fail);

  return { wake, stop };
}
