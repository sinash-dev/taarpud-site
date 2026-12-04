import { describe, expect, it } from 'vitest';
import { EMPTY, classify, type Answers } from '../../../lib/classify';
import { graphBundle } from '../../../lib/graph';
import { applicableObligations, fromAnswers, groupByInstrument } from '../../../lib/graphApplicability';
import { dateChip, roleChip, stripModel } from '../stripModel';

const TODAY = '2026-12-01';
// the CV screening example of the spec: an EU deployer in employment
const CV: Answers = { ...EMPTY, where: ['eu'], role: 'deployer', area: 'employment', narrow: 'no', personal: 'yes' };
const groups = () => groupByInstrument(applicableObligations(fromAnswers(CV).profile, TODAY, graphBundle()));

describe('V-03 verdict strip', () => {
  it('equals the groupByInstrument output the list is drawn from', () => {
    const g = groups();
    const m = stripModel(g, 'High-risk from 2 December 2027')!;
    expect(m.laws.map((l) => [l.id, l.inEffect, l.upcoming])).toEqual(g.map((x) => [x.instrument.id, x.inEffect, x.upcoming]));
    expect(m.total).toBe(g.reduce((a, x) => a + x.items.length, 0));
    // one pip per entry: solid for in effect, hatched for upcoming
    for (const [i, l] of m.laws.entries()) {
      expect(l.pips).toHaveLength(g[i].items.length);
      expect(l.pips.filter((p) => p === 'solid')).toHaveLength(g[i].inEffect);
      expect(l.pips.filter((p) => p === 'hatch')).toHaveLength(g[i].upcoming);
    }
  });

  it('writes the sentence first, with the verdict and the counts', () => {
    const m = stripModel(groups(), classify(CV).cards[0].verdict)!;
    expect(m.sentence).toBe(`High-risk from 2 December 2027. ${m.total} obligations in ${m.laws.length} laws: ${m.inEffect} in effect, ${m.upcoming} upcoming.`);
    expect(m.inEffect + m.upcoming).toBe(m.total);
  });

  it('handles singulars, an empty verdict and nothing applying', () => {
    const one = groups().slice(0, 1).map((g) => ({ ...g, items: g.items.slice(0, 1), inEffect: 1, upcoming: 0 }));
    expect(stripModel(one, '')!.sentence).toBe('1 obligation in 1 law: 1 in effect, 0 upcoming.');
    expect(stripModel([], 'Minimal risk')).toBeNull();
  });

  it('writes the date chip as words, days away for a future date only', () => {
    expect(dateChip('2 December 2027', TODAY)).toBe('From 2 December 2027, in 366 days');
    expect(dateChip('2 December 2026', TODAY)).toBe('From 2 December 2026, tomorrow');
    expect(dateChip('2 February 2025', TODAY)).toBe('In effect since 2 February 2025');
    expect(dateChip(undefined, TODAY)).toBeNull();
  });

  it('names the role', () => {
    expect(roleChip('deployer')).toBe('Role: Deployer');
    expect(roleChip('both')).toBe('Role: Provider and deployer');
  });
});
