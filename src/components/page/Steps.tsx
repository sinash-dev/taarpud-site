import { useEffect, useRef, type ReactNode } from 'react';
import type { SprintPage } from '../../data/sprintTypes';
import { useActiveIndex } from '../../lib/scroll';

/**
 * The process steps: numbered "n/N", the active one full white and the rest dimmed, advanced by scroll position.
 * The figure is pinned on the right (desktop) or stacked below (mobile). Reduced motion, no-JS and mobile show every step at full strength.
 */
export function Steps({ page, figure }: { page: SprintPage; figure: ReactNode }) {
  const { process } = page;
  const n = process.steps.length;
  const list = useRef<HTMLOListElement>(null);
  const active = useActiveIndex(list, n);
  const col = useRef<HTMLDivElement>(null);
  // Sticky top = min(88px, 100vh - figureHeight - 24px): a tall figure sticks with its bottom visible; no inner scroll box.
  useEffect(() => {
    const el = col.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const set = () => {
      const top = Math.min(88, window.innerHeight - el.offsetHeight - 24);
      el.style.setProperty('--fig-top', `${Math.round(top)}px`);
    };
    set();
    const ro = new ResizeObserver(set);
    ro.observe(el);
    window.addEventListener('resize', set);
    return () => { ro.disconnect(); window.removeEventListener('resize', set); };
  }, []);
  return (
    <section className="bp-steps" id="process" data-tone="blue" aria-labelledby="bp-process">
      <div className="bp-wrap">
        <p className="bp-kicker">{process.kicker}</p>
        <h2 id="bp-process" className="bp-statement"><span className="bp-white">{process.heading}</span></h2>
        <div className="bp-steps-grid">
          <ol className="bp-steps-list" ref={list}>
            {process.steps.map((s, i) => (
              <li key={s.marker + s.title} className="bp-step" data-active={i === active ? 'true' : 'false'}>
                <p className="bp-step-marker">
                  <span className="bp-step-n">{i + 1}/{n}</span>
                  <span className="bp-step-day">{s.marker}</span>
                </p>
                <h3 className="bp-step-title">{s.title}</h3>
                <p className="bp-step-body">{s.body}</p>
              </li>
            ))}
          </ol>
          <div className="bp-steps-figure" ref={col}>
            <div className="bp-steps-pin">{figure}</div>
          </div>
        </div>
      </div>
    </section>
  );
}
