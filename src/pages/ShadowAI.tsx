import { SprintLayout } from '../components/SprintLayout';
import { ShadowRadar } from '../components/figures/ShadowRadar';
import { SHADOW } from '../data/shadowAi';

export function ShadowAI() {
  return <SprintLayout page={SHADOW} figure={<ShadowRadar />} />;
}
