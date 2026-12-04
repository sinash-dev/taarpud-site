import { memo, useMemo } from 'react';
import { RISKS, computeScores } from '../../data/risks';
import type { LabDef, RiskKey } from '../../data/types';
import { LazyFigure } from './LazyFigure';
import { FP_BADGE_AT, FP_CENTRE, FP_SIZE, polygonPoints, ringPoints, spokePoint } from './modelPics';
import './modelPics.css';

/** The levels where "Low", "Medium" and "High" change (28 and 50), and the end of the scale: guide rings with no labels. */
const RINGS = [28, 50, 100];

/**
 * The shape of the eight harms: one spoke each, all on the same 0 to 100 scale, in a fixed order. The solid outline is the
 * level now, the dashed outline is the system as designed. It shows a shape only: no area, no total, no average, no grade.
 * The bars beside it (RiskRows) are the text view of the same figures, and the key names each numbered spoke.
 */
function Fingerprint({ lab, s, m }: { lab: LabDef; s: Set<string>; m: Set<string> }) {
  const { now, designed, relevant } = useMemo(() => ({
    now: computeScores(lab, s, m).risk,
    designed: computeScores(lab, new Set(), new Set()).risk,
    relevant: new Set<RiskKey>([...(Object.keys(lab.baseRisk) as RiskKey[]), ...lab.stressors.flatMap((x) => Object.keys(x.risk) as RiskKey[])]),
  }), [lab, s, m]);
  return (
    <LazyFigure minBlock={560}>
    <figure className="fp" aria-label="Shape of the eight harms">
      <svg className="fp-svg" viewBox={`0 0 ${FP_SIZE} ${FP_SIZE}`} aria-hidden="true" focusable="false">
        {RINGS.map((r) => <polygon key={r} className={`fp-ring${r === 100 ? ' fp-ring-end' : ''}`} points={ringPoints(r)} />)}
        {RISKS.map((r, i) => {
          const end = spokePoint(i, RISKS.length, 100);
          return <line key={r.key} className="fp-spoke" x1={FP_CENTRE} y1={FP_CENTRE} x2={end.x} y2={end.y} style={{ stroke: r.color }} />;
        })}
        <polygon className="fp-designed" points={polygonPoints(designed)} />
        <polygon className="fp-now" points={polygonPoints(now)} />
        {RISKS.map((r, i) => {
          const p = spokePoint(i, RISKS.length, FP_BADGE_AT);
          return (
            <g key={r.key} className={relevant.has(r.key) ? 'fp-badge' : 'fp-badge fp-badge-faded'}>
              <circle cx={p.x} cy={p.y} r="12" style={{ stroke: r.color }} />
              <text x={p.x} y={p.y} dy="0.35em" textAnchor="middle">{i + 1}</text>
            </g>
          );
        })}
      </svg>
      <ul className="fp-key" aria-label="Spokes of the shape">
        {RISKS.map((r, i) => (
          <li key={r.key} className={relevant.has(r.key) ? undefined : 'fp-faded'}>
            <span className="fp-num" style={{ borderColor: r.color }} aria-hidden="true">{i + 1}</span>
            <span>{r.label}</span>
          </li>
        ))}
      </ul>
      <figcaption className="fp-cap">
        <span className="fp-legend">
          <span className="fp-lg"><svg width="28" height="8" aria-hidden="true"><line x1="1" y1="4" x2="27" y2="4" className="fp-now-l" /></svg>Now</span>
          <span className="fp-lg"><svg width="28" height="8" aria-hidden="true"><line x1="1" y1="4" x2="27" y2="4" className="fp-designed-l" /></svg>As designed</span>
        </span>
        <span className="fp-note">Indicative, for teaching.</span>
      </figcaption>
    </figure>
    </LazyFigure>
  );
}

export const RiskFingerprint = memo(Fingerprint);
