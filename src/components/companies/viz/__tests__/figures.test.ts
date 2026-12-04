import { readFileSync, readdirSync } from 'node:fs';
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { buildDemo } from '../../../../lib/companiesDemo';
import type { Demo } from '../../../../lib/companiesDemo';
import { graphBundle } from '../../../../lib/graph';
import { ApplicabilityGrid, cellDetail } from '../ApplicabilityGrid';
import { BeforeAfterBars, ILLUSTRATIVE_ROWS, barWidths } from '../BeforeAfterBars';
import { ComplyOnceFlow, flowLinks, lawSummaries, layoutLaws, litSet } from '../ComplyOnceFlow';
import { DataModelDiagram, RELATIONS } from '../DataModelDiagram';
import { DeadlineTimeline } from '../DeadlineTimeline';
import { JOURNEY_STAGES, JourneyDiagram } from '../JourneyDiagram';
import { ReadinessGauge, arcPath, polar, segments } from '../ReadinessGauge';
import { VersionTimeline } from '../VersionTimeline';
import { PLACEHOLDER_NOTE, clip, kindLabel } from '../labels';

const TODAY = '2026-11-30';
const live: Demo = buildDemo(graphBundle(), TODAY);
const ph: Demo = buildDemo(null, TODAY);
const names = { EU: 'EU', 'US-NYC': 'New York City', 'US-CO': 'Colorado' };

const figures = (d: Demo): Record<string, string> => ({
  journey: renderToStaticMarkup(h(JourneyDiagram, { current: 'assess', hrefs: { assess: '/services/assessment' } })),
  grid: renderToStaticMarkup(h(ApplicabilityGrid, { rows: d.grid, markets: d.markets, marketNames: names, isPlaceholder: d.isPlaceholder, reviewStatus: d.reviewStatus })),
  deadline: renderToStaticMarkup(h(DeadlineTimeline, { deadlines: d.deadlines, today: d.today || TODAY, isPlaceholder: d.isPlaceholder, reviewStatus: d.reviewStatus })),
  flow: renderToStaticMarkup(h(ComplyOnceFlow, { complyOnce: d.complyOnce, obligations: d.obligations, isPlaceholder: d.isPlaceholder, reviewStatus: d.reviewStatus })),
  bars: renderToStaticMarkup(h(BeforeAfterBars, {})),
  gauge: renderToStaticMarkup(h(ReadinessGauge, { readiness: d.readiness, isPlaceholder: d.isPlaceholder, reviewStatus: d.reviewStatus })),
  model: renderToStaticMarkup(h(DataModelDiagram, {})),
  version: renderToStaticMarkup(h(VersionTimeline, { versions: d.versions, events: d.changes, movedDate: d.movedDate, isPlaceholder: d.isPlaceholder })),
});

const text = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/&[a-z#0-9]+;/g, ' ');

describe.each([['live', live], ['placeholder', ph]] as const)('every figure, %s data', (_label, demo) => {
  const all = figures(demo);
  for (const [name, html] of Object.entries(all)) {
    describe(name, () => {
      it('is a figure with a figcaption', () => {
        expect(html.startsWith('<figure')).toBe(true);
        expect(html).toContain('<figcaption');
      });
      it('has a text alternative: a table in a labelled details, or real text', () => {
        const hasTable = html.includes('<table');
        const hasList = html.includes('<ol') || html.includes('<ul');
        expect(hasTable || hasList || html.includes('fcv-empty')).toBe(true);
        if (html.includes('<details')) {
          expect(html).toContain('View as a table');
          expect(html).toMatch(/role="region"[^>]*tabindex="0"|tabindex="0"[^>]*role="region"/);
        }
      });
      it('has no forbidden words or exclamation marks in visible text', () => {
        const t = text(html);
        expect(t).not.toMatch(/\b(null|undefined|NaN)\b/);
        expect(t).not.toContain('!');
        expect(html).not.toContain('<h1');
        expect(html).not.toMatch(/<h[2-6]/);
      });
    });
  }
});

describe('graph items carry a review badge', () => {
  const all = figures(live);
  it('shows Draft on figures with graph content, once per figure (the date ladder: once per date)', () => {
    for (const k of ['grid', 'flow', 'gauge']) {
      expect(all[k]).toContain('Draft – not yet reviewed');
      expect(all[k].match(/Draft – not yet reviewed/g)).toHaveLength(1);
    }
    expect(all.deadline.match(/Draft – not yet reviewed/g)).toHaveLength(Math.min(4, live.deadlines.length));
    expect(all.version).toContain('Draft – not yet reviewed');
  });
});

describe('placeholder figures', () => {
  const all = figures(ph);
  it('show the exact note on every figure with graph content and no dates', () => {
    for (const k of ['grid', 'deadline', 'flow', 'gauge', 'version']) {
      expect(all[k]).toContain(PLACEHOLDER_NOTE);
      expect(all[k]).not.toContain('Draft – not yet reviewed');
    }
    expect(PLACEHOLDER_NOTE).toBe('Live data appears once the Obligation Graph snapshot is synced');
    for (const k of ['grid', 'deadline', 'flow', 'gauge', 'version']) {
      const t = text(all[k]);
      expect(t).not.toMatch(/\b(19|20)\d{2}\b/);
      expect(t).not.toMatch(/\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\b/);
    }
  });
});

describe('ApplicabilityGrid', () => {
  const html = figures(live).grid;
  it('is a real table with column and row headers and all four statuses explained', () => {
    expect(html).toContain('<table');
    expect(html).toContain('scope="col"');
    expect(html).toContain('scope="row"');
    for (const s of ['Applies now', 'Upcoming', 'Needs check', 'Not applicable']) expect(html).toContain(s);
  });
  it('labels each cell for the stacked layout and never relies on colour alone', () => {
    expect(html).toContain('data-label="New York City"');
    expect(html).toMatch(/fcv-st-check/);
    expect(html).toContain('<svg'); // status icons
    expect(html).toContain('Duties for the customer (deployer)');
  });
  it('words the detail line from the data', () => {
    const row = live.grid[0];
    expect(cellDetail(row.cells[1], 'provider')).toMatch(/customer has \d+ dut/);
    expect(cellDetail({ market: 'EU', status: 'none', inEffect: 0, upcoming: 0, customerDuties: 0 }, 'provider')).toBe('No duty for the provider here.');
    expect(cellDetail({ market: 'EU', status: 'now', inEffect: 2, upcoming: 1, customerDuties: 0, until: '2027-01-01', nextDate: '2027-01-01' }, 'provider')).toBe('2 in effect, until 1 Jan 2027; 1 from 1 Jan 2027');
  });
});

describe('DeadlineTimeline', () => {
  const dl = (kind: 'starts' | 'ends', date: string, i = 0) => ({ kind, date, instrumentId: `i${i}`, shortName: `Law ${i}`, count: 1, obligationIds: ['x'], reviewStatus: 'machine_draft', daysAway: 1 });
  it('draws at most four dates, each with the days away and its own review label', () => {
    const many = [dl('starts', '2026-12-01', 1), dl('starts', '2027-01-01', 2), dl('ends', '2027-12-02', 3), dl('starts', '2028-08-02', 4), dl('starts', '2028-09-02', 5)];
    const html = renderToStaticMarkup(h(DeadlineTimeline, { deadlines: many, today: '2026-11-30', max: 9 }));
    expect(html.match(/<li class="ldr-li/g)).toHaveLength(4);
    expect(html.match(/Draft – not yet reviewed/g)).toHaveLength(4);
    expect(html).toContain('tomorrow');
    expect(html).toContain('in 32 days');
    expect(html).toContain('and 1 more date in the table');
  });
  it('draws today and says how many dates are not drawn', () => {
    const html = renderToStaticMarkup(h(DeadlineTimeline, { deadlines: live.deadlines, today: TODAY, max: 1 }));
    expect(html).toContain('Today, 30 Nov 2026');
    expect(html).toContain(`and ${live.deadlines.length - 1} more`);
    expect(html).toContain('<table');
  });
  it('says so when there is nothing ahead', () => {
    expect(renderToStaticMarkup(h(DeadlineTimeline, { deadlines: [], today: TODAY }))).toContain('No dates ahead');
  });
});

describe('ComplyOnceFlow', () => {
  const co = live.complyOnce;
  it('states the headline and the honest split', () => {
    const html = figures(live).flow;
    expect(html).toContain(co.headline);
    expect(html).toContain(co.honesty);
    expect(html).toMatch(/aria-label="[^"]*fully covered/);
  });
  it('draws only the top controls and names the rest', () => {
    const html = renderToStaticMarkup(h(ComplyOnceFlow, { complyOnce: co, obligations: live.obligations, maxControls: 5 }));
    expect(html).toContain(`and ${co.controls.length - 5} more`);
    expect((html.match(/class="fcv-ctrl/g) ?? []).length).toBe(5);
    expect(html).toContain('<table');
  });
  it('summarises duties per law and adds up', () => {
    const laws = lawSummaries(co, live.obligations);
    expect(laws.reduce((n, l) => n + l.total, 0)).toBe(live.obligations.length);
    expect(laws.reduce((n, l) => n + l.full, 0)).toBe(co.fullyCovered);
    expect(laws.reduce((n, l) => n + l.partial, 0)).toBe(co.partlyCovered);
    expect(laws.reduce((n, l) => n + l.unmapped, 0)).toBe(co.unmapped);
    for (const l of laws) expect(l.cells).toHaveLength(l.total);
  });
  it('counts links per control and law, and highlights one control', () => {
    const drawn = co.controls.slice(0, 4).map((c) => c.id);
    const links = flowLinks(co, live.obligations, drawn);
    for (const c of co.controls.slice(0, 4)) expect(links.filter((l) => l.controlId === c.id).reduce((n, l) => n + l.count, 0)).toBe(c.obligationIds.length);
    const all = litSet(links, null);
    expect(all.controls.size).toBeGreaterThan(0);
    const one = litSet(links, drawn[0]);
    expect([...one.controls]).toEqual([drawn[0]]);
    expect(one.laws.size).toBeGreaterThan(0);
    expect(one.laws.size).toBeLessThanOrEqual(all.laws.size);
  });
  it('lays law boxes out without overlap', () => {
    const boxes = layoutLaws(lawSummaries(co, live.obligations));
    for (let i = 1; i < boxes.length; i++) expect(boxes[i].y).toBeGreaterThanOrEqual(boxes[i - 1].y + boxes[i - 1].h);
  });
  it('stays legible with a large set: one drawn node per top control, clipped names', () => {
    expect(clip('A very long control name that would not fit in the box', 20).length).toBeLessThanOrEqual(20);
    expect(clip('short', 20)).toBe('short');
  });
});

describe('BeforeAfterBars', () => {
  it('says illustrative and lists the numbers in a table', () => {
    const html = figures(live).bars;
    expect(html).toContain('Illustrative');
    expect(text(html).toLowerCase()).toContain('illustrative');
    expect(html).toContain('<table');
    for (const r of ILLUSTRATIVE_ROWS) expect(html).toContain(r.label);
  });
  it('scales bars to the largest value', () => {
    const w = barWidths([{ label: 'a', before: 40, after: 10 }, { label: 'b', before: 20, after: 5 }]);
    expect(w).toEqual([{ before: 100, after: 25 }, { before: 50, after: 13 }]);
    expect(barWidths([{ label: 'z', before: 0, after: 0 }])).toEqual([{ before: 0, after: 0 }]);
  });
  it('shows after smaller than before in every sample row', () => {
    for (const r of ILLUSTRATIVE_ROWS) expect(r.after).toBeLessThan(r.before);
  });
});

describe('ReadinessGauge', () => {
  it('shows score, counts and illustrative', () => {
    const html = figures(live).gauge;
    const r = live.readiness;
    expect(html).toContain(`>${r.score}%<`);
    expect(html).toContain(`${r.covered} of ${r.total}`);
    expect(html).not.toContain('role="img"');
    expect(html).toContain('aria-hidden="true"');
    expect(html).toContain('Illustrative');
    expect(html).toContain('Covered');
    expect(html).toContain('Partial');
    expect(html).toContain('Missing');
  });
  it('splits the half circle in proportion with gaps', () => {
    const segs = segments({ covered: 6, partial: 3, missing: 1, total: 10 });
    expect(segs.map((s) => s.key)).toEqual(['covered', 'partial', 'missing']);
    expect(segs[0].from).toBe(0);
    expect(segs[2].to).toBeCloseTo(180, 5);
    expect(segs[1].from).toBeGreaterThan(segs[0].to);
    expect(segments({ covered: 0, partial: 0, missing: 0, total: 0 })).toEqual([]);
    expect(segments({ covered: 4, partial: 0, missing: 0, total: 4 })).toEqual([{ key: 'covered', from: 0, to: 180 }]);
  });
  it('computes arc geometry', () => {
    expect(polar(100, 100, 50, 0)).toEqual({ x: 50, y: 100 });
    expect(polar(100, 100, 50, 90)).toEqual({ x: 100, y: 50 });
    expect(polar(100, 100, 50, 180)).toEqual({ x: 150, y: 100 });
    expect(arcPath(100, 100, 50, 0, 180)).toBe('M50,100 A50,50 0 0 1 150,100');
  });
});

describe('JourneyDiagram', () => {
  it('lists the four stages in order and the API layer beneath', () => {
    const html = figures(live).journey;
    expect(JOURNEY_STAGES.map((s) => s.name)).toEqual(['Learn', 'Assess', 'Prove', 'Stay current']);
    let at = -1;
    for (const s of JOURNEY_STAGES) { const i = html.indexOf(s.name); expect(i).toBeGreaterThan(at); at = i; }
    expect(html.indexOf('Obligation Graph API')).toBeGreaterThan(html.indexOf('Stay current'));
    expect(html).toContain('href="/services/assessment"');
    expect(html).toContain('aria-current="step"');
  });
  it('states availability honestly', () => {
    const t = text(figures(live).journey);
    expect(t).toContain('Available now');
    expect(t).toContain('Early access');
    expect(t).not.toMatch(/certified|guarantee/i);
  });
});

describe('DataModelDiagram', () => {
  it('shows the chain, change events and versions, with a relations table', () => {
    const html = figures(live).model;
    for (const n of ['Instrument', 'Obligation', 'Control', 'Evidence type', 'Change event', 'Version']) expect(html).toContain(n);
    expect(RELATIONS.length).toBeGreaterThanOrEqual(5);
    expect(html).toContain('<table');
  });
});

describe('VersionTimeline', () => {
  const html = figures(live).version;
  it('lists the version, the events and the moved date with its own text', () => {
    expect(html).toContain(`Graph version ${live.graphVersion}`);
    expect(html).toContain('A date that moved');
    expect(html).toContain('</svg>Moves a date');
    expect(live.movedDate).not.toBeNull();
    expect(html).toContain(live.movedDate?.title ?? 'x');
    expect(html).toContain('<table');
  });
  it('words event kinds', () => {
    expect(kindLabel('delayed')).toBe('Date delayed');
    expect(kindLabel('some_new_kind')).toBe('Some new kind');
  });
  it('limits the list and says how many are in the table', () => {
    const out = renderToStaticMarkup(h(VersionTimeline, { versions: live.versions, events: live.changes, movedDate: live.movedDate, max: 2 }));
    expect(out).toContain(`and ${live.changes.length - 2} older`);
  });
});

describe('module rules', () => {
  const dir = new URL('..', import.meta.url);
  const files = readdirSync(dir).filter((f) => /\.(tsx?|css)$/.test(f));
  it('the pure diagrams do not import the graph adapter or the demo values', () => {
    for (const f of ['JourneyDiagram.tsx', 'DataModelDiagram.tsx', 'labels.ts', 'shared.tsx']) {
      const src = readFileSync(new URL(f, dir), 'utf8');
      expect(src).not.toMatch(/lib\/graph(['/])/);
      expect(src).not.toMatch(/from '[./]*lib\/companiesDemo'/);
    }
  });
  it('no component imports the graph adapter, and index does not export useDemo', () => {
    for (const f of files.filter((x) => /\.tsx$/.test(x))) expect(readFileSync(new URL(f, dir), 'utf8')).not.toMatch(/lib\/graph(['/])/);
    expect(readFileSync(new URL('index.ts', dir), 'utf8')).not.toContain('useDemo');
    expect(readFileSync(new URL('index.ts', dir), 'utf8')).toContain("import './viz.css'");
  });
  it('only value-imports types from companiesDemo in components', () => {
    for (const f of files.filter((x) => /\.tsx$/.test(x))) {
      const src = readFileSync(new URL(f, dir), 'utf8');
      for (const m of src.matchAll(/^import (.*) from '[./]*lib\/companiesDemo';/gm)) expect(m[1].startsWith('type ')).toBe(true);
    }
  });
  it('the stylesheet uses tokens, logical properties and no hard-coded colours', () => {
    const css = readFileSync(new URL('viz.css', dir), 'utf8');
    expect(css).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(css).not.toMatch(/\brgba?\(/);
    expect(css).not.toMatch(/\b(margin|padding|border)-(left|right)\b|\b(left|right):/);
    for (const m of css.matchAll(/^\.([a-z0-9_-]+)/gm)) expect(m[1].startsWith('fcv')).toBe(true);
  });
  it('the stylesheet keeps text at 12px or more', () => {
    const css = readFileSync(new URL('viz.css', dir), 'utf8');
    for (const m of css.matchAll(/font(?:-size)?:\s*(?:[0-9]{3}\s+)?(\d+(?:\.\d+)?)px/g)) expect(Number(m[1])).toBeGreaterThanOrEqual(12);
  });
});
