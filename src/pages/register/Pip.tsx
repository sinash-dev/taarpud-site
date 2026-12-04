import './pips.css';

/**
 * One pip: a small square that says one thing by its shape, never by colour alone.
 * `solid` is done or in effect, `hatch` is upcoming, `open` is not done yet. Drawn in `currentColor` so greyscale,
 * print and forced colours keep the three shapes apart. Not focusable and hidden from assistive technology: the
 * count is always written as text beside the pips.
 */
export type PipKind = 'solid' | 'hatch' | 'open';

export function Pip({ kind }: { kind: PipKind }) {
  return (
    <svg viewBox="0 0 12 12" className={`pip pip--${kind}`} aria-hidden="true" focusable="false">
      <rect x="1" y="1" width="10" height="10" rx="1.5" className="pip-box" />
      {kind === 'hatch' && <path d="M1 5L5 1M1 9L9 1M3 11L11 3M7 11L11 7" className="pip-hatch" />}
    </svg>
  );
}

/** A row of pips, hidden from assistive technology. */
export function Pips({ kinds }: { kinds: PipKind[] }) {
  return <span className="pips" aria-hidden="true">{kinds.map((k, i) => <Pip key={i} kind={k} />)}</span>;
}
