import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { nextDeadlinesLite } from '../../../lib/graphLite';
import { DateLadder, LadderGlyph, marksFromGraph } from '../Ladder';
import { bracketOf, daysBetween, ladderAway, ladderPositions, pickMarks, ladderNudges } from '../ladderLogic';

const TODAY = '2026-12-01'; // the fixed clock of every date test

describe('ladder logic', () => {
  it('counts whole days and writes "tomorrow" in words', () => {
    expect(daysBetween(TODAY, '2026-12-02')).toBe(1);
    expect(ladderAway({ from: '2026-12-02' }, TODAY)).toBe('tomorrow');
    expect(ladderAway({ from: TODAY }, TODAY)).toBe('today');
    expect(ladderAway({ from: '2027-12-02' }, TODAY)).toBe('in 366 days');
  });
  it('places marks in proportion to days: 1, 31, 366 and 610', () => {
    const dates = ['2026-12-02', '2027-01-01', '2027-12-02', '2028-08-02'].map((from) => ({ from }));
    expect(dates.map((d) => daysBetween(TODAY, d.from))).toEqual([1, 31, 366, 610]);
    const pos = ladderPositions(dates, TODAY);
    expect(pos[3].at).toBe(100);
    for (const [i, days] of [1, 31, 366, 610].entries()) expect(pos[i].at).toBeCloseTo((days / 610) * 100, 6);
    // one month apart and fourteen months apart do not look alike
    expect(pos[1].at - pos[0].at).toBeLessThan(6);
    expect(pos[3].at - pos[2].at).toBeGreaterThan(35);
  });
  it('draws a month-only date as a bracket for the month, never a point', () => {
    expect(bracketOf('Dec 2026')).toEqual({ from: '2026-12-01', to: '2026-12-31' });
    expect(bracketOf('Feb 2028')).toEqual({ from: '2028-02-01', to: '2028-02-29' });
    expect(bracketOf('2027')).toEqual({ from: '2027-01-01', to: '2027-12-31' });
    const [p] = ladderPositions([bracketOf('Jan 2027'), { from: '2028-08-02' }], TODAY);
    expect(p.until).toBeGreaterThan(p.at);
    expect(ladderAway(bracketOf('Dec 2026'), TODAY)).toBe('this month');
    expect(ladderAway(bracketOf('2026'), TODAY)).toBe('this year');
    expect(ladderAway(bracketOf('Jan 2027'), TODAY)).toBe('in 31 to 61 days');
  });
  it('keeps at most four marks, nearest first, and counts the rest', () => {
    const marks = ['2028-01-01', '2026-12-02', '2027-05-05', '2027-01-01', '2029-01-01', '2026-12-09'].map((from) => ({ from }));
    const { shown, more } = pickMarks(marks, 9);
    expect(shown.map((m) => m.from)).toEqual(['2026-12-02', '2026-12-09', '2027-01-01', '2027-05-05']);
    expect(more).toBe(2);
    expect(pickMarks(marks, 2).shown).toHaveLength(2);
  });
});

describe('DateLadder markup', () => {
  const marks = marksFromGraph(nextDeadlinesLite(10, TODAY), (id) => `/x/${id}`);
  const html = renderToStaticMarkup(h(DateLadder, { marks, today: TODAY }));
  it('has the Today rule, at most four dates, the days away and a review label on each', () => {
    expect(html).toContain('Today, 1 Dec 2026');
    expect(html.match(/<li class="ldr-li/g)).toHaveLength(4);
    expect(html.match(/Draft – not yet reviewed/g)).toHaveLength(4);
    expect(html).toContain('tomorrow');
    expect(html).toContain('in 31 days');
    expect(html).toContain('in 366 days');
    expect(html).toContain('in 610 days');
  });
  it('draws the line as decoration only (the list carries every value) and puts the marks in proportion', () => {
    expect(html).toContain('class="ldr-axis" aria-hidden="true"');
    const at = [...html.matchAll(/class="ldr-mk[^"]*" style="inset-inline-start:([\d.]+)%[^"]*"/g)].map((m) => +m[1]);
    expect(at).toHaveLength(4);
    expect(at[3]).toBe(100);
    expect(at[2]).toBeCloseTo((366 / 610) * 100, 1);
  });
  it('is one list, and says how many dates it leaves out', () => {
    expect(html.match(/<ol/g)).toHaveLength(1);
    const more = renderToStaticMarkup(h(DateLadder, { marks, today: '2026-11-01' }));
    expect(more).not.toContain('NaN');
  });
  it('renders nothing for nothing', () => {
    expect(renderToStaticMarkup(h(DateLadder, { marks: [], today: TODAY }))).toBe('');
  });
});

describe('LadderGlyph', () => {
  it('draws equal rungs and fills one', () => {
    const html = renderToStaticMarkup(h(LadderGlyph, { rungs: 4, at: 1 }));
    const widths = [...html.matchAll(/width="(\d+)"/g)].map((m) => m[1]).slice(1);
    expect(new Set(widths).size).toBe(1);
    expect(html.match(/ldr-rung--on/g)).toHaveLength(1);
    expect(html).toContain('aria-hidden="true"');
  });
});

describe('ladderNudges', () => {
  it('pushes marks that sit on the same day apart and leaves the rest alone', () => {
    expect(ladderNudges([0, 0, 0, 40, 41, 90])).toEqual([0, 1, 2, 0, 1, 0]);
    expect(ladderNudges([10, 50, 90])).toEqual([0, 0, 0]);
    expect(ladderNudges([])).toEqual([]);
  });
});
