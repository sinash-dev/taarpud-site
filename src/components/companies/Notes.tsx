import type { ReactNode } from 'react';
import { ReviewBadge } from '../ReviewBadge';
import { Status } from '../ui/Status';
import { Icon } from './icons';
import type { Availability } from './types';

export const ILLUSTRATIVE_TEXT = 'Illustrative example – fictional company';
export const NLA_DEFAULT = 'This is general information, not legal advice. Where you need a legal opinion, ask a qualified lawyer.';
export const GRAPH_MISSING_TEXT = 'Live data appears once the Obligation Graph snapshot is synced';

/** Marks a story or sample built around a made-up company. Always shown on those blocks. */
export function IllustrativeBadge() {
  return <Status tone="none" label={ILLUSTRATIVE_TEXT} className="fc-illustrative" />;
}

/** Shown in place of live Obligation Graph data when the snapshot is missing. */
export function GraphMissingNote() {
  return (
    <p className="fc-graph-missing" role="note">
      <Icon name="refresh" size={16} />
      <span>{GRAPH_MISSING_TEXT}</span>
    </p>
  );
}

/** The standing reminder. Pass children to replace the default wording. */
export function NotLegalAdvice({ children }: { children?: ReactNode }) {
  return (
    <p className="fc-nla" role="note">
      <Icon name="info" size={16} />
      <span>{children ?? NLA_DEFAULT}</span>
    </p>
  );
}

/** "Draft – not yet reviewed" for Obligation Graph content that has not been through human review. */
export function DraftBadge() {
  return <ReviewBadge status="machine_draft" />;
}

/** "Available now" or "Early access". Word, icon and pattern, never colour alone. */
export function AvailabilityBadge({ availability }: { availability: Availability }) {
  const now = availability === 'now';
  return <Status tone={now ? 'now' : 'next'} label={now ? 'Available now' : 'Early access'} />;
}
