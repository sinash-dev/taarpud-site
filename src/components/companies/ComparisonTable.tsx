import type { ReactNode } from 'react';
import { normaliseCells } from './logic';
import { RichText } from './RichText';
import { useScrollable } from './useDeepLink';
import type { ComparisonContent } from './types';

/**
 * A real table. On narrow screens CSS turns each row into a stacked card, labelling every value with
 * its column heading (from `data-label`); the content exists once in the DOM, so screen readers do not hear it twice.
 */
export function ComparisonTable({ table, renderCell }: {
  table: ComparisonContent;
  /** Draws one cell; return null to use the default (rich inline text). `rowId` is the row's `id`. */
  renderCell?: (cell: string, rowId: string | undefined) => ReactNode | null;
}) {
  const hi = table.highlightColumn;
  const { ref, tabIndex } = useScrollable<HTMLDivElement>();
  return (
    <div className="fc-cmp-box">
    <div className="fc-cmp-wrap" role="region" aria-label={table.caption} ref={ref} tabIndex={tabIndex}>
      <table className="fc-cmp" role="table">
        <caption>{table.caption}</caption>
        <thead role="rowgroup">
          <tr role="row">
            <th scope="col" role="columnheader" className="fc-cmp-corner"><span className="sr-only">{table.cornerLabel ?? 'Compare'}</span></th>
            {table.columns.map((c, n) => (
              <th key={c} scope="col" role="columnheader" className={n === hi ? 'hi' : undefined}>{c}</th>
            ))}
          </tr>
        </thead>
        <tbody role="rowgroup">
          {table.rows.map((r) => (
            <tr key={r.id ?? r.label} role="row">
              <th scope="row" role="rowheader">{r.label}</th>
              {normaliseCells(r.cells, table.columns.length).map((cell, n) => (
                <td key={n} role="cell" data-label={table.columns[n]} className={n === hi ? 'hi' : undefined}>{renderCell?.(cell, r.id) ?? <RichText text={cell} inline />}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
    </div>
  );
}
