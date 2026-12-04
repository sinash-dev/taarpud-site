/** Pure logic of the verdict strip on /classify/ (V-03). No DOM, so the node test environment runs it. */
import type { InstrumentGroup } from '../../lib/graphApplicability';
import type { Answers } from '../../lib/classify';
import { ROLE } from '../../lib/classifyOptions';
import { longDate, parseLongDate } from '../../lib/register';
import { daysBetween, ladderAway } from '../../components/ui/ladderLogic';
import type { PipKind } from '../register/Pip';

export interface StripLaw { id: string; name: string; review: string; inEffect: number; upcoming: number; pips: PipKind[] }
export interface StripModel { total: number; inEffect: number; upcoming: number; laws: StripLaw[]; sentence: string }

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/**
 * The strip from the groups the list below it is drawn from (`groupByInstrument`): the same counts, one pip per entry,
 * solid when in effect and hatched when upcoming. Null when nothing applies (the list says so itself).
 * Sentence: "High-risk from 2 December 2027. 17 obligations in 2 laws: 4 in effect, 13 upcoming."
 */
export function stripModel(groups: InstrumentGroup[], verdict: string): StripModel | null {
  const laws = groups.map((g): StripLaw => ({
    id: g.instrument.id,
    name: g.instrument.shortName,
    review: g.instrument.review.status,
    inEffect: g.inEffect,
    upcoming: g.upcoming,
    pips: [...Array<PipKind>(g.inEffect).fill('solid'), ...Array<PipKind>(g.upcoming).fill('hatch')],
  }));
  const inEffect = laws.reduce((a, l) => a + l.inEffect, 0);
  const upcoming = laws.reduce((a, l) => a + l.upcoming, 0);
  const total = inEffect + upcoming;
  if (total === 0) return null;
  const counts = `${plural(total, 'obligation', 'obligations')} in ${plural(laws.length, 'law', 'laws')}: ${inEffect} in effect, ${upcoming} upcoming.`;
  return { total, inEffect, upcoming, laws, sentence: verdict ? `${verdict}. ${counts}` : counts };
}

/** "From 2 December 2027, in 366 days" or "In effect since 2 February 2025"; null when the result has no date. */
export function dateChip(euFrom: string | undefined, today: string): string | null {
  const d = euFrom ? parseLongDate(euFrom) : null;
  if (!euFrom || !d) return null;
  const iso = d.toISOString().slice(0, 10);
  return daysBetween(today, iso) <= 0 ? `In effect since ${longDate(iso)}` : `From ${longDate(iso)}, ${ladderAway({ from: iso }, today)}`;
}

/** "Role: Deployer"; null when the answer is not one of the four roles. */
export function roleChip(role: Answers['role']): string | null {
  const o = ROLE.find((r) => r.v === role);
  return o?.d ? `Role: ${o.d}` : null;
}
