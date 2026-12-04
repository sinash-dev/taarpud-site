import type { JourneyStage } from '../../../components/companies/viz/JourneyDiagram';
import { decide, isComplete, type Answers, type OfferId } from '../../../data/companies/hub';

/** The words on the outlined stage. */
export const SUGGESTED_LABEL = 'Suggested for your answers';

/** Which part of the path diagram holds an offer: the API is the layer under all four stages. */
export const STAGE_OF_OFFER: Record<OfferId, JourneyStage | 'layer'> = { assessment: 'assess', 'trust-kit': 'prove', api: 'layer' };

/** The part to outline: nothing until all three questions are answered. */
export function suggestedStage(a: Partial<Answers>): JourneyStage | 'layer' | undefined {
  return isComplete(a) ? STAGE_OF_OFFER[decide(a).offer] : undefined;
}
