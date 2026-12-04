import { DeliverablesList } from '../../../components/companies';
import { FOUNDING_SECTION } from '../../../data/companies/pricing';

/** "Applies to every price": the four facts that hold for every price on the page, with their full sentences. */
export function AppliesToAll() {
  return (
    <div className="fp-pr-applies">
      <h3 className="fp-pr-applies-h">{FOUNDING_SECTION.appliesLabel}</h3>
      <DeliverablesList items={FOUNDING_SECTION.glance} />
    </div>
  );
}
