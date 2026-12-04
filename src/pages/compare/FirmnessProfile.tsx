import { useId, useState } from 'react';
import { FRAMEWORKS, FW_BY_ID, type FwId } from '../../data/frameworks';
import { firmnessProfile } from './logic';
import './compare.css';

/** The same three bars as the grid, drawn still: a shape and a count, so a level reads in greyscale. */
function StillBars({ lv }: { lv: number }) {
  return (
    <span className="cmp-bars" aria-hidden>
      {[1, 2, 3].map((i) => <span key={i} className={i <= lv ? 'cmp-bar is-on' : 'cmp-bar'} style={{ blockSize: 5 + i * 4 }} />)}
    </span>
  );
}

/**
 * One framework across every topic: eleven equal cells in topic order, each with its bars and the words of the rubric.
 * It reads the same table as the strength grid. Nothing is added up and the cells are not ranked.
 */
export function FirmnessProfile({ initial }: { initial: FwId }) {
  const [fw, setFw] = useState<FwId>(initial);
  const id = useId();
  const cells = firmnessProfile(fw);
  return (
    <div className="cmp-prof">
      <div className="gap-pick">
        <label htmlFor={id}>Framework</label>
        <select id={id} value={fw} onChange={(e) => setFw(e.target.value as FwId)}>
          {FRAMEWORKS.map((f) => <option key={f.id} value={f.id}>{f.short}</option>)}
        </select>
      </div>
      <ol className="cmp-prof-list" aria-label={`${FW_BY_ID[fw].short}, topic by topic`}>
        {cells.map((c) => (
          <li key={c.id} className="cmp-prof-cell" data-level={c.level}>
            <span className="cmp-prof-topic">{c.label}</span>
            <StillBars lv={c.level} />
            <span className="cmp-prof-word">{c.word}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
