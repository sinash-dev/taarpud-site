import type { CSSProperties } from 'react';
import { EU_TIERS, type TierKey } from '../../data/euTiers';
import './verdictStrip.css';

/**
 * The four EU AI Act levels as a small ladder beside the verdict: equal rows, most restricted first, every row named with
 * the level's own name, the level of this system marked. No row is wider or taller than another (no width tells a share).
 * It is a list, so a screen reader reads every level and hears which one is current; nothing here is only a picture.
 */
export function VerdictLadder({ tier }: { tier: TierKey | null }) {
  if (!tier) return null;
  return (
    <ol className="vl" aria-label="EU AI Act risk levels">
      {EU_TIERS.map((t) => {
        const on = t.key === tier;
        return (
          <li key={t.key} className={on ? 'vl-r vl-r--on' : 'vl-r'} style={{ '--vl-c': t.color } as CSSProperties} aria-current={on ? 'true' : undefined}>
            <span className="vl-sw" aria-hidden="true" />
            <span className="vl-t">{t.label}</span>
            {on && <span className="sr-only">: this system</span>}
          </li>
        );
      })}
    </ol>
  );
}
