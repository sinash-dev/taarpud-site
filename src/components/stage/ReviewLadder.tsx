import { REVIEW_LEVELS, markedLevel, type ReviewLevel } from './logic';
import './review-ladder.css';

/**
 * The three review levels as a ladder: Draft, Human reviewed, Expert verified. Three rungs of equal size, with one,
 * two and three marks; the order is the only thing it shows, never a share or a score. Each level is written out. Pass
 * `current` to mark where an item stands. While the owner switch hides the "Draft – not yet reviewed" label, a
 * current level of Draft is not marked, so the ladder never brings the label back.
 */
export function ReviewLadder({ current, label = 'Review levels, from least to most checked', className }: { current?: ReviewLevel | null; label?: string; className?: string }) {
  const marked = markedLevel(current);
  return (
    <ol className={['rvl', className].filter(Boolean).join(' ')} aria-label={label}>
      {REVIEW_LEVELS.map((l, i) => (
        <li key={l.id} className={marked === l.id ? 'rvl-li rvl-li--now' : 'rvl-li'}>
          <span className="rvl-pips" aria-hidden="true">
            {REVIEW_LEVELS.map((p, n) => <span key={p.id} className={n <= i ? 'rvl-pip rvl-pip--on' : 'rvl-pip'} />)}
          </span>
          <span className="rvl-text">
            <b className="rvl-name">{l.label}</b>
            {marked === l.id && <span className="rvl-now"> (current level)</span>}
            <span className="rvl-body"> {l.text}</span>
          </span>
        </li>
      ))}
    </ol>
  );
}
