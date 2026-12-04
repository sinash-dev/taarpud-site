import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { HOW_ITEMS } from '../../../data/companies/hub';
import { GRAPH_MISSING_TEXT } from '../Notes';
import { HowWeKnow, HowWeKnowEntries, graphFacts, versionLine } from '../HowWeKnow';

const r = (el: Parameters<typeof renderToStaticMarkup>[0]) => renderToStaticMarkup(el);
const facts = { version: '2026.11.0', asOf: '2026-11-27', instruments: 12 };

describe('HowWeKnow', () => {
  it('has the three entries in order: Source, Review, Version', () => {
    const html = r(h(HowWeKnowEntries, { facts }));
    const at = ['>Source<', '>Review<', '>Version<'].map((s) => html.indexOf(s));
    expect(at.every((i) => i > 0)).toBe(true);
    expect([...at].sort((a, b) => a - b)).toEqual(at);
  });
  it('carries the hub sentences and the draft label', () => {
    const html = r(h(HowWeKnowEntries, { facts }));
    expect(html).toContain('Each duty in the Obligation Graph points to the provision it comes from');
    expect(html).toContain('written with help from software and not yet checked by a person');
    expect(html).toContain('Draft – not yet reviewed');
    expect(HOW_ITEMS.map((i) => i.id)).toEqual(expect.arrayContaining(['sources', 'review']));
  });
  it('says plainly that most items are drafts, in the assessment sentence', () => {
    const html = r(h(HowWeKnowEntries, { facts }));
    expect(html).toContain('Because the graph is still drafted, expect');
    expect(html).toContain('on most of them.');
  });
  it('reads version, date and count from the snapshot data', () => {
    expect(versionLine(facts)).toBe('Graph version 2026.11.0, as of 27 Nov 2026.');
    expect(r(h(HowWeKnowEntries, { facts }))).toContain('12 laws and standards.');
    const real = graphFacts();
    expect(real.version).not.toBe('');
    expect(versionLine(real)).toContain(real.version);
  });
  it('shows the existing missing-graph note when the snapshot is missing', () => {
    const html = r(h(HowWeKnowEntries, { facts: { version: '', asOf: '', instruments: 0 } }));
    expect(html).toContain(GRAPH_MISSING_TEXT);
    expect(html).not.toContain('Graph version');
  });
  it('is a section with the anchor how-we-know, plain or numbered', () => {
    for (const plain of [false, true]) {
      const html = r(h(HowWeKnow, { plain, facts }));
      expect(html.match(/id="how-we-know"/g)).toHaveLength(1);
      expect(html).toContain('How we know');
    }
  });
  it('invents no number beyond the facts passed in', () => {
    const text = r(h(HowWeKnowEntries, { facts })).replace(/<[^>]+>/g, ' ');
    const hub = HOW_ITEMS.map((i) => i.body).join(' ');
    const nums = (text.match(/\d+/g) ?? []).filter((n) => !['2026', '11', '27', '12', '0'].includes(n));
    for (const n of nums) expect(hub).toContain(n);
  });
});
