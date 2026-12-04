import { SprintLayout } from '../components/SprintLayout';
import { ReadinessMatrix } from '../components/figures/ReadinessMatrix';
import { DEAL } from '../data/dealUnblocker';

export function DealUnblocker() {
  return <SprintLayout page={DEAL} figure={<ReadinessMatrix />} />;
}
