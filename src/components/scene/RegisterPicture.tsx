/**
 * The Shadow AI opening: the small register in front, what was bought behind it. Once, after loading, the AI among the
 * bought apps lights up and the two red flags rise. The page is delivered with that end drawn, so it is what shows without
 * scripts, without motion, and when the script never arrives. No canvas: 42 blocks as SVG.
 */
import { useEffect, useState } from 'react';
import { words } from '../../content/pages';
import type { Lang } from '../../i18n';
import { prefersReducedMotion } from '../../lib/util';
import { Blocks } from './Picture';
import { REGISTER_SCENE } from './register';
import { type Box, bounds } from './scene';

const WAIT_MS = 700;
const LIGHT_MS = 3200;
const END = REGISTER_SCENE.states - 1;
const ENDS = [0, END].map((p) => bounds(REGISTER_SCENE.frame(p)));
/** room for the tallest state, so that nothing moves but the blocks */
const VIEW: Box = {
  left: Math.min(...ENDS.map((b) => b.left)),
  top: Math.min(...ENDS.map((b) => b.top)),
  right: Math.max(...ENDS.map((b) => b.right)),
  bottom: Math.max(...ENDS.map((b) => b.bottom)),
};

export function RegisterPicture({ lang }: { lang: Lang }) {
  const w = words(lang);
  const [p, setP] = useState(END);
  const [run, setRun] = useState(false);
  useEffect(() => {
    setRun(true);
    if (prefersReducedMotion()) return;
    setP(0);
    let raf = 0;
    let start = 0;
    const tick = (now: number) => {
      start ||= now + WAIT_MS;
      const next = END * Math.max(0, Math.min(1, (now - start) / LIGHT_MS));
      setP(next);
      if (next < END) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);
  return (
    <>
      <p className="bp-group">{w.notOnRegister}</p>
      <div className="reg-live" data-progress={p.toFixed(2)} data-run={run || undefined}>
        <Blocks frame={REGISTER_SCENE.frame(p)} box={VIEW} />
      </div>
      <p className="bp-group">{w.onRegister}</p>
      <p className="bp-block">{w.block}</p>
    </>
  );
}
