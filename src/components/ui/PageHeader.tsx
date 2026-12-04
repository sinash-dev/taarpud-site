import type { ReactNode } from 'react';
import { Breadcrumbs } from '../Nav';
import { FactStrip, type Fact } from './FactStrip';
import './ui.css';

/**
 * The shared top of a page: crumbs, the one h1, a lead (at most 68ch), an optional fact strip, an optional note
 * line (for the sentences that qualify the facts, such as price terms), and up to two actions. No eyebrow.
 */
export function PageHeader({ trail, title, lead, facts, factsLabel, note, actions }: {
  trail: { to?: string; label: string }[];
  title: ReactNode;
  lead?: ReactNode;
  facts?: Fact[];
  factsLabel?: string;
  note?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <header className="ui-ph">
      <Breadcrumbs trail={trail} />
      <h1 className="ui-ph-title">{title}</h1>
      {lead != null && <div className="ui-ph-lead">{lead}</div>}
      <FactStrip facts={facts} label={factsLabel} />
      {note != null && <div className="ui-ph-note">{note}</div>}
      {actions != null && <div className="ui-ph-actions">{actions}</div>}
    </header>
  );
}
