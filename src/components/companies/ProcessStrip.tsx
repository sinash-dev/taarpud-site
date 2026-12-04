import type { ReactNode } from 'react';
import { Path, type PathNode } from '../stage';
import { stepAnchor } from './logic';
import type { ProcessStep } from './types';
import './processStrip.css';

/** Moves to a step: sets the hash and tells each step's Disclosure (it listens for `routechange`) to open and scroll. */
function goTo(e: { preventDefault(): void }, anchor: string) {
  e.preventDefault();
  history.replaceState(history.state, '', `#${anchor}`);
  window.dispatchEvent(new Event('routechange'));
}

/** The nodes of a strip: one per step, in order, each linking to the step's own anchor. Pure, so it can be tested. */
export function stripNodes(steps: ProcessStep[], idPrefix: string, meta?: (index: number) => ReactNode): PathNode[] {
  return steps.map((s, n) => {
    const anchor = stepAnchor(idPrefix, s.id);
    return {
      id: s.id,
      who: s.who,
      meta: meta?.(n),
      label: <a href={`#${anchor}`} onClick={(e) => goTo(e, anchor)}>{s.title}</a>,
    };
  });
}

/**
 * The process at a glance: the steps in order on one line, each with its number, title and who does it (You, Together or
 * Us), each linking to the step below. It is built from the same steps as the list, so it adds no text of its own. From
 * 860 px it runs across (and scrolls sideways inside its own box when there are many steps); below that it runs down. From
 * 1200 px it takes the wide column.
 */
export function ProcessStrip({ steps, idPrefix, label, meta }: { steps: ProcessStep[]; idPrefix: string; label: string; meta?: (index: number) => ReactNode }) {
  return (
    <div className="fc-pstrip fc-wide">
      <Path variant="sequence" orientation="horizontal" label={label} nodes={stripNodes(steps, idPrefix, meta)} />
    </div>
  );
}
