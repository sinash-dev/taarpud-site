import { Figure } from './shared';

export interface BeforeAfterRow {
  label: string;
  before: number;
  after: number;
}

export interface BeforeAfterBarsProps {
  rows?: BeforeAfterRow[];
  /** What the numbers count, for example "hours". */
  unit?: string;
  beforeLabel?: string;
  afterLabel?: string;
  /** Names the fictional company in the caption. */
  company?: string;
  caption?: string;
}

/** Example numbers for the fictional company. They are made up and the figure says so. */
export const ILLUSTRATIVE_ROWS: BeforeAfterRow[] = [
  { label: 'Answer one customer questionnaire', before: 14, after: 4 },
  { label: 'Work out which laws apply to a new product', before: 40, after: 6 },
  { label: 'Gather evidence for a security review', before: 20, after: 7 },
  { label: 'Check what changed in the rules this quarter', before: 12, after: 2 },
];

/** Bar widths as whole percentages of the largest value. Pure, so it is tested. */
export function barWidths(rows: readonly BeforeAfterRow[]): { before: number; after: number }[] {
  const max = Math.max(1, ...rows.flatMap((r) => [r.before, r.after]));
  return rows.map((r) => ({ before: Math.round((r.before / max) * 100), after: Math.round((r.after / max) * 100) }));
}

export function BeforeAfterBars({ rows = ILLUSTRATIVE_ROWS, unit = 'hours', beforeLabel = 'Before', afterLabel = 'After', company = 'a fictional company', caption }: BeforeAfterBarsProps) {
  const widths = barWidths(rows);
  const text = caption ?? `Illustrative time per task for ${company}. These numbers are examples, not measurements, and your results will differ.`;
  return (
    <Figure
      title="Time per task, before and after"
      caption={text}
      className="fcv-ba"
      illustrative
      table={(
        <table className="fcv-table">
          <thead><tr><th scope="col">Task</th><th scope="col">{beforeLabel} ({unit})</th><th scope="col">{afterLabel} ({unit})</th></tr></thead>
          <tbody>{rows.map((r) => <tr key={r.label}><th scope="row">{r.label}</th><td>{r.before}</td><td>{r.after}</td></tr>)}</tbody>
        </table>
      )}
    >
      <ul className="fcv-legend fcv-legend-row" aria-label="Legend">
        <li><span className="fcv-bar-key fcv-bar-before" aria-hidden="true" /> {beforeLabel}</li>
        <li><span className="fcv-bar-key fcv-bar-after" aria-hidden="true" /> {afterLabel}</li>
      </ul>
      <ul className="fcv-ba-list">
        {rows.map((r, i) => (
          <li key={r.label} className="fcv-ba-row">
            <span className="fcv-ba-label">{r.label}</span>
            <span className="fcv-ba-line">
              <span className="fcv-ba-tag">{beforeLabel}</span>
              <span className="fcv-ba-track"><span className="fcv-bar fcv-bar-before" style={{ inlineSize: `${widths[i].before}%` }} /></span>
              <span className="fcv-ba-val">{r.before} {unit}</span>
            </span>
            <span className="fcv-ba-line">
              <span className="fcv-ba-tag">{afterLabel}</span>
              <span className="fcv-ba-track"><span className="fcv-bar fcv-bar-after" style={{ inlineSize: `${widths[i].after}%` }} /></span>
              <span className="fcv-ba-val">{r.after} {unit}</span>
            </span>
          </li>
        ))}
      </ul>
    </Figure>
  );
}
