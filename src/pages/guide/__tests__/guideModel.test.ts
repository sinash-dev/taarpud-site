import { describe, expect, it } from 'vitest';
import { FRAMEWORKS, type Framework } from '../../../data/frameworks';
import { FW_GUIDE } from '../../../data/fwGuide';
import { awayWords, daysAway, extraSlot, guideSlots, nextDates, splitRef } from '../guideModel';

const eu = FRAMEWORKS.find((f) => f.id === 'eu')!;

describe('splitRef', () => {
  it('moves a closing provision reference into the reference column', () => {
    expect(splitRef('Risk management system (Art. 9)')).toEqual({ title: 'Risk management system', ref: 'Art. 9' });
    expect(splitRef('Technical documentation and logs (Arts. 11–12)')).toEqual({ title: 'Technical documentation and logs', ref: 'Arts. 11–12' });
    expect(splitRef('AI system (Art. 3(1))')).toEqual({ title: 'AI system', ref: 'Art. 3(1)' });
    expect(splitRef('Provider and deployer (Art. 3(3)–(4))').ref).toBe('Art. 3(3)–(4)');
  });
  it('leaves other brackets and plain titles alone', () => {
    expect(splitRef('Civil rights in employment (Title VII, ADA, ADEA)')).toEqual({ title: 'Civil rights in employment (Title VII, ADA, ADEA)' });
    expect(splitRef('Provider')).toEqual({ title: 'Provider' });
  });
  it('never loses text: title and reference together hold every word', () => {
    for (const f of FRAMEWORKS) for (const k of f.keyReqs) {
      const { title, ref } = splitRef(k.t);
      expect(ref ? `${title} (${ref})` : title).toBe(k.t);
    }
  });
});

describe('extra sections', () => {
  it('sends the roles to slot 1, the Omnibus to slot 4, the rest to "More detail"', () => {
    expect(extraSlot('Who does what: roles')).toBe('overview');
    expect(extraSlot('What the 2026 Omnibus changed, and what it did not')).toBe('timeline');
    expect(extraSlot('General-purpose AI: the Code of Practice')).toBe('more');
  });
  it('every extra of every guide has a slot that the guide fills', () => {
    for (const f of FRAMEWORKS) {
      const slots = guideSlots(f, FW_GUIDE[f.id]).map((s) => s.id);
      for (const x of f.extras ?? []) expect(slots, `${f.id}: ${x.title}`).toContain(extraSlot(x.title));
    }
  });
});

describe('the seven slots', () => {
  it('fills all seven for the EU guide', () => {
    expect(guideSlots(eu, FW_GUIDE.eu).map((s) => s.id)).toEqual(['overview', 'categories', 'requirements', 'timeline', 'enforcement', 'examples', 'more']);
  });
  it('drops a slot that has no content, never pads it', () => {
    const bare = { ...eu, cats: [], keyReqs: [], roadmap: undefined, timeline: [], penalties: '', extras: [], sources: [] } as unknown as Framework;
    const g = { ...FW_GUIDE.eu, enforcement: [], myths: [], definitions: [] };
    expect(guideSlots(bare, g, false).map((s) => s.id)).toEqual(['overview']);
  });
  it('keeps at most seven slots for every guide', () => {
    for (const f of FRAMEWORKS) expect(guideSlots(f, FW_GUIDE[f.id]).length, f.id).toBeLessThanOrEqual(7);
  });
});

describe('next dates', () => {
  it('takes the next three dates of a mapped guide from the graph, nearest first', () => {
    const d = nextDates(eu, '2026-12-01', new Date('2026-12-01T10:00:00Z'));
    expect(d.source).toBe('graph');
    expect(d.rows.length).toBeGreaterThan(0);
    expect(d.rows.length).toBeLessThanOrEqual(3);
    for (const r of d.rows) expect(r.date > '2026-12-01').toBe(true);
    expect([...d.rows].sort((a, b) => (a.date < b.date ? -1 : 1))).toEqual(d.rows);
  });
  it('takes the dates of a guide outside the graph from its own timeline', () => {
    const owasp = FRAMEWORKS.find((f) => f.id === 'owasp')!;
    const d = nextDates(owasp, '2026-12-01', new Date('2026-12-01T10:00:00Z'));
    expect(d.source).toBe('guide');
    expect(d.rows.length).toBeLessThanOrEqual(3);
  });
  it('words the distance', () => {
    expect(daysAway('2026-12-02', '2026-12-01')).toBe(1);
    expect(awayWords(1)).toBe('tomorrow');
    expect(awayWords(366)).toBe('in 366 days');
    expect(awayWords(0)).toBe('today');
  });
});

describe('phaseSteps (V-09)', () => {
  it('adds the counts up date by date and marks what is in effect', async () => {
    const { phaseSteps } = await import('../guideModel');
    const { deadlineGroupsLite } = await import('../../../lib/graphLite');
    const steps = phaseSteps(deadlineGroupsLite('eu-ai-act'), '2026-12-01');
    expect(steps.map((s) => s.total)).toEqual([9, 19, 23, 25, 71, 110]);
    expect(steps.map((s) => s.inEffect)).toEqual([true, true, true, false, false, false]);
    expect(steps.reduce((n, s) => n + s.added, 0)).toBe(110);
    expect(phaseSteps([], '2026-12-01')).toEqual([]);
  });
});
