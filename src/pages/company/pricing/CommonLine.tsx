import { Link } from '../../../components/Link';
import { FAQ_COMMON } from '../../../data/companies/pricing';

/** One link line under the FAQ: the questions that hold for every offer are on the hub. */
export function CommonLine() {
  return (
    <p className="fp-pr-common">{FAQ_COMMON.before} <Link to={FAQ_COMMON.to}>{FAQ_COMMON.label}</Link></p>
  );
}
