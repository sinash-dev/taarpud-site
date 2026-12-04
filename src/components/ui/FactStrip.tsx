import type { CSSProperties, ReactNode } from 'react';
import './ui.css';

export interface Fact { label: string; value: ReactNode; note?: ReactNode }

/**
 * The facts that decide (who, when, status, price) as a real description list. Two to four facts: fewer renders
 * nothing, more are cut to four. Values come from data files, never typed into a page. Four columns from 860 px,
 * two below, one under 400 px.
 */
export function FactStrip({ facts, label = 'Key facts', className }: { facts?: Fact[]; label?: string; className?: string }) {
  const list = (facts ?? []).slice(0, 4);
  if (list.length < 2) return null;
  return (
    <dl className={['ui-facts', className].filter(Boolean).join(' ')} aria-label={label} style={{ '--ui-n': list.length } as CSSProperties}>
      {list.map((f) => (
        <div className="ui-fact" key={f.label}>
          <dt>{f.label}</dt>
          <dd className="ui-fact-value">{f.value}</dd>
          {f.note != null && <dd className="ui-fact-note">{f.note}</dd>}
        </div>
      ))}
    </dl>
  );
}
