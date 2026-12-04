import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { FRAMEWORKS } from '../../../data/frameworks';
import { LABS, LAB_BY_ID } from '../../../data/labs';
import { RISKS } from '../../../data/risks';
import { ActorsDiagram } from '../ActorsDiagram';
import { ClassificationStrip } from '../ClassificationStrip';
import { CoverageMatrix } from '../CoverageMatrix';
import { RiskFingerprint } from '../RiskFingerprint';
import { SafeguardStack } from '../SafeguardStack';
import { frameworkOrder, reqStatus, splitActors } from '../modelLogic';
import { coverageColumns, polygonPoints, spokePoint, stackLayers } from '../modelPics';

const html = (el: Parameters<typeof renderToStaticMarkup>[0]) => renderToStaticMarkup(el);
const none = new Set<string>();

describe('reqStatus', () => {
  it('has no state when the requirement names no safeguard', () => {
    expect(reqStatus(undefined, none)).toBeNull();
    expect(reqStatus([], new Set(['a']))).toBeNull();
  });
  it('met when all are on, partly when some are, not when none is', () => {
    expect(reqStatus(['a', 'b'], new Set(['a', 'b']))).toBe('met');
    expect(reqStatus(['a', 'b'], new Set(['a']))).toBe('partly');
    expect(reqStatus(['a', 'b'], none)).toBe('not');
  });
});

describe('fingerprint geometry', () => {
  it('puts the same score on every spoke at the same distance from the centre', () => {
    const all = Object.fromEntries(RISKS.map((r) => [r.key, 50])) as Record<(typeof RISKS)[number]['key'], number>;
    const d = polygonPoints(all).split(' ').map((p) => { const [x, y] = p.split(',').map(Number); return Math.hypot(x - 140, y - 140); });
    for (const v of d) expect(v).toBeCloseTo(50, 0);
    expect(spokePoint(0, 8, 100).y).toBeCloseTo(40, 1);
  });
  it('keeps the fixed order of the eight harms and has one point per harm', () => {
    const lab = LAB_BY_ID.credit;
    const markup = html(h(RiskFingerprint, { lab, s: none, m: none }));
    expect((markup.match(/class="fp-now"/g) ?? []).length).toBe(1);
    const pts = /class="fp-now" points="([^"]+)"/.exec(markup)![1].split(' ');
    expect(pts).toHaveLength(RISKS.length);
  });
  it('shows no area, total, average, percentage or grade, and carries the caveat and the names', () => {
    const markup = html(h(RiskFingerprint, { lab: LAB_BY_ID.credit, s: new Set(['zip']), m: none }));
    expect(markup).toContain('Indicative, for teaching.');
    expect(markup).not.toMatch(/%|total|average|area|grade|overall|score/i);
    for (const r of RISKS) expect(markup).toContain(r.label);
  });
});

describe('coverage matrix', () => {
  it('has one column per framework in the page order and the same requirements as the text list', () => {
    const lab = LAB_BY_ID.credit;
    const cols = coverageColumns(frameworkOrder('all'), lab.id, none);
    expect(cols.map((c) => c.id)).toEqual(frameworkOrder('all'));
    expect(cols).toHaveLength(FRAMEWORKS.length);
    expect(cols[0].id).toBe('eu');
  });
  it('puts the lens framework first', () => {
    expect(frameworkOrder('gdpr').slice(0, 2)).toEqual(['gdpr', 'eu']);
  });
  it('with no safeguard on, no cell is red and the words are the existing ones', () => {
    for (const lab of LABS) {
      const markup = html(h(CoverageMatrix, { labId: lab.id, m: none, lens: 'all' }));
      expect(markup).not.toMatch(/class="[^"]*\b(bad|pill)\b|c-pill-not|--bad|cm-(red|bad)/);
      expect(markup).not.toContain('Met</span>');
      expect(markup).not.toContain('Partly met');
    }
    const credit = html(h(CoverageMatrix, { labId: 'credit', m: none, lens: 'all' }));
    expect(credit).toContain('Not met');
    expect(credit).toContain('In the simulation.');
    expect(credit).toContain('Indicative, for teaching.');
  });
  it('shows no state word for a requirement that names no safeguard (spam, EU AI Act)', () => {
    const eu = coverageColumns(['eu'], 'spam', none)[0];
    expect(eu.cells.length).toBeGreaterThan(0);
    for (const c of eu.cells) expect(c.state).toBeNull();
  });
  it('turns met and partly met on when the safeguards are switched on', () => {
    const lab = LAB_BY_ID.credit;
    const all = new Set(lab.mitigations.map((x) => x.id));
    const some = coverageColumns(frameworkOrder('all'), lab.id, all).flatMap((c) => c.cells).map((c) => c.state);
    expect(some).toContain('met');
    const markup = html(h(CoverageMatrix, { labId: lab.id, m: all, lens: 'all' }));
    expect(markup).toContain('>Met<');
  });
});

describe('safeguard stack', () => {
  it('has all five stages, in order, even when a stage has no safeguard', () => {
    const lab = LAB_BY_ID.chatbot;
    const layers = stackLayers(lab, none, none);
    expect(layers.map((l) => l.label)).toEqual(['Data', 'Design', 'Testing', 'Deployment', 'Monitoring']);
    expect(layers.filter((l) => l.items.length === 0).length).toBeGreaterThan(0);
    expect(layers.flatMap((l) => l.items)).toHaveLength(lab.mitigations.length);
  });
  it('mirrors the switches and says which problems each one fixes', () => {
    const lab = LAB_BY_ID.credit;
    const on = new Set(['dropzip']);
    const items = stackLayers(lab, new Set(['zip']), on).flatMap((l) => l.items);
    const it = items.find((x) => x.id === 'dropzip')!;
    expect(it.on).toBe(true);
    expect(it.fixes.find((f) => f.id === 'zip')).toMatchObject({ on: true, handled: true });
    expect(items.find((x) => x.id === 'reweigh')!.on).toBe(false);
    const markup = html(h(SafeguardStack, { lab, s: new Set(['zip']), m: on }));
    expect(markup).toContain('>On<');
    expect(markup).toContain('>Off<');
    expect(markup).toContain('Fixes:');
    expect(markup).not.toMatch(/<button|onClick|tabindex/i);
  });
});

describe('actors and strip', () => {
  it('splits people from organisations and loses nobody', () => {
    for (const lab of LABS) {
      const { people, orgs } = splitActors(lab.stakeholders);
      expect([...people, ...orgs].sort()).toEqual([...lab.stakeholders].sort());
      const markup = html(h(ActorsDiagram, { lab }));
      for (const p of lab.stakeholders) expect(markup).toContain(p.replace(/&/g, '&amp;'));
    }
    expect(splitActors(['Applicants', 'Banking supervisor'])).toEqual({ people: ['Applicants'], orgs: ['Banking supervisor'] });
  });
  it('lists all ten frameworks with their words, untruncated', () => {
    const markup = html(h(ClassificationStrip, { labId: 'credit', lens: 'all' }));
    expect((markup.match(/class="cs-pill"/g) ?? []).length).toBe(FRAMEWORKS.length);
    expect(markup).toContain('High-risk (Annex III, point 5(b): creditworthiness), from 2 December 2027');
  });
});
