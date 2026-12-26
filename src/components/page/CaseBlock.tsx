/** One application as one large block. It lies dark until it is reached, then stands up in the form of its status. */
import { useEffect, useRef, useState } from 'react';
import type { AppState } from '../../data/sample';
import { prefersReducedMotion } from '../../lib/util';
import { Blocks } from '../scene/Picture';
import { type Frame, FRAME_DEG, bounds, ease, lookOf, mix, mixColor } from '../scene/scene';

const RISE_MS = 900;
const VIEW = { yaw: 24 * FRAME_DEG, pitch: 30 * FRAME_DEG };

function frame(state: AppState, t: number): Frame {
  const a = lookOf('none');
  const b = lookOf(state);
  const e = ease(t);
  return {
    view: VIEW,
    blocks: [{
      x: 0, y: 0, z: 0, w: 2.4, h: mix(a.h, b.h, e), split: mix(a.split, b.split, e), color: mixColor(a.color, b.color, e),
      shadow: mixColor(a.shadow, b.shadow, e), fill: mix(a.fill, b.fill, e), edge: mix(a.edge, b.edge, e),
    }],
  };
}
/** room for the tallest form, so that all three stand on one ground line at one scale */
const BOX = bounds(frame('flag', 1));

export function CaseBlock({ state }: { state: AppState }) {
  const ref = useRef<HTMLDivElement>(null);
  const [t, setT] = useState(1);
  useEffect(() => {
    if (prefersReducedMotion() || typeof IntersectionObserver === 'undefined') return;
    // already seen: it stays as it is
    if (ref.current!.getBoundingClientRect().top < window.innerHeight) return;
    setT(0);
    let raf = 0;
    const io = new IntersectionObserver((e) => {
      if (!e.some((x) => x.isIntersecting)) return;
      io.disconnect();
      let start = 0;
      const tick = (now: number) => {
        start ||= now;
        const next = Math.min(1, (now - start) / RISE_MS);
        setT(next);
        if (next < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }, { threshold: 0.7 });
    io.observe(ref.current!);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);
  return (
    <div className="case-block" ref={ref} data-up={t.toFixed(2)}>
      <Blocks frame={frame(state, t)} box={BOX} />
    </div>
  );
}
