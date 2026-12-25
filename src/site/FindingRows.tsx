import { BEST_EFFORT, type Finding } from '../content/finding';

/** Result rows as the scan shows them: thread mark, app, finding, evidence chip (word and shape), source. */
export function FindingRows({ rows, columns }: { rows: Finding[]; columns?: string[] }) {
  return (
    <div className="result">
      {columns && (
        <p className="row row-head" aria-hidden="true">
          <span className="row-app">{columns[0]}</span>
          <span className="row-found">{columns[1]}</span>
          <span className="chip-head">{columns[2]}</span>
          <span className="row-source">{columns[3]}</span>
        </p>
      )}
      <ul className="rows">
        {rows.map((r) => (
          <li key={r.app} className="row" data-state={r.state}>
            <i className="row-mark" aria-hidden="true" />
            <p className="row-app">{r.app}</p>
            <p className="row-found"><strong>{r.found}</strong></p>
            <p className="chip" data-evidence={r.state === 'unchecked' ? 'unchecked' : 'known'}>
              <i aria-hidden="true" />
              {columns && <span className="sr-only">{columns[2]}: </span>}
              {r.evidence}
            </p>
            {r.source && (
              <p className="row-source">
                {columns && <span className="sr-only">{columns[3]}: </span>}
                {r.source}
              </p>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function BestEffort() {
  return <p className="best-effort" lang="en">{BEST_EFFORT}</p>;
}
