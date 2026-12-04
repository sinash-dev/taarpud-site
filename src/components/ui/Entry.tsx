import type { ElementType, ReactNode } from 'react';
import './ui.css';

/** A ruled list of entries: `<ul>`, or `<ol>` when the order matters. */
export function EntryList({ ordered = false, label, className, children }: { ordered?: boolean; label?: string; className?: string; children?: ReactNode }) {
  const List = ordered ? 'ol' : 'ul';
  return <List className={['ui-entries', className].filter(Boolean).join(' ')} aria-label={label}>{children}</List>;
}

/**
 * Reference content as a ruled row: a reference in the margin (article, number or date), the title, the text and an
 * optional `Status`. The reference sits above the title below 860 px. Use `date` to set the reference in the rubric colour.
 */
export function Entry({ reference, date = false, title, status, as: Heading = 'h3', id, children }: {
  /** The margin reference (spec name `ref`; renamed because React reserves that prop). */
  reference?: ReactNode;
  date?: boolean;
  title: ReactNode;
  status?: ReactNode;
  as?: ElementType;
  id?: string;
  children?: ReactNode;
}) {
  return (
    <li className={reference != null ? "ui-entry" : "ui-entry ui-entry--noref"} id={id}>
      {reference != null && <div className={`ui-entry-ref${date ? ' ui-entry-ref--date' : ''}`}>{reference}</div>}
      <div className="ui-entry-main">
        <Heading className="ui-entry-title">{title}{status != null && <span className="ui-entry-status">{status}</span>}</Heading>
        {children != null && <div className="ui-entry-text">{children}</div>}
      </div>
    </li>
  );
}
