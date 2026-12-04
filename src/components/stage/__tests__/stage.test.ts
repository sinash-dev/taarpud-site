import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { RISKS, TIERS } from '../../../data/risks';
import { DateRail, FamilyKey, HarmKey, Path, ReviewLadder, Stage, type RailMark } from '..';
import { REVIEW_LEVELS, assignRows, levelOfStatus, markedLevel, motionAllowed, pathProgress, pathStates, railPositions, railSpan, yearTicks } from '../logic';

const html = (el: Parameters<typeof renderToStaticMarkup>[0]) => renderToStaticMarkup(el);
const text = (s: string) => s.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();

describe('pathStates', () => {
  it('marks done steps, the first open step as next, and the rest as to do', () => {
    expect(pathStates(['a', 'b', 'c', 'd'], ['a', 'b'])).toEqual(['done', 'done', 'next', 'todo']);
    expect(pathStates(['a', 'b'], new Set<string>())).toEqual(['next', 'todo']);
    expect(pathStates(['a', 'b'], ['a', 'b'])).toEqual(['done', 'done']);
  });
  it('a later step done before an earlier one does not move the next marker past the earlier one', () => {
    expect(pathStates(['a', 'b', 'c'], ['c'])).toEqual(['next', 'todo', 'done']);
  });
  it('counts progress', () => {
    expect(pathProgress(['done', 'next', 'todo'])).toEqual({ done: 1, total: 3 });
  });
});

describe('markedLevel', () => {
  it('marks a reviewed level whatever the switch says', () => {
    expect(markedLevel('human_reviewed', false)).toBe('human_reviewed');
    expect(markedLevel('expert_verified', false)).toBe('expert_verified');
  });
  it('does not bring the Draft label back while the owner switch hides it', () => {
    expect(markedLevel('draft', false)).toBeNull();
    expect(markedLevel('draft', true)).toBe('draft');
    expect(markedLevel(null, true)).toBeNull();
  });
  it('reads graph statuses', () => {
    expect(levelOfStatus('human_reviewed')).toBe('human_reviewed');
    expect(levelOfStatus('machine_draft')).toBe('draft');
  });
});

describe('date rail logic', () => {
  it('places dates linearly between start and end and clamps outside', () => {
    const p = railPositions([{ from: '2026-01-01' }, { from: '2027-01-01' }, { from: '2030-01-01' }, { from: '2020-01-01' }], '2026-01-01', '2028-01-01');
    expect(p[0].at).toBe(0);
    expect(Math.round(p[1].at)).toBe(50);
    expect(p[2].at).toBe(100);
    expect(p[3].at).toBe(0);
  });
  it('gives a bracket an end', () => {
    const [p] = railPositions([{ from: '2026-12-01', to: '2026-12-31' }], '2026-01-01', '2027-01-01');
    expect(p.until).toBeGreaterThan(p.at);
  });
  it('widens the span to whole years and includes today', () => {
    expect(railSpan([{ from: '2025-02-02' }, { from: '2027-12-02' }], '2026-12-02')).toEqual({ start: '2025-01-01', end: '2028-01-01' });
  });
  it('ticks every year', () => {
    expect(yearTicks('2025-01-01', '2028-01-01').map((t) => t.year)).toEqual([2025, 2026, 2027, 2028]);
  });
  it('stacks marks that would overlap and keeps input order', () => {
    expect(assignRows([10, 11, 50, 12], 4)).toEqual([0, 1, 0, 2]);
    expect(assignRows([0, 50, 100], 4)).toEqual([0, 0, 0]);
  });
  it('never uses more rows than allowed', () => {
    expect(Math.max(...assignRows([1, 1, 1, 1, 1, 1], 4, 3))).toBe(2);
  });
});

describe('motionAllowed', () => {
  it('needs neither reduced motion nor a pause', () => {
    expect(motionAllowed(false, false)).toBe(true);
    expect(motionAllowed(true, false)).toBe(false);
    expect(motionAllowed(false, true)).toBe(false);
  });
});

describe('Path', () => {
  const nodes = [
    { id: 'a', label: 'List your systems', state: 'done' as const, meta: '5 min' },
    { id: 'b', label: 'Classify one', state: 'next' as const, who: 'together' as const },
    { id: 'c', label: 'Report', state: 'todo' as const },
  ];
  it('writes every step and its state as words', () => {
    const out = html(h(Path, { nodes, label: 'Steps' }));
    const t = text(out);
    for (const w of ['List your systems', 'Classify one', 'Report', 'Done.', 'Next step.', 'To do.', '5 min', 'Together']) expect(t).toContain(w);
    expect(out).toContain('aria-label="Steps"');
    expect(out.match(/<li /g)).toHaveLength(3);
  });
  it('hides the markers from assistive technology and shows "Next step" only beside the next one', () => {
    const out = html(h(Path, { nodes, label: 'Steps' }));
    expect(out.match(/pth-mark" aria-hidden="true"/g)).toHaveLength(3);
    expect(out.match(/class="pth-next"/g)).toHaveLength(1);
  });
  it('horizontal is only a class: the markup is the same', () => {
    const v = html(h(Path, { nodes, label: 'Steps' }));
    const hz = html(h(Path, { nodes, label: 'Steps', orientation: 'horizontal' }));
    expect(hz).toContain('pth--h');
    expect(hz.replace(' pth--h', '')).toBe(v);
  });
});

describe('Path sequence', () => {
  const steps = [{ id: 'a', label: 'Send inputs' }, { id: 'b', label: 'Matching' }, { id: 'c', label: 'Report', who: 'us' as const }];
  it('numbers the steps and never calls one done, next or to do', () => {
    const out = html(h(Path, { nodes: steps, label: 'How it works', variant: 'sequence' }));
    const t2 = text(out);
    expect(out).toContain('pth--seq');
    expect(out.match(/class="pth-num">/g)).toHaveLength(3);
    expect(t2).not.toMatch(/Done|Next step|To do/);
    expect(t2).toContain('Us');
  });
});

describe('ReviewLadder', () => {
  it('lists the three levels in order, each with its words', () => {
    const t = text(html(h(ReviewLadder, {})));
    const at = REVIEW_LEVELS.map((l) => t.indexOf(l.label));
    expect(at.every((i) => i >= 0)).toBe(true);
    expect([...at].sort((a, b) => a - b)).toEqual(at);
    for (const l of REVIEW_LEVELS) expect(t).toContain(l.text);
  });
  it('marks the current level with words, not only a colour (the unit-test build shows the draft label)', () => {
    const out = html(h(ReviewLadder, { current: 'human_reviewed' }));
    expect(out.match(/\(current level\)/g)).toHaveLength(1);
    expect(out.indexOf('rvl-li--now')).toBeGreaterThan(out.indexOf('Draft'));
  });
});

describe('DateRail', () => {
  const marks: RailMark[] = [
    { key: 'b', from: '2027-08-02', title: 'EU AI Act', detail: '46 duties start', kind: 'starts' },
    { key: 'a', from: '2025-02-02', title: 'EU AI Act, banned practices', kind: 'event' },
    { key: 'c', from: '2026-12-01', to: '2026-12-31', dateText: 'Dec 2026', title: 'Colorado', kind: 'ends' },
  ];
  it('writes every date out, in date order, even though the axis is a picture', () => {
    const out = html(h(DateRail, { marks, today: '2026-12-02', label: 'Dates' }));
    const t = text(out);
    expect(t.indexOf('EU AI Act, banned practices')).toBeLessThan(t.indexOf('Colorado'));
    expect(t.indexOf('Colorado')).toBeLessThan(t.indexOf('46 duties start'));
    expect(t).toContain('Dec 2026');
    expect(t).toContain('Starts:');
    expect(t).toContain('Ends:');
    expect(out).toMatch(/class="rail-axis"[^>]*aria-hidden="true"/);
    expect(out).toContain('dir="ltr"');
  });
  it('draws a Today rule only inside the span', () => {
    expect(html(h(DateRail, { marks, today: '2026-12-02' }))).toContain('rail-today');
    expect(html(h(DateRail, { marks, today: '2040-01-01', start: '2025-01-01', end: '2028-01-01' }))).not.toContain('rail-today');
  });
  it('renders nothing without marks', () => {
    expect(html(h(DateRail, { marks: [] }))).toBe('');
  });
});

describe('Stage', () => {
  it('keeps caption visible and the text alternative in the page', () => {
    const out = html(h(Stage, { title: 'Map', caption: 'Each dot is an example.', alternative: 'A list of 25 examples.', children: h('svg') }));
    expect(text(out)).toContain('Each dot is an example.');
    expect(text(out)).toContain('A list of 25 examples.');
    expect(out).toContain('sr-only');
    expect(out).toContain('class="stage stg"');
    expect(out).toMatch(/aria-labelledby="[^"]+"/);
  });
  it('shows the alternative when asked and offers Pause only when pausable', () => {
    const shown = html(h(Stage, { caption: 'c', alternative: 'alt', showAlternative: true, children: h('svg') }));
    expect(shown).toContain('stg-alt');
    expect(shown).not.toContain('Pause motion');
    expect(html(h(Stage, { caption: 'c', pausable: true, children: h('svg') }))).toContain('Pause motion');
  });
});

describe('colour keys', () => {
  it('name every family and every harm next to its swatch', () => {
    const f = text(html(h(FamilyKey, {})));
    for (const t of TIERS) expect(f).toContain(t.label);
    const k = text(html(h(HarmKey, {})));
    for (const r of RISKS) expect(k).toContain(r.label);
    expect(html(h(FamilyKey, {})).match(/<li>/g)).toHaveLength(4);
    expect(html(h(HarmKey, {})).match(/<li>/g)).toHaveLength(8);
  });
});
