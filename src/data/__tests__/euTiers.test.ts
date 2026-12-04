import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import graph from '../graph/graph-lite.json';
import { RiskLadder, PyramidMini } from '../../components/RiskPyramid';
import { EU_TIERS, tierStatus } from '../euTiers';
import { FW_BY_ID } from '../frameworks';
import { LABS, fwEntry } from '../labs';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#x27;');

describe('EU_TIERS (G-04)', () => {
  it('keeps every text field verbatim (snapshot)', () => {
    expect(EU_TIERS.map(({ key, label, rule, when, covers, duties, fine, refs }) => ({ key, label, rule, when, covers, duties, fine, refs }))).toMatchSnapshot();
  });
  it('dates every level with ISO dates that exist in the Obligation Graph', () => {
    const graphDates = new Set(graph.deadlines.filter((d) => d.instrumentId === 'eu-ai-act').map((d) => d.date));
    for (const t of EU_TIERS) {
      expect(t.applies.length).toBeGreaterThan(0);
      for (const d of t.applies) expect(graphDates.has(d), `${t.key} ${d}`).toBe(true);
    }
  });
  it('reads the status from the ISO dates on a fixed clock (1 December 2026)', () => {
    const by = (k: string) => EU_TIERS.find((t) => t.key === k)!;
    expect(tierStatus(by('prohibited'), '2026-12-01')).toEqual({ now: true, next: '2026-12-02' });
    expect(tierStatus(by('high'), '2026-12-01')).toEqual({ now: false, next: '2027-12-02' });
    expect(tierStatus(by('limited'), '2026-12-01')).toEqual({ now: true, next: '2026-12-02' });
    expect(tierStatus(by('minimal'), '2026-12-01')).toEqual({ now: true, next: undefined });
  });
});

describe('RiskLadder', () => {
  const f = FW_BY_ID.eu;
  const cats = f.cats.map((c) => ({ id: c.id, label: c.label, color: c.color, desc: c.desc, examples: LABS.filter((l) => fwEntry('eu', l.id).cat === c.id).map((l) => ({ id: l.id, app: l.app })) }));
  const html = renderToStaticMarkup(h(RiskLadder, { cats, total: LABS.length, today: '2026-12-01' }));
  it('shows every EU_TIERS field and every category sentence verbatim', () => {
    for (const t of EU_TIERS) for (const s of [t.label, t.rule, t.when, t.covers, t.fine, t.refs, ...t.duties]) expect(html, s).toContain(esc(s));
    for (const c of f.cats) { expect(html, c.label).toContain(esc(c.label)); expect(html, c.id).toContain(esc(c.desc)); }
  });
  it('has six rows of equal width: four levels and two outside them, and no drawn width that stands for a share', () => {
    expect(html.match(/<li class="rl-row"/g)).toHaveLength(6);
    expect(html).not.toMatch(/style="[^"]*width/);
    expect(html).not.toContain('<polygon');
  });
  it('shows dates, fines and duties without opening a row', () => {
    const rows = html.split('<li class="rl-row"').slice(1, 5);
    expect(rows).toHaveLength(4);
    for (const r of rows) expect(r).toMatch(/<details[^>]* open=""/);
    expect(html).toContain('In effect');
    expect(html).toContain('Next: 2 Dec 2026');
    expect(html).toContain('Upcoming: 2 Dec 2027');
  });
  it('links the examples: 1, 8, 3 and 9 by level, 1 outside and 3 that depend on use', () => {
    const counts = cats.map((c) => [c.id, c.examples.length]);
    expect(Object.fromEntries(counts)).toEqual({ prohibited: 1, high: 8, gpai: 1, limited: 3, minimal: 9, depends: 3 });
    expect((html.match(/href="[^"]*\/model\//g) ?? []).length).toBe(25);
  });
  it('keeps the old anchors of the cards', () => {
    for (const c of f.cats) expect(html).toContain(`id="level-${c.id}"`);
  });
});

describe('PyramidMini', () => {
  it('keeps the label and fills the level on equal rungs', () => {
    const html = renderToStaticMarkup(h(PyramidMini, { tier: 'high' }));
    expect(html).toContain('aria-label="EU AI Act risk level: High-risk"');
    expect(html).toContain('pyr-mini');
    expect(html.match(/ldr-rung--on/g)).toHaveLength(1);
    expect(renderToStaticMarkup(h(PyramidMini, { tier: null }))).toBe('');
  });
});
