import { describe, expect, it } from 'vitest';
import { EMPTY, type Answers } from '../../../lib/classify';
import { actionsOf, deadlines, hash, newSystem, progressOf, registerMarkdown, sortForReport, summary, type RegSystem } from '../../../lib/register';
import { groupDeadlines } from '../dateGroups';
import { actionPips, actionsText } from '../pips';
import { SHEET_ROWS, sheetModel } from '../sheet';

const NOW = new Date(Date.UTC(2026, 11, 1, 12));
const sys = (name: string, a: Partial<Answers>, extra: Partial<RegSystem> = {}): RegSystem => ({
  ...newSystem(NOW), id: hash(name), name, answers: { ...EMPTY, where: ['eu'], ...a }, assessed: true, ...extra,
});
const cv = (n: string) => sys(n, { area: 'employment', narrow: 'no' });

describe('V-05 coming up', () => {
  it('lists three systems that share a date once, with every system under it and the days away as words', () => {
    const list = [cv('A'), cv('B'), cv('C'), sys('Chat', { interact: ['chat'] })];
    const g = groupDeadlines(deadlines(list, NOW), '2026-12-01');
    const high = g.find((x) => x.iso === '2027-12-02')!;
    expect(high.entries.map((e) => e.system)).toEqual(['A', 'B', 'C']);
    expect(high.long).toBe('2 December 2027');
    expect(high.away).toBe('in 366 days');
    // dates come nearest first and each only once
    expect(g.map((x) => x.iso)).toEqual([...new Set(g.map((x) => x.iso))].sort());
  });

  it('says tomorrow for 2 December and names an unnamed system', () => {
    const g = groupDeadlines([{ system: '', date: new Date(Date.UTC(2026, 11, 2, 12)), label: 'x' }], '2026-12-01');
    expect(g[0].away).toBe('tomorrow');
    expect(g[0].entries[0].system).toBe('Unnamed system');
  });

  it('draws one pip per action and writes the count: pips match progressOf', () => {
    const s = cv('A');
    const acts = actionsOf(s);
    s.done = { [acts[0].id]: true };
    const p = progressOf(s);
    const kinds = actionPips(p);
    expect(kinds).toHaveLength(p.total);
    expect(kinds.filter((k) => k === 'solid')).toHaveLength(p.done);
    expect(actionsText(p)).toBe(`1 of ${p.total}`);
    expect(actionsText({ done: 0, total: 4 })).toBe('0 of 4');
  });
});

describe('V-06 print sheet', () => {
  const list = [cv('High one'), sys('Chat', { interact: ['chat'] }), sys('New tool', {}, { assessed: false }), sys('Old', { area: 'employment', narrow: 'no' }, { status: 'retired' })];

  it('puts systems not yet assessed first, in the order of the report', () => {
    const m = sheetModel(list, NOW);
    expect(m.rows.map((r) => r.id)).toEqual(sortForReport(list).map((s) => s.id));
    expect(m.rows[0].name).toBe('New tool');
    expect(m.rows[0].assessed).toBe(false);
  });

  it('agrees with summary(): next dates, unassessed and category counts', () => {
    const m = sheetModel(list, NOW);
    const sm = summary(list, NOW);
    expect(m.next).toEqual(sm.next);
    expect(m.unassessed).toBe(sm.unassessed);
    expect(m.counts.filter((c) => c.cat !== 'unassessed').map((c) => [c.cat, c.n])).toEqual(sm.byCategory.map((c) => [c.cat, c.n]));
    expect(m.counts.reduce((a, c) => a + c.n, 0)).toBe(list.length);
    expect(m.counts[0].cat).toBe('unassessed');
  });

  it('lists at most ten systems and counts the rest', () => {
    const many = Array.from({ length: 13 }, (_, i) => cv(`S${i}`));
    const m = sheetModel(many, NOW);
    expect(m.rows).toHaveLength(SHEET_ROWS);
    expect(m.more).toBe(3);
    expect(m.systems).toBe(13);
  });

  it('leaves the Markdown report unchanged by it: no sheet text in it', () => {
    const md = registerMarkdown(list, 'Org', NOW);
    expect(md).toContain('Indicative self-assessment for internal use; not legal advice.');
    expect(md.startsWith('# AI register: Org\n')).toBe(true);
  });
});
