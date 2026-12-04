import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { FRAMEWORKS } from '../../data/frameworks';
import { WorldLanes } from '../WorldLanes';
import { WorldTimeline } from '../WorldTimeline';
import { monthRange, worldEvents, worldLanes } from '../worldTimelineModel';

const NOW = new Date('2026-12-02T12:00:00Z');
const all = worldEvents(FRAMEWORKS, 'all', NOW);
const model = worldLanes(all, all, FRAMEWORKS, '2026-12-02');
const total = FRAMEWORKS.reduce((n, f) => n + f.timeline.length, 0);

describe('monthRange', () => {
  it('reads a month as one month and a year as the whole year', () => {
    expect(monthRange('Dec 2026')).toEqual(['2026-12', '2026-12']);
    expect(monthRange('Jan 2020')).toEqual(['2020-01', '2020-01']);
    expect(monthRange('2024')).toEqual(['2024-01', '2024-12']);
  });
});

describe('worldLanes', () => {
  it('has one lane per framework that has dates, in the order given', () => {
    expect(model.lanes.map((l) => l.id)).toEqual(FRAMEWORKS.filter((f) => f.timeline.length > 0).map((f) => f.id));
  });
  it('keeps every date: the marks hold exactly the dates of the list', () => {
    expect(all).toHaveLength(total);
    expect(model.lanes.reduce((n, l) => n + l.marks.reduce((m, k) => m + k.count, 0), 0)).toBe(total);
    for (const l of model.lanes) {
      const f = FRAMEWORKS.find((x) => x.id === l.id)!;
      expect(l.marks.flatMap((m) => m.dates).sort()).toEqual(f.timeline.map((e) => e.date).sort());
    }
  });
  it('places time left to right, to scale, inside the axis', () => {
    for (const l of model.lanes) {
      const xs = l.marks.map((m) => m.x);
      expect(xs).toEqual([...xs].sort((a, b) => a - b));
      for (const m of l.marks) { expect(m.x).toBeGreaterThanOrEqual(0); expect(m.x2).toBeLessThanOrEqual(1); expect(m.x2).toBeGreaterThanOrEqual(m.x); }
    }
    expect(model.todayX).toBeGreaterThan(0);
    expect(model.todayX).toBeLessThan(1);
  });
  it('draws a year-only date as a bracket and marks dates still to come', () => {
    const iso = model.lanes.find((l) => l.id === 'iso')!;
    expect(iso.marks.some((m) => m.year && m.x2 > m.x)).toBe(true);
    expect(model.lanes.some((l) => l.marks.some((m) => m.open))).toBe(true);
  });
  it('keeps the axis when the filter narrows the lanes', () => {
    const one = worldLanes(worldEvents(FRAMEWORKS, 'eu', NOW), all, FRAMEWORKS, '2026-12-02');
    expect(one.lanes.map((l) => l.id)).toEqual(['eu']);
    expect(one.axis).toEqual(model.axis);
  });
});

describe('WorldLanes', () => {
  const html = renderToStaticMarkup(h(WorldLanes, { model }));
  it('is a picture: hidden from assistive technology, in a labelled focusable region, no sizes from counts', () => {
    expect(html).toContain('aria-hidden="true"');
    expect(html).toContain('role="region"');
    expect(html).toContain('scrolls sideways');
    expect(html).not.toMatch(/style="[^"]*(height|block-size)/);
  });
  it('has a lane name for every lane and a mark for every month with a date', () => {
    for (const l of model.lanes) expect(html).toContain(l.short);
    expect(html.match(/class="wtl-mk/g)).toHaveLength(model.lanes.reduce((n, l) => n + l.marks.length, 0));
  });
});

describe('WorldTimeline', () => {
  const html = renderToStaticMarkup(h(WorldTimeline, { now: NOW }));
  it('keeps the list below the figure, with every date', () => {
    expect(html.indexOf('wtl')).toBeLessThan(html.indexOf('wt2-years'));
    expect(html.match(/ui-entry-ref/g)!.length).toBeGreaterThanOrEqual(total);
    for (const f of FRAMEWORKS) for (const e of f.timeline) expect(html.replace(/&#x27;/g, "'")).toContain(e.text.replace(/&/g, '&amp;'));
  });
});
