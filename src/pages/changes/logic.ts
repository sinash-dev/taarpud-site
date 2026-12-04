/** Pure helpers for the "What changed" page: which group a change belongs to. No imports of data files. */
import type { GraphChange } from '../../lib/graphCore';

export type ChangeGroupId = 'upcoming' | 'in-force' | 'earlier';
export const GROUP_LABEL: Record<ChangeGroupId, string> = { upcoming: 'Upcoming', 'in-force': 'In force', earlier: 'Earlier' };
export const GROUP_ORDER: ChangeGroupId[] = ['upcoming', 'in-force', 'earlier'];

type Dated = Pick<GraphChange, 'kind' | 'date' | 'effectiveDate'>;

/**
 * Upcoming: the effective date is after today. In force: a law that entered into force (its date has passed).
 * Earlier: every other past event (adopted, amended, delayed, replaced, enforcement, standard cited).
 */
export function groupOf(c: Dated, today: string): ChangeGroupId {
  if ((c.effectiveDate ?? c.date) > today) return 'upcoming';
  return c.kind === 'entered_into_force' ? 'in-force' : 'earlier';
}

/** Keeps the order of `items` inside each group and drops empty groups. */
export function groupChanges<T extends Dated>(items: readonly T[], today: string): { id: ChangeGroupId; label: string; items: T[] }[] {
  return GROUP_ORDER
    .map((id) => ({ id, label: GROUP_LABEL[id], items: items.filter((c) => groupOf(c, today) === id) }))
    .filter((g) => g.items.length > 0);
}
