import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { RISKS, TIERS } from '../../../data/risks';
import { FamilyLadder, HarmRing, PipelineDown, StageCards } from '../BasicsFigures';
import { ringSegments } from '../basicsLogic';

const html = (el: Parameters<typeof renderToStaticMarkup>[0]) => renderToStaticMarkup(el);
const text = (s: string) => s.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();

describe('ringSegments', () => {
  it('makes equal segments, the first at the top, clockwise', () => {
    const s = ringSegments(8, 120, 120, 112, 62);
    expect(s).toHaveLength(8);
    for (const [i, x] of s.entries()) { expect(x.to - x.from).toBe(45); expect(x.from).toBe(i * 45); }
    expect(s[0].mid.x).toBeGreaterThan(120);
    expect(s[0].mid.y).toBeLessThan(120);
  });
  it('puts every number the same distance from the centre', () => {
    const r = ringSegments(8, 120, 120, 112, 62).map((x) => Math.round(Math.hypot(x.mid.x - 120, x.mid.y - 120)));
    expect(new Set(r).size).toBe(1);
    expect(r[0]).toBe(87);
  });
  it('draws a closed path per segment', () => {
    for (const x of ringSegments(4, 0, 0, 10, 5)) expect(x.d).toMatch(/^M.*A.*L.*A.* Z$/);
  });
});

describe('HarmRing', () => {
  it('has eight segments in the eight colours of the harm key, and is decoration only', () => {
    const m = html(h(HarmRing, { risks: RISKS }));
    expect((m.match(/<path /g) ?? []).length).toBe(RISKS.length);
    for (const r of RISKS) expect(m).toContain(`fill="${r.color}"`);
    expect(m).toContain('aria-hidden="true"');
    expect(text(m)).toBe('1 2 3 4 5 6 7 8');
  });
});

describe('FamilyLadder', () => {
  it('lists the four families in reading order, first to last, with their own names', () => {
    const m = html(h(FamilyLadder, { tiers: TIERS }));
    expect(text(m)).toBe('1 Classical machine learning 2 Deep learning 3 Generative AI 4 AI agents More capable and more independent');
    for (const t of TIERS) expect(m).toContain(t.color);
  });
});

describe('PipelineDown', () => {
  const pipe = [{ t: 'Data', d: 'one' }, { t: 'Training', d: 'two' }, { t: 'Model', d: 'three' }];
  it('says in words which stage the risk enters at', () => {
    const m = html(h(PipelineDown, { pipe, hot: 2 }));
    expect(text(m)).toContain('Model three Risk enters here');
    expect((m.match(/Risk enters here/g) ?? []).length).toBe(1);
  });
  it('marks nothing when no stage is chosen', () => {
    expect(html(h(PipelineDown, { pipe, hot: -1 }))).not.toContain('Risk enters here');
  });
});

describe('StageCards', () => {
  it('carries all four fields of every stage', () => {
    const rows = [{ s: 'Data', what: 'W1', ex: 'E1', fix: 'F1' }, { s: 'Design', what: 'W2', ex: 'E2', fix: 'F2' }];
    const m = html(h(StageCards, { rows }));
    expect(text(m)).toBe('Data What goes wrong W1 Example E1 Typical safeguard F1 Design What goes wrong W2 Example E2 Typical safeguard F2');
    expect(m).not.toContain('<table');
  });
});
