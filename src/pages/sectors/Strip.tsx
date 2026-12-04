import { type Sector } from '../../data/sectors';
import { COLS, LEVEL, LevelMark } from './Matrix';
import './strip.css';

/**
 * The four marks of one sector (the same row the matrix shows): the rule, a mark told apart by shape, and its word.
 * `compact` is for a card: no notes. The full row, with the matrix notes, goes at the top of a sector page.
 * Every item is a list item with its words, so the marks are never the only carrier.
 */
export function SectorMarks({ sector, compact = false, label }: { sector: Sector; compact?: boolean; label?: string }) {
  return (
    <ul className={`sx-strip${compact ? ' sx-strip--compact' : ''}`} aria-label={label}>
      {COLS.map((c) => {
        const cell = sector.matrix[c.k];
        return (
          <li key={c.k} className={`sx-mi sx-mi--${cell.level}`}>
            <span className="sx-mi-label">{c.label}{!compact && <span className="sx-mi-sub"> {c.sub}</span>}</span>
            <span className="sx-mi-state"><LevelMark level={cell.level} /><b className="sx-mi-word">{LEVEL[cell.level]}</b></span>
            {!compact && <span className="sx-mi-note">{cell.note}</span>}
          </li>
        );
      })}
    </ul>
  );
}
