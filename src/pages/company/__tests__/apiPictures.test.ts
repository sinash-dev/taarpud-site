import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { CHAIN, DataModelDiagram, RELATIONS, SIDE, isOverlay } from '../../../components/companies/viz/DataModelDiagram';
import { CALLS, UPDATES } from '../../../data/companies/api';
import { CallStrip, UpdateStages } from '../ApiStrips';

const html = (el: Parameters<typeof renderToStaticMarkup>[0]) => renderToStaticMarkup(el);
const text = (s: string) => s.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();

describe('DataModelDiagram layers', () => {
  const out = html(h(DataModelDiagram, {}));
  it('keeps every entity, field and relation, and the table alternative', () => {
    for (const e of [...CHAIN, ...SIDE]) {
      expect(out).toContain(e.name);
      expect(out).toContain(e.plain);
      for (const f of e.fields) expect(out).toContain(`>${f}<`);
    }
    for (const r of RELATIONS) expect(out).toContain(r.relation);
    expect(out).toContain('<table');
    expect(out).toContain('View as a table');
    expect(out).toContain('over time, across all four');
  });
  it('puts the change event above the chain and the version under it, in the data order', () => {
    expect(SIDE.filter(isOverlay).map((e) => e.id)).toEqual(['change']);
    expect(out.indexOf('fcv-dmx-over')).toBeGreaterThan(out.indexOf('fcv-dmx-chain'));
    expect(out).toContain('fcv-dmx-plate--change');
    expect(out).toContain('fcv-dmx-plate--base');
  });
  it('numbers the four chain steps and hides the arrows from screen readers', () => {
    expect(out.match(/fcv-j-num/g)).toHaveLength(4);
    expect(out.match(/<span class="fcv-dmx-arrow" aria-hidden="true">/g)).toHaveLength(3);
  });
});

describe('UpdateStages', () => {
  const out = html(h(UpdateStages, {}));
  it('shows the six titles in the data order, hidden from screen readers', () => {
    expect(out).toContain('aria-hidden="true"');
    const titles = [...out.matchAll(/<b>([^<]*)<\/b>/g)].map((m) => m[1]);
    expect(titles).toEqual(UPDATES.flow.map((s) => s.title));
    expect(text(out)).not.toMatch(/\b(null|undefined|NaN)\b/);
  });
});

describe('CallStrip', () => {
  it('uses only the two labels the code blocks carry and the method', () => {
    const out = html(h(CallStrip, { request: CALLS.requestLabel, response: CALLS.responseLabel, method: 'GET' }));
    expect(text(out)).toBe(`${CALLS.requestLabel} GET ${CALLS.responseLabel}`);
    expect(out).toContain('aria-hidden="true"');
  });
});
