import type { ThumbKind } from './thumbKind';

/**
 * A page silhouette that shows how a template is built: a table, a checklist, a form or running text. Flat, decoration
 * only (the title and the description say everything it says), so it is hidden from assistive technology.
 * Drawn in the page tokens; `--tk-c` carries the colour of the framework pack, if any.
 */
export function DocThumb({ kind }: { kind: ThumbKind }) {
  return (
    <svg className={`tk-thumb tk-thumb--${kind}`} viewBox="0 0 56 72" aria-hidden="true" focusable="false">
      <path className="tk-pg" d="M4 3.5h35l13 13V68.5H4z" />
      <path className="tk-fold" d="M39 3.5v13h13" />
      {kind === 'table' && (
        <g>
          <rect className="tk-fill" x="9" y="24" width="38" height="7" />
          <path className="tk-ln" d="M9 24h38v36H9zM9 31h38M9 38h38M9 45h38M9 52h38M22 24v36M35 24v36" />
          <rect className="tk-bar" x="9" y="10" width="20" height="3.5" rx="1.5" />
        </g>
      )}
      {kind === 'checklist' && (
        <g>
          <rect className="tk-bar" x="9" y="10" width="20" height="3.5" rx="1.5" />
          {[0, 1, 2, 3, 4].map((i) => (
            <g key={i} transform={`translate(0 ${i * 9.5})`}>
              <rect className={i < 2 ? 'tk-box tk-box--on' : 'tk-box'} x="9" y="22" width="6.5" height="6.5" rx="1.2" />
              {i < 2 && <path className="tk-tick" d="M10.4 25.2l1.9 1.9 3-3.6" />}
              <rect className="tk-txt" x="20" y="23.8" width={i % 2 ? 24 : 27} height="3" rx="1.5" />
            </g>
          ))}
        </g>
      )}
      {kind === 'form' && (
        <g>
          <rect className="tk-bar" x="9" y="10" width="20" height="3.5" rx="1.5" />
          {[0, 1, 2].map((i) => (
            <g key={i} transform={`translate(0 ${i * 14})`}>
              <rect className="tk-txt" x="9" y="21" width="14" height="2.6" rx="1.3" />
              <rect className="tk-field" x="9" y="25.5" width="38" height="7.5" rx="1.5" />
            </g>
          ))}
          <rect className="tk-fill" x="9" y="62" width="15" height="4.5" rx="2" />
        </g>
      )}
      {kind === 'narrative' && (
        <g>
          <rect className="tk-bar" x="9" y="10" width="26" height="3.5" rx="1.5" />
          {[[22, 38], [27, 34], [32, 38], [37, 24]].map(([y, w]) => <rect key={y} className="tk-txt" x="9" y={y} width={w} height="3" rx="1.5" />)}
          <rect className="tk-bar tk-bar--s" x="9" y="45" width="18" height="3" rx="1.5" />
          {[[53, 38], [58, 30]].map(([y, w]) => <rect key={y} className="tk-txt" x="9" y={y} width={w} height="3" rx="1.5" />)}
        </g>
      )}
    </svg>
  );
}
