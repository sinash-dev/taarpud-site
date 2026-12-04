import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { FRAMEWORKS } from '../../../data/frameworks';
import { PenaltyLadder, FunctionsRing, RoadmapPath, RolesChain, BarKey } from '../GuideFigures';
import { ROLES_TITLE, functionsCycle, penaltySteps, rolesFlow } from '../guideModel';

const fw = (id: string) => FRAMEWORKS.find((f) => f.id === id)!;
const text = (html: string) => html.replace(/<[^>]+>/g, '').replace(/&#x27;/g, "'");

describe('penaltySteps', () => {
  it('takes the three "Up to" sentences of the EU text verbatim, in order', () => {
    const steps = penaltySteps(fw('eu').penalties);
    expect(steps.map((s) => s.text)).toEqual([
      'Up to €35 million or 7% of worldwide annual turnover for banned practices.',
      'Up to €15 million or 3% for most other breaches.',
      'Up to €7.5 million or 1% for giving regulators incorrect information.',
    ]);
    for (const s of steps) expect(s.cap + s.rest).toBe(s.text);
    expect(steps[1].cap).toBe('Up to €15 million or 3%');
  });
  it('draws no ladder for a text with fewer than two such sentences', () => {
    for (const id of ['gdpr', 'nist', 'us', 'cn']) expect(penaltySteps(fw(id).penalties), id).toEqual([]);
    expect(renderToStaticMarkup(h(PenaltyLadder, { penalties: fw('gdpr').penalties }))).toBe('');
  });
  it('renders equal steps, hidden from assistive technology, with no size from the amounts', () => {
    const html = renderToStaticMarkup(h(PenaltyLadder, { penalties: fw('eu').penalties }));
    expect(html).toContain('aria-hidden="true"');
    expect(html.match(/<li /g)).toHaveLength(3);
    expect(html).not.toMatch(/style="[^"]*(width|height)/);
    expect(text(html)).toContain('Up to €7.5 million or 1% for giving regulators incorrect information.');
  });
});

describe('functionsCycle', () => {
  it('finds Govern, Map, Measure and Manage in NIST and nowhere else', () => {
    const fc = functionsCycle(fw('nist').keyReqs)!;
    expect(fc.govern.t).toBe('Govern');
    expect(fc.cycle.map((c) => c.t)).toEqual(['Map', 'Measure', 'Manage']);
    for (const f of FRAMEWORKS.filter((x) => x.id !== 'nist')) expect(functionsCycle(f.keyReqs), f.id).toBeNull();
  });
  it('shows the names and the sentence the data gives about Govern, without arrowheads', () => {
    const html = renderToStaticMarkup(h(FunctionsRing, { items: fw('nist').keyReqs }));
    for (const n of ['Govern', 'Map', 'Measure', 'Manage']) expect(html).toContain(n);
    expect(text(html)).toContain('This function supports the other three.');
    expect(html).not.toContain('<svg');
    expect(renderToStaticMarkup(h(FunctionsRing, { items: fw('eu').keyReqs }))).toBe('');
  });
});

describe('RoadmapPath', () => {
  it('has one numbered step per roadmap step with the same titles: 7 for the EU, 5 for NIST', () => {
    for (const [id, n] of [['eu', 7], ['nist', 5]] as const) {
      const steps = fw(id).roadmap!;
      const html = renderToStaticMarkup(h(RoadmapPath, { steps }));
      expect(steps).toHaveLength(n);
      expect(html.match(/<li /g)).toHaveLength(n);
      expect(html).toContain('pth--seq');
      for (const s of steps) expect(text(html)).toContain(s.t);
    }
  });
});

describe('RolesChain', () => {
  const roles = fw('eu').extras!.find((x) => x.title === ROLES_TITLE)!;
  it('uses the exact role titles of the list', () => {
    expect(rolesFlow(roles.items)).not.toBeNull();
    const html = renderToStaticMarkup(h(RolesChain, { items: roles.items }));
    for (const t of ['Provider', 'Deployer', 'Importer and distributor', 'Becoming a provider by accident']) expect(text(html)).toContain(t);
  });
  it('draws nothing for another list', () => {
    expect(rolesFlow([{ t: 'Provider' }])).toBeNull();
    expect(renderToStaticMarkup(h(RolesChain, { items: [{ t: 'x' }] }))).toBe('');
  });
});

describe('BarKey', () => {
  it('writes the label and the count of every segment', () => {
    const html = renderToStaticMarkup(h(BarKey, { items: [{ id: 'a', label: 'Fair', color: '#111', count: '3 examples' }] }));
    expect(text(html)).toContain('Fair: 3 examples');
    expect(renderToStaticMarkup(h(BarKey, { items: [] }))).toBe('');
  });
});
