import { Icon } from '../../components/companies/icons';
import { ReviewLadder } from '../../components/stage';
import './about.css';

const ARROW = (
  <>
    <span className="chain-arr chain-arr--h" aria-hidden="true"><Icon name="arrow" size={22} /></span>
    <span className="chain-arr chain-arr--v" aria-hidden="true"><Icon name="chevron" size={22} /></span>
  </>
);

/**
 * From the official source to this site: source, graph item, one of three review levels, the site. The ladder is shown
 * without a current level: the picture says how an item is checked, never where any item stands, so it cannot bring the
 * "Draft – not yet reviewed" label back while the owner switch hides it. The same chain is the list under it.
 */
export function EvidenceChain() {
  return (
    <ol className="chain" aria-label="From official source to this site">
      <li className="chain-step">
        <span className="chain-node"><Icon name="book" size={22} /><b>Official source</b></span>
        {ARROW}
      </li>
      <li className="chain-step">
        <span className="chain-node"><Icon name="layers" size={22} /><b>Graph item</b></span>
        {ARROW}
      </li>
      <li className="chain-step chain-step--wide">
        <span className="chain-node chain-node--ladder">
          <span className="chain-head"><Icon name="shield" size={22} /><b>Review</b></span>
          <ReviewLadder />
        </span>
        {ARROW}
      </li>
      <li className="chain-step chain-step--last">
        <span className="chain-node"><Icon name="globe" size={22} /><b>This site</b></span>
      </li>
    </ol>
  );
}
