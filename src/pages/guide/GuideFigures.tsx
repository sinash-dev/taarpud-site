/**
 * Small pictures over the text of a guide. Each one is built from the same data as the text beside it and is hidden from
 * assistive technology, because the text it repeats stays on the page. No size here stands for an amount: steps and
 * boxes are all equal.
 */
import type { CSSProperties } from 'react';
import { Path, type PathNode } from '../../components/stage/Path';
import { splitOpening } from '../../lib/util';
import { functionsCycle, penaltySteps, rolesFlow } from './guideModel';
import './guideFigures.css';

/** The fines as equal steps, in the order the data gives them. Caps are maxima in the data's words; nothing is summed or scaled. */
export function PenaltyLadder({ penalties }: { penalties: string }) {
  const steps = penaltySteps(penalties);
  if (steps.length === 0) return null;
  return (
    <div className="gf-pen" aria-hidden="true">
      <ol className="gf-pen-list">
        {steps.map((s, i) => (
          <li key={s.text} className="gf-pen-step" style={{ '--i': i } as CSSProperties}>
            <b className="gf-pen-cap">{s.cap}</b>{s.rest}
          </li>
        ))}
      </ol>
    </div>
  );
}

/** Govern as the outer ring, Map, Measure and Manage in the loop inside it. No arrowheads: the text gives no direction. */
export function FunctionsRing({ items }: { items: readonly { t: string; d: string }[] }) {
  const fc = functionsCycle(items);
  if (!fc) return null;
  const [, supports] = splitOpening(fc.govern.d);
  return (
    <div className="gf-ring" aria-hidden="true">
      <p className="gf-ring-top"><b>{fc.govern.t}</b>{supports && <span> {supports}</span>}</p>
      <div className="gf-loop">
        {fc.cycle.map((c, i) => <span key={c.t} className={`gf-node gf-node--${i}`}>{c.t}</span>)}
      </div>
    </div>
  );
}

/** The steps of a roadmap as a numbered path: the titles only. The numbered list with its sentences stays below. */
export function RoadmapPath({ steps }: { steps: readonly { t: string }[] }) {
  const nodes: PathNode[] = steps.map((s) => ({ id: s.t, label: s.t }));
  return (
    <div className="gf-path" aria-hidden="true">
      <Path nodes={nodes} label="Roadmap to compliance, in short" variant="sequence" orientation="horizontal" />
    </div>
  );
}

/** Provider, importer and distributor, deployer: the two relations the text states. */
export function RolesChain({ items }: { items: readonly { t: string }[] }) {
  const r = rolesFlow(items);
  if (!r) return null;
  const arrow = (up: boolean) => (
    <svg className={`gf-arrow${up ? ' gf-arrow--up' : ''}`} viewBox="0 0 32 32" width="32" height="32" focusable="false">
      <path d={up ? 'M16 28V6M8 13l8-8 8 8' : 'M4 16h22M19 8l8 8-8 8'} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
  return (
    <div className="gf-roles" aria-hidden="true">
      <span className="gf-role gf-role--provider">{r.provider}</span>
      <span className="gf-link">{arrow(false)}</span>
      <span className="gf-role gf-role--importer">{r.importer}</span>
      <span className="gf-back">{arrow(true)}<span className="gf-accident">{r.accident}</span></span>
      <span className="gf-role gf-role--deployer">{r.deployer}</span>
    </div>
  );
}

/** Legend of the category bar: a swatch, the category name and its exact count of examples, for every segment of the bar. */
export function BarKey({ items }: { items: { id: string; label: string; color: string; count: string }[] }) {
  if (items.length === 0) return null;
  return (
    <ul className="gf-key" aria-hidden="true">
      {items.map((i) => (
        <li key={i.id}><span className="swatch" style={{ background: i.color }} />{i.label}: <b>{i.count}</b></li>
      ))}
    </ul>
  );
}
