import type { ReactNode } from 'react';
import { ReviewBadge } from '../../ReviewBadge';
import { PLACEHOLDER_NOTE } from './labels';
import type { CellStatus } from './labels';

export function PlaceholderNote() {
  return <p className="fcv-note" role="note">{PLACEHOLDER_NOTE}</p>;
}

export function IllustrativePill({ children = 'Illustrative' }: { children?: ReactNode }) {
  return <span className="fcv-pill fcv-pill-illus">{children}</span>;
}

/** The scroll box for anything wide: a labelled, focusable region. */
export function Scroll({ label, children }: { label: string; children: ReactNode }) {
  return <div className="fcv-scroll" role="region" aria-label={label} tabIndex={0}>{children}</div>;
}

interface FigureProps {
  /** Short visible title (a paragraph, not a heading, so it never breaks the page's heading order). */
  title: string;
  caption: ReactNode;
  className?: string;
  /** Shown beside the caption when the figure holds graph content. */
  reviewStatus?: string;
  placeholder?: boolean;
  illustrative?: boolean;
  /** The table alternative. Omit when the figure is itself real text. */
  table?: ReactNode;
  tableLabel?: string;
  children: ReactNode;
}

export function Figure({ title, caption, className = '', reviewStatus, placeholder, illustrative, table, tableLabel, children }: FigureProps) {
  return (
    <figure className={`fcv ${className}`.trim()}>
      <p className="fcv-title">{title}{illustrative && <> <IllustrativePill /></>}</p>
      {placeholder && <PlaceholderNote />}
      <div className="fcv-body">{children}</div>
      <figcaption className="fcv-cap">
        {caption}
        {reviewStatus && !placeholder && <> <ReviewBadge status={reviewStatus} /></>}
      </figcaption>
      {table && (
        <details className="fcv-details">
          <summary>View as a table</summary>
          <Scroll label={tableLabel ?? `${title}, as a table`}>{table}</Scroll>
        </details>
      )}
    </figure>
  );
}

/** Small drawn icons for the four statuses; the label next to them carries the meaning. */
export function StatusIcon({ status }: { status: CellStatus }) {
  const common = { width: 16, height: 16, viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true, focusable: false, className: 'fcv-icon' };
  if (status === 'now') return <svg {...common}><path d="M3 8.5l3.2 3L13 4.8" /></svg>;
  if (status === 'upcoming') return <svg {...common}><circle cx="8" cy="8" r="5.6" /><path d="M8 4.8V8l2.2 1.4" /></svg>;
  if (status === 'check') return <svg {...common}><path d="M5.6 6.2a2.5 2.5 0 114 2c-.9.6-1.6 1.1-1.6 2.1" /><path d="M8 12.4v.1" /></svg>;
  return <svg {...common}><path d="M4 8h8" /></svg>;
}
