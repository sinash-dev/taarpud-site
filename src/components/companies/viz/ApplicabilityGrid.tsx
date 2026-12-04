import type { GridCell, GridRow } from '../../../lib/companiesDemo';
import { Figure, Scroll, StatusIcon } from './shared';
import { STATUS_HELP, STATUS_TEXT, fmt, plural } from './labels';
import type { CellStatus } from './labels';

export interface ApplicabilityGridProps {
  rows: GridRow[];
  /** Market codes in column order. */
  markets: string[];
  /** Market code to display name. Codes are used when a name is missing. */
  marketNames?: Record<string, string>;
  isPlaceholder?: boolean;
  /** Review status shown once for the whole figure. */
  reviewStatus?: string;
  caption?: string;
}

const ORDER: CellStatus[] = ['now', 'upcoming', 'check', 'none'];

/** The detail line under a cell's status. Dates come from the data; nothing is typed in. */
export function cellDetail(c: GridCell, role: GridRow['role']): string {
  if (c.status === 'check') return `The customer has ${plural(c.customerDuties, 'duty', 'duties')} here. No duty falls on the provider.`;
  const parts: string[] = [];
  if (c.inEffect > 0) parts.push(`${c.inEffect} in effect${c.until ? `, until ${fmt(c.until)}` : ''}`);
  if (c.upcoming > 0) parts.push(`${c.upcoming} from ${fmt(c.nextDate ?? '')}`.trim());
  if (parts.length === 0) return role === 'deployer' ? 'No duty for the customer here.' : 'No duty for the provider here.';
  return parts.join('; ');
}

function Legend() {
  return (
    <ul className="fcv-legend" aria-label="Legend">
      {ORDER.map((s) => (
        <li key={s}>
          <span className={`fcv-sw fcv-st-${s}`} aria-hidden="true"><StatusIcon status={s} /></span>
          <span><b>{STATUS_TEXT[s]}</b> <span className="fcv-muted">{STATUS_HELP[s]}</span></span>
        </li>
      ))}
    </ul>
  );
}

/** Systems by markets. A real table: on narrow screens each row becomes a stacked block. */
export function ApplicabilityGrid({ rows, markets, marketNames = {}, isPlaceholder, reviewStatus, caption }: ApplicabilityGridProps) {
  const name = (m: string) => marketNames[m] ?? m;
  const text = caption ?? 'Where each fictional system has duties, by market. Each cell is computed by running the system profile through the Obligation Graph.';
  return (
    <Figure title="Systems by markets" caption={text} className="fcv-grid" reviewStatus={reviewStatus} placeholder={isPlaceholder}>
      <Legend />
      <Scroll label="Applicability grid">
        <table className="fcv-gt">
          <thead>
            <tr>
              <th scope="col">System</th>
              {markets.map((m) => <th key={m} scope="col">{name(m)}</th>)}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={`${r.systemId}-${r.role}`} className={r.role === 'deployer' ? 'fcv-customer' : undefined}>
                <th scope="row">
                  <span className="fcv-rowname">{r.label}</span>
                  <span className="fcv-rowrole">{r.role === 'provider' ? 'Duties for the provider' : 'Duties for the customer (deployer)'}</span>
                </th>
                {r.cells.map((c) => (
                  <td key={c.market} data-label={name(c.market)} className={`fcv-cell fcv-st-${c.status}`}>
                    <span className="fcv-cellhead"><StatusIcon status={c.status} /><b>{STATUS_TEXT[c.status]}</b></span>
                    {!isPlaceholder && <span className="fcv-celltext">{cellDetail(c, r.role)}</span>}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </Scroll>
    </Figure>
  );
}
