import { memo, useMemo } from 'react';
import type { Lens } from '../../data/frameworks';
import { fwColor } from '../../data/fwKind';
import { FW_BY_ID } from '../../data/frameworks';
import { LazyFigure } from './LazyFigure';
import { REQ_WORD, frameworkOrder, type ReqState } from './modelLogic';
import { coverageColumns } from './modelPics';
import './modelPics.css';

/** One mark per state. Met has a tick, partly met a half circle, not met an empty circle. Never red: the page has not told anyone they are non-compliant. */
function Mark({ state }: { state: ReqState }) {
  return (
    <svg className="cm-mark" width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      {state === 'met' && <><circle cx="8" cy="8" r="7" className="cm-mk-fill" /><path d="M4.6 8.2l2.4 2.4 4.4-4.8" className="cm-mk-tick" /></>}
      {state === 'partly' && <><circle cx="8" cy="8" r="6.5" className="cm-mk-ring" /><path d="M8 1.5a6.5 6.5 0 0 0 0 13z" className="cm-mk-half" /></>}
      {state === 'not' && <circle cx="8" cy="8" r="6.5" className="cm-mk-ring" />}
    </svg>
  );
}

/**
 * "How the rules apply" as a picture: one column per framework, one cell per requirement, in the order and with the state
 * logic of the text list below it. The state is about the safeguards switched on in the simulation, not about the law.
 * A requirement that names no safeguard in the simulation has no state, as in the list.
 */
function Matrix({ labId, m, lens }: { labId: string; m: Set<string>; lens: Lens }) {
  const cols = useMemo(() => coverageColumns(frameworkOrder(lens), labId, m), [labId, m, lens]);
  const rows = Math.max(...cols.map((c) => c.cells.length));
  return (
    <LazyFigure minBlock={rows * 54 + 90}>
    <figure className="cm">
      <div className="cm-scroll" role="region" aria-label="Requirements by framework" tabIndex={0}>
        <ol className="cm-cols">
          {cols.map((c) => (
            <li key={c.id} className="cm-col">
              <p className="cm-head"><span className="tab-dot" style={{ background: fwColor(FW_BY_ID[c.id]) }} aria-hidden="true" /><abbr title={c.name}>{c.short}</abbr></p>
              <ul className="cm-cells" aria-label={c.name}>
                {c.cells.map((x, i) => (
                  <li key={i} className={`cm-cell cm-${x.state ?? 'none'}`}>
                    {x.ref && <span className="cm-ref">{x.ref}</span>}
                    <span className="sr-only">{x.text}</span>
                    {x.state ? <span className="cm-state"><Mark state={x.state} />{REQ_WORD[x.state]}</span> : <span className="cm-dash" aria-hidden="true">–</span>}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </div>
      <figcaption className="cm-cap">In the simulation. Indicative, for teaching.</figcaption>
    </figure>
    </LazyFigure>
  );
}

export const CoverageMatrix = memo(Matrix);
