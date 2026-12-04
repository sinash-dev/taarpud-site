/**
 * The four EU levels as a stack of equal slabs, tilted with CSS 3D (static: no animation, no WebGL). It is a picture
 * over the ladder: each slab carries the level's name and its dates and links to its row (`#level-<key>`). Every slab
 * has the same size; nothing here encodes a share or a count. Flat below 860 px, in print and in forced colours.
 */
import type { CSSProperties } from 'react';
import { EU_TIERS, tierStatus, type EuTier } from '../data/euTiers';
import { fmtDate } from '../data/site';
import { Status } from './ui/Status';
import './riskSlabs.css';

/** The dates of a level, as status words next to its name: always visible, never only in a closed row. */
export function TierDates({ tier, today }: { tier: EuTier; today: string }) {
  const s = tierStatus(tier, today);
  return (
    <>
      {s.now && <Status tone="now" label="In effect" />}
      {s.next && <Status tone="next" label={`${s.now ? 'Next: ' : 'Upcoming: '}${fmtDate(s.next)}`} />}
    </>
  );
}

export function RiskSlabs({ today, tiers = EU_TIERS }: { today: string; tiers?: readonly EuTier[] }) {
  return (
    <nav className="rs" aria-label="The four levels, linked to their rows">
      <div className="rs-stage">
        <ol className="rs-stack">
          {tiers.map((t, i) => (
            <li key={t.key} className="rs-li" style={{ '--i': i, '--rs-c': t.color } as CSSProperties}>
              <a className="rs-slab" href={`#level-${t.key}`}>
                <span className="rs-name">{t.label}</span>
                <span className="rs-dates"><TierDates tier={t} today={today} /></span>
              </a>
            </li>
          ))}
        </ol>
      </div>
    </nav>
  );
}
