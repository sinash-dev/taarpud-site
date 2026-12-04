import { SalesPage } from '../components/page/SalesPage';
import { ShadowRadar } from '../components/figures/ShadowRadar';
import { SHADOW } from '../data/shadowAi';

export function ShadowAI() {
  return <SalesPage data={SHADOW} figure={<ShadowRadar />} />;
}
