import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { FRAMEWORKS } from '../../../data/frameworks';
import { FW_GUIDE } from '../../../data/fwGuide';
import { Frameworks, FrameworkPage } from '../../Frameworks';
import { OLD_ANCHORS } from '../guideModel';

// the lens store has no server snapshot; the page reads it through this hook
vi.mock('../../../lib/lens', () => ({ useLens: () => 'all', setLens: () => {} }));

const ids = (html: string) => new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));

describe('framework guides (G-01)', () => {
  for (const f of FRAMEWORKS) {
    it(`${f.id}: one h1, the old anchors resolve, at most 12 panels, nothing sideways`, () => {
      const html = renderToStaticMarkup(h(FrameworkPage, { id: f.id }));
      expect(html.match(/<h1/g)).toHaveLength(1);
      const have = ids(html);
      // every old anchor id still resolves (an extra section keeps its more-N id)
      for (const a of OLD_ANCHORS) {
        if (a === 'roadmap' && !f.roadmap && !f.learn) continue;
        expect(have.has(a), `${f.id}#${a}`).toBe(true);
      }
      (f.extras ?? []).forEach((_, i) => expect(have.has(`more-${i}`), `${f.id}#more-${i}`).toBe(true));
      expect((html.match(/<details/g) ?? []).length - (html.match(/<details[^>]*rl-disc/g) ?? []).length).toBeLessThanOrEqual(13); // 12 panels and the contents; the rows of the EU risk ladder (G-04) are rows, not panels
      expect((html.match(/btn-primary/g) ?? []).length).toBeLessThanOrEqual(1);
    });
    it(`${f.id}: every duty, date, penalty and source is in the page`, () => {
      const html = renderToStaticMarkup(h(FrameworkPage, { id: f.id }));
      const text = html.replace(/<[^>]+>/g, ' ').replace(/&#x27;/g, "'").replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/\s+/g, ' ');
      const has = (s: string) => text.includes(s.replace(/\s+/g, ' ').replace(/&/g, '&'));
      for (const k of f.keyReqs) expect(has(k.d), `${f.id} duty ${k.t}`).toBe(true);
      for (const e of f.timeline) { expect(has(e.date), `${f.id} date ${e.date}`).toBe(true); expect(has(e.text), `${f.id} event ${e.text}`).toBe(true); }
      expect(has(f.penalties), `${f.id} penalties`).toBe(true);
      for (const s of f.sources) expect(html.includes(s.url.replace(/&/g, '&amp;')), `${f.id} source ${s.url}`).toBe(true);
      for (const x of FW_GUIDE[f.id].enforcement) expect(has(x.d), `${f.id} enforcement ${x.t}`).toBe(true);
      for (const x of FW_GUIDE[f.id].myths) expect(has(x.fact), `${f.id} myth fact`).toBe(true);
      for (const s of f.roadmap ?? []) expect(has(s.d), `${f.id} roadmap ${s.t}`).toBe(true);
    });
  }
  it('an unknown guide says not found', () => {
    expect(renderToStaticMarkup(h(FrameworkPage, { id: 'nope' }))).toContain('Not found');
  });
});

describe('/rules/ (G-05)', () => {
  it('lists every framework by region before the table, with one secondary link each and no primary button', () => {
    const html = renderToStaticMarkup(h(Frameworks));
    expect(html.match(/<h1/g)).toHaveLength(1);
    expect(html).not.toContain('btn-primary');
    expect((html.match(/>Open guide</g) ?? []).length).toBe(FRAMEWORKS.length);
    expect(html.indexOf('Europe')).toBeLessThan(html.indexOf('At a glance'));
    expect(html).toContain('aria-label="Frameworks at a glance, scrolls sideways"');
  });
  it('has no pinned or clamped timeline', () => {
    const html = renderToStaticMarkup(h(Frameworks));
    expect(html).not.toContain('wt-outer');
    expect(html).not.toContain('wt-sticky');
    for (const y of [2024, 2025, 2026]) expect(html).toContain(`href="#wt-${y}"`);
  });
});

describe('dates on the guides (V-01, V-09), clock fixed at 1 December 2026', () => {
  const render = (id: string) => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2026-12-01T10:00:00Z'));
    try { return renderToStaticMarkup(h(FrameworkPage, { id })); } finally { vi.useRealTimers(); }
  };
  it('the EU guide has the Today rule, at most four marks with days away and a review label each', () => {
    const html = render('eu');
    const ladder = html.slice(html.indexOf('id="timeline"'));
    expect(ladder).toContain('Today, 1 Dec 2026');
    const items = ladder.match(/<li class="ldr-li/g) ?? [];
    expect(items.length).toBeGreaterThan(0);
    expect(items.length).toBeLessThanOrEqual(4);
    expect(ladder).toContain('tomorrow');
    expect(ladder).toContain('g-dates');
    expect(ladder).toContain('Draft – not yet reviewed');
  });
  it('the EU guide shows six equal steps with running counts from the graph, "graph entries (draft)" and the review label', () => {
    const html = render('eu');
    const steps = [...html.matchAll(/<span class="g-step-n">(\d+)<\/span>/g)].map((m) => +m[1]);
    expect(steps).toEqual([9, 19, 23, 25, 71, 110]);
    expect(html).toContain('graph entries (draft)');
    const fig = html.slice(html.indexOf('g-phase'));
    expect(fig.slice(0, fig.indexOf('</figure>'))).toContain('Draft – not yet reviewed');
  });
  it('every guide renders its dates without a broken value', () => {
    for (const f of FRAMEWORKS) expect(render(f.id), f.id).not.toMatch(/NaN|undefined/);
  });
});
