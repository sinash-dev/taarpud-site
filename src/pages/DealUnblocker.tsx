import { SalesPage } from '../components/page/SalesPage';
import { ReadinessMatrix } from '../components/figures/ReadinessMatrix';
import { DEAL } from '../data/dealUnblocker';

export function DealUnblocker() {
  return <SalesPage data={DEAL} figure={<ReadinessMatrix />} />;
}
