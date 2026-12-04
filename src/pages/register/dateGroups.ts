/** Pure logic of the "Coming up" list (V-05). No DOM, so the node test environment runs it. */
import { longDate, type Deadline } from '../../lib/register';
import { ladderAway } from '../../components/ui/ladderLogic';

export interface DateGroup {
  /** ISO date */
  iso: string;
  /** "2 December 2027" */
  long: string;
  /** "tomorrow", "in 366 days" */
  away: string;
  entries: { system: string; label: string }[];
}

/** Every upcoming date once, nearest first, with the systems that share it listed under it. Nothing is cut off. */
export function groupDeadlines(items: Deadline[], todayIso: string): DateGroup[] {
  const by = new Map<string, DateGroup>();
  for (const d of [...items].sort((a, b) => a.date.getTime() - b.date.getTime())) {
    const iso = d.date.toISOString().slice(0, 10);
    let g = by.get(iso);
    if (!g) by.set(iso, (g = { iso, long: longDate(iso), away: ladderAway({ from: iso }, todayIso), entries: [] }));
    g.entries.push({ system: d.system || 'Unnamed system', label: d.label });
  }
  return [...by.values()];
}
