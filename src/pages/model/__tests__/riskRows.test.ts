import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { TradeOff, tradeOff } from '../../../components/model/Panels';
import { LABS } from '../../../data/labs';
import { RISKS, computeScores, level } from '../../../data/risks';
import type { RiskKey } from '../../../data/types';
import { RiskRows, sortedRisks } from '../RiskRows';

const lab = LABS[0];
const none = computeScores(lab, new Set(), new Set());
const on = new Set(lab.stressors.slice(0, 2).map((x) => x.id));
const worse = computeScores(lab, on, new Set());
const relevant = new Set<RiskKey>([...(Object.keys(lab.baseRisk) as RiskKey[])]);
const html = renderToStaticMarkup(h(RiskRows, { scores: worse.risk, base: none.risk, relevant }));

describe('E-03: risk rows', () => {
  it('has one row per harm, highest first, with bar, tick and the words', () => {
    expect(html.match(/<li /g)).toHaveLength(RISKS.length);
    expect(html.match(/rr-tick/g)).toHaveLength(RISKS.length);
    expect(html.match(/rr-fill/g)).toHaveLength(RISKS.length);
    const order = sortedRisks(worse.risk).map((r) => html.indexOf(`>${r.label}<`));
    expect(order.every((i, n) => i > (order[n - 1] ?? -1))).toBe(true);
    for (const r of RISKS) {
      const v = worse.risk[r.key];
      expect(html).toContain(`<b>${level(v).label}</b> <span class="rr-num">${Math.round(v)}</span>`);
      expect(html).toContain(`as designed ${Math.round(none.risk[r.key])}`);
    }
  });
  it('places the tick at the designed score and fades harms the example does not involve', () => {
    for (const r of RISKS) expect(html).toContain(`inset-inline-start:${Math.min(100, Math.max(0, none.risk[r.key]))}%`);
    expect(html.match(/rr-faded/g)?.length ?? 0).toBe(RISKS.filter((r) => !relevant.has(r.key)).length);
  });
  it('draws no radar, gauge or svg', () => {
    expect(html).not.toMatch(/<svg|radar|gauge/i);
  });
});

describe('E-03: trade-off as one text line', () => {
  it('keeps the numbers, the sentence and the teaching caveat', () => {
    const to = tradeOff(lab, on, new Set(), worse.risk);
    const out = renderToStaticMarkup(h(TradeOff, { value: to.value, trust: to.trust }));
    expect(out).toContain(`<b>Business value</b> ${Math.round(to.value)} out of 100.`);
    expect(out).toContain(`<b>Trust</b> ${Math.round(to.trust)} out of 100.`);
    expect(out).toContain('Shortcuts add value fast; safeguards cost effort. Governance is choosing the balance on purpose.');
    expect(out).toContain('Indicative, for teaching.');
    expect(out).not.toMatch(/<svg|gauge/);
  });
});
