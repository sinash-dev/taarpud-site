import { QUIZZES } from '../../data/quizzes';
import './certGhost.css';

/**
 * A greyed, dashed outline of the certificate with one empty slot per module, shown while no module is passed. Shapes
 * only: no words, hidden from assistive technology, not printed. The real certificate and its table are not touched.
 */
export function CertGhost() {
  return (
    <div className="cg no-print" aria-hidden="true">
      <div className="cg-sheet">
        <span className="cg-bar cg-bar--brand" />
        <span className="cg-bar cg-bar--kicker" />
        <span className="cg-bar cg-bar--name" />
        <ul className="cg-slots">
          {QUIZZES.map((q) => <li key={q.id}><span className="cg-dot" /><span className="cg-bar cg-bar--row" /></li>)}
        </ul>
      </div>
    </div>
  );
}
