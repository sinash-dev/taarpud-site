/**
 * Where the exposure sits: one ground with every application on it. Choosing a group lifts it and dims the rest;
 * switching between class and business area lets the blocks walk to their new places. The groups filter the worklist.
 */
import { useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from '../../lib/util';
import { Blocks } from '../scene/Picture';
import { type Block, type Frame, ease, mix, mixColor } from '../scene/scene';
import { AREA_ORDER, CLASS_ORDER, type Filter, type Row } from './data';
import { ground } from './ground';
import { AREAS, CLASSES, RISK } from './text';

const WALK_MS = 700;

/** The frame shown: it follows the target block by block. */
function useWalk(target: Frame): Frame {
  const [frame, setFrame] = useState(target);
  const shown = useRef(target);
  const key = target.blocks.map((b) => `${b.x.toFixed(2)},${b.y},${b.z.toFixed(2)},${b.fill}`).join();
  useEffect(() => {
    const from = shown.current;
    const show = (f: Frame) => { shown.current = f; setFrame(f); };
    if (prefersReducedMotion() || from.blocks.length !== target.blocks.length) return show(target);
    let raf = 0;
    let start = 0;
    const tick = (now: number) => {
      start ||= now;
      const t = Math.min(1, (now - start) / WALK_MS);
      const e = ease(t);
      show(t === 1 ? target : {
        view: target.view,
        blocks: target.blocks.map((b, i): Block => {
          const a = from.blocks[i];
          return {
            x: mix(a.x, b.x, e), y: mix(a.y, b.y, e), z: mix(a.z, b.z, e), w: b.w, h: mix(a.h, b.h, e), split: mix(a.split, b.split, e),
            color: mixColor(a.color, b.color, e), shadow: mixColor(a.shadow, b.shadow, e), fill: mix(a.fill, b.fill, e), edge: mix(a.edge, b.edge, e),
          };
        }),
      });
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [key]);
  return frame;
}

export function RiskPicture({ rows, filter, onFilter, live }: {
  rows: readonly Row[];
  filter: Filter;
  onFilter: (f: Filter) => void;
  live: boolean;
}) {
  const [by, setBy] = useState<'cls' | 'area'>('cls');
  /** groups side by side: all on a wide screen (0), four on a tablet, three or two on a phone */
  const [across, setAcross] = useState(0);
  useEffect(() => {
    const sizes = [[window.matchMedia('(min-width: 1000px)'), 0], [window.matchMedia('(min-width: 600px)'), 4], [window.matchMedia('(min-width: 360px)'), 3]] as const;
    const read = () => setAcross(sizes.find(([m]) => m.matches)?.[1] ?? 2);
    read();
    sizes.forEach(([m]) => m.addEventListener('change', read));
    return () => sizes.forEach(([m]) => m.removeEventListener('change', read));
  }, []);
  const groups = (by === 'cls' ? CLASS_ORDER : AREA_ORDER)
    .map((value) => ({ value: value as string, members: rows.filter((r) => r[by] === value) }))
    .filter((g) => g.members.length);
  const chosen = filter?.by === by ? filter.value : null;
  const g = ground(rows, groups, across || groups.length, chosen);
  const frame = useWalk(g.frame);
  return (
    <div className="dash-risk">
      <div className="dash-bar">
        <h3>{RISK.heading}</h3>
        {live && (
          <>
            <p className="dash-hint">{RISK.hint}</p>
            <div className="dash-seg" role="group" aria-label={RISK.by}>
              {(['cls', 'area'] as const).map((k) => (
                <button key={k} type="button" aria-pressed={by === k} onClick={() => { setBy(k); onFilter(null); }}>
                  {k === 'cls' ? RISK.byClass : RISK.byArea}
                </button>
              ))}
            </div>
          </>
        )}
      </div>
      <div className="dash-ground" data-blocks={rows.length} style={{ ['--above' as string]: `${g.above}%` }}>
        <Blocks frame={frame} box={g.box} />
        <ul className="dash-groups">
          {groups.map(({ value, members }, n) => {
            const slot = g.slots[n];
            const flags = members.filter((r) => r.state === 'flag').length;
            const pressed = chosen === value;
            const content = (
              <>
                <b>{members.length}</b>
                <span>{by === 'cls' ? CLASSES[value as keyof typeof CLASSES] : AREAS[value as keyof typeof AREAS]}</span>
                {by === 'area' && flags > 0 && <small>{RISK.flags(flags)}</small>}
              </>
            );
            return (
              <li key={value} data-group={value} data-flag={(by === 'cls' && (value === 'prohibited' || value === 'high')) || undefined}
                data-dim={(chosen !== null && !pressed) || undefined}
                style={{ left: `${slot.left}%`, top: `${slot.top}%`, width: `${slot.width}%`, height: `${slot.height}%` }}>
                {live ? (
                  <button type="button" className="dash-group" aria-pressed={pressed} onClick={() => onFilter(pressed ? null : ({ by, value } as Filter))}>
                    {content}
                  </button>
                ) : <div className="dash-group">{content}</div>}
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
