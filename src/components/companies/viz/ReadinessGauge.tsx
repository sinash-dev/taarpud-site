import type { Readiness } from '../../../lib/companiesDemo';
import { Figure } from './shared';
import { plural } from './labels';
import { Icon } from '../icons';

export interface ReadinessGaugeProps {
  readiness: Readiness;
  /** Rows of the control list shown under the gauge. Default 6; the table has all. */
  listMax?: number;
  isPlaceholder?: boolean;
  reviewStatus?: string;
  caption?: string;
}

const STATE_TEXT = { covered: 'Covered', partial: 'Partial', missing: 'Missing' } as const;
const STATE_HELP = {
  covered: 'at least one approved evidence item',
  partial: 'draft or expired evidence only, so it counts as not covered',
  missing: 'no evidence yet',
} as const;
const STATE_ICON = { covered: 'check', partial: 'partial', missing: 'circle' } as const;

/** A point on a circle, angle in degrees measured from the left end of the half circle (0 to 180). */
export function polar(cx: number, cy: number, r: number, deg: number): { x: number; y: number } {
  const a = Math.PI - (deg * Math.PI) / 180;
  return { x: +(cx + r * Math.cos(a)).toFixed(2), y: +(cy - r * Math.sin(a)).toFixed(2) };
}

/** SVG path for an arc on the upper half circle from `from` to `to` degrees. */
export function arcPath(cx: number, cy: number, r: number, from: number, to: number): string {
  const s = polar(cx, cy, r, from);
  const e = polar(cx, cy, r, to);
  return `M${s.x},${s.y} A${r},${r} 0 ${to - from > 180 ? 1 : 0} 1 ${e.x},${e.y}`;
}

/** Segment angles for covered, partly covered and missing, with a small gap between them. */
export function segments(r: Pick<Readiness, 'covered' | 'partial' | 'missing' | 'total'>, gap = 3): { key: 'covered' | 'partial' | 'missing'; from: number; to: number }[] {
  if (r.total === 0) return [];
  const parts = (['covered', 'partial', 'missing'] as const).map((key) => ({ key, n: r[key] })).filter((p) => p.n > 0);
  const usable = 180 - gap * (parts.length - 1);
  let at = 0;
  return parts.map((p) => {
    const span = (p.n / r.total) * usable;
    const seg = { key: p.key, from: +at.toFixed(2), to: +(at + span).toFixed(2) };
    at += span + gap;
    return seg;
  });
}

export function ReadinessGauge({ readiness: r, listMax = 6, isPlaceholder, reviewStatus, caption }: ReadinessGaugeProps) {
  const cx = 120;
  const cy = 112;
  const R = 92;
  const segs = segments(r);
  const shown = r.items.slice(0, listMax);
  const text = caption ?? `Readiness for the fictional company, as controls with approved evidence out of all controls in its set (${r.covered} of ${plural(r.total, 'control')} covered). The numbers are illustrative.`;
  return (
    <Figure
      title="Readiness"
      caption={text}
      className="fcv-gauge"
      illustrative
      reviewStatus={reviewStatus}
      placeholder={isPlaceholder}
      table={(
        <table className="fcv-table">
          <thead><tr><th scope="col">Control</th><th scope="col">Evidence status</th></tr></thead>
          <tbody>{r.items.map((i) => <tr key={i.controlId}><th scope="row">{i.name}</th><td>{STATE_TEXT[i.state]}</td></tr>)}</tbody>
        </table>
      )}
    >
      <div className="fcv-gauge-row">
        <svg className="fcv-gauge-svg" viewBox="0 0 240 136" aria-hidden="true" focusable="false">
          <path d={arcPath(cx, cy, R, 0, 180)} className="fcv-g-track" />
          {segs.map((s) => <path key={s.key} d={arcPath(cx, cy, R, s.from, s.to)} className={`fcv-g-seg fcv-g-${s.key}`} />)}
          <text x={cx} y={cy - 22} textAnchor="middle" className="fcv-g-score">{r.score}%</text>
          <text x={cx} y={cy - 4} textAnchor="middle" className="fcv-svgt">{r.covered} of {r.total}</text>
        </svg>
        <div>
        <p className="fcv-sub">{r.score}%: {r.covered} of {plural(r.total, 'control')} covered</p>
        <ul className="fcv-counts">
          {(['covered', 'partial', 'missing'] as const).map((k) => (
            <li key={k} className={`fcv-count fcv-g-${k}-key`}>
              <span className={`fcv-count-n`}>{r[k]}</span>
              <span><b>{STATE_TEXT[k]}</b><span className="fcv-muted">: {STATE_HELP[k]}</span></span>
            </li>
          ))}
        </ul>
        </div>
      </div>
      <ul className="fcv-items" aria-label="Controls">
        {shown.map((i) => (
          <li key={i.controlId} className={`fcv-item fcv-item-${i.state}`}><span className="fcv-item-ic" aria-hidden="true"><Icon name={STATE_ICON[i.state]} size={16} /></span><span>{i.name}</span><span className="fcv-item-st">{STATE_TEXT[i.state]}</span></li>
        ))}
      </ul>
      {r.items.length > shown.length && <p className="fcv-more">and {r.items.length - shown.length} more in the table</p>}
    </Figure>
  );
}
