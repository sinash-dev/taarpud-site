import { motion } from 'framer-motion';
import { RISKS, level } from '../../data/risks';
import type { RiskKey } from '../../data/types';

type Scores = Record<RiskKey, number>;

/** The eight harms, highest first. */
export const sortedRisks = (scores: Scores) => [...RISKS].sort((a, b) => scores[b.key] - scores[a.key]);

const pct = (v: number) => Math.min(100, Math.max(0, v));

/**
 * E-03: one figure for the eight harms. Each row has a bar for the score now and a tick where the score was as
 * designed. The words (level, "now" number, "as designed" number) are in the row, so nothing is only drawn.
 */
export function RiskRows({ scores, base, relevant }: { scores: Scores; base: Scores; relevant: Set<RiskKey> }) {
  return (
    <ul className="rr-list" aria-label="Risk level per harm: bar is now, tick is as designed">
      {sortedRisks(scores).map((r) => {
        const v = scores[r.key];
        const lv = level(v);
        const rel = relevant.has(r.key);
        return (
          <li key={r.key} className={`rr-row${rel ? '' : ' rr-faded'}`}>
            <span className="rr-name" title={r.desc}>{r.label}</span>
            <div className="rr-track">
              <motion.div animate={{ width: `${Math.max(4, v)}%`, backgroundColor: lv.color }} className="rr-fill" />
              <span className="rr-tick" style={{ insetInlineStart: `${pct(base[r.key])}%` }} aria-hidden="true" />
            </div>
            <span className="rr-val">
              <b>{lv.label}</b> <span className="rr-num">{Math.round(v)}</span>
              <span className="rr-was">as designed {Math.round(base[r.key])}</span>
            </span>
          </li>
        );
      })}
    </ul>
  );
}
