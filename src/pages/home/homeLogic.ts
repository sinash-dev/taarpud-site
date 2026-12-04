/** Pure helpers for the home page. */

/** The example groups left after the family filter. `all` (or an unknown key) shows every group. */
export function filterGroups<T extends { key: string }>(groups: readonly T[], key: string): T[] {
  if (key === 'all') return [...groups];
  const hit = groups.filter((g) => g.key === key);
  return hit.length ? hit : [...groups];
}

/** How many examples the groups hold, for the status line. */
export function countLabs(groups: readonly { labs: readonly unknown[] }[]): number {
  return groups.reduce((n, g) => n + g.labs.length, 0);
}

/** The three steps as path nodes: the same words and links as the step cards, nothing retyped. */
export function howNodes(steps: readonly { t: string; d: string; to: string }[]): { id: string; label: string; to: string; meta: string }[] {
  return steps.map((s) => ({ id: s.to, label: s.t, to: s.to, meta: s.d }));
}
