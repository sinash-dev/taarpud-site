import { reviewLabel } from '../lib/graphCore';
import { SHOW_DRAFT_LABELS } from '../lib/draftLabels';
import { Status } from './ui/Status';

/**
 * "Draft – not yet reviewed" for any Obligation Graph item whose review status is not
 * human_reviewed or expert_verified. Renders nothing for reviewed items, and nothing at all
 * while the owner switch in lib/draftLabels.ts is off.
 */
export function ReviewBadge({ status }: { status: string }) {
  if (!SHOW_DRAFT_LABELS) return null;
  const label = reviewLabel(status);
  if (!label) return null;
  // `pill draft` stays: other specs and styles find the badge by it.
  return <Status tone="draft" label={label} title="Drafted with AI help and not yet checked by a person" className="pill draft" />;
}
