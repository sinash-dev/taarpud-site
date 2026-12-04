/**
 * The one place the For companies pages get live demo data. It imports the full graph adapter, so
 * import it only on pages that show graph content; the pure diagrams do not need it.
 */
import { useMemo } from 'react';
import { buildDemo } from '../../../lib/companiesDemo';
import type { Demo } from '../../../lib/companiesDemo';
import { graphBundle } from '../../../lib/graph';
import { todayUtc } from '../../../lib/graphCore';

const cache = new Map<string, Demo>();

/** The demo for `today` (default: today in UTC). A missing, empty or unusable bundle gives the placeholder. */
export function getDemo(today: string = todayUtc()): Demo {
  const hit = cache.get(today);
  if (hit) return hit;
  let demo: Demo;
  try {
    demo = buildDemo(graphBundle(), today);
  } catch {
    demo = buildDemo(null, today);
  }
  cache.set(today, demo);
  return demo;
}

export function useDemo(today?: string): Demo {
  const day = today ?? todayUtc();
  return useMemo(() => getDemo(day), [day]);
}
