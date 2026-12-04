import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { EMPTY, type Answers } from '../../../lib/classify';
import { deadlines, hash, newSystem, type RegSystem } from '../../../lib/register';
import { ComingUp, deadlineMarks } from '../ComingUp';
import { groupDeadlines } from '../dateGroups';

const NOW = new Date(Date.UTC(2026, 11, 1, 12));
const sys = (name: string, a: Partial<Answers>): RegSystem => ({ ...newSystem(NOW), id: hash(name), name, answers: { ...EMPTY, where: ['eu'], ...a }, assessed: true });
const cv = (n: string) => sys(n, { area: 'employment', narrow: 'no' });
const text = (s: string) => s.replace(/<!-- -->/g, '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();

describe('Coming up as a date rail', () => {
  const items = deadlines([cv('A'), cv('B'), cv('C'), sys('Chat', { interact: ['chat'] })], NOW);
  const html = renderToStaticMarkup(h(ComingUp, { items, today: NOW }));

  it('makes one mark per date, not per system', () => {
    const groups = groupDeadlines(items, '2026-12-01');
    const marks = deadlineMarks(groups);
    expect(marks).toHaveLength(groups.length);
    expect(marks.map((m) => m.from)).toEqual(groups.map((g) => g.iso));
    // the date is written as the old list wrote it, not the short form
    expect(marks.find((m) => m.from === '2027-12-02')?.dateText).toBe('2 December 2027');
  });

  it('writes every date, the days away and every system with its sentence as text, and keeps the Today line', () => {
    const t = text(html);
    expect(t).toContain('Today, 1 December 2026');
    expect(t).toContain('2 December 2027');
    expect(t).toContain('in 366 days');
    for (const n of ['A', 'B', 'C']) expect(t).toContain(`${n} EU AI Act: high-risk rules apply from 2 December 2027`);
    expect(html).toContain('aria-label="Upcoming dates"');
  });

  it('draws the axis as a picture and a Today rule', () => {
    expect(html).toContain('class="rail-axis"');
    expect(html).toContain('aria-hidden="true"');
    expect(html).toContain('rail-today');
  });

  it('says so when no date is ahead, and draws nothing', () => {
    const empty = renderToStaticMarkup(h(ComingUp, { items: [], today: NOW }));
    expect(empty).toContain('No upcoming dates for these systems.');
    expect(empty).not.toContain('rail-axis');
  });
});
