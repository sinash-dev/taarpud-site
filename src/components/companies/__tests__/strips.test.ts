import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { STEPS } from '../../../data/companies/assessment';
import { OFFERS, OFFER_COLUMNS } from '../../../data/companies/hub';
import { HowWeKnowEntries } from '../HowWeKnow';
import { ProcessStrip, stripNodes } from '../ProcessStrip';
import { ProcessTimeline } from '../ProcessTimeline';
import { stepAnchor } from '../logic';

const r = (el: Parameters<typeof renderToStaticMarkup>[0]) => renderToStaticMarkup(el);

describe('ProcessStrip', () => {
  it('has one node per step, in order, each linking to the step anchor', () => {
    const nodes = stripNodes(STEPS, 'proc');
    expect(nodes.map((n) => n.id)).toEqual(STEPS.map((s) => s.id));
    expect(nodes.map((n) => n.who)).toEqual(STEPS.map((s) => s.who));
    const html = r(h(ProcessStrip, { steps: STEPS, idPrefix: 'proc', label: 'Steps, overview' }));
    for (const s of STEPS) {
      expect(html).toContain(`href="#${stepAnchor('proc', s.id)}"`);
      expect(html).toContain(s.title.replace(/'/g, '&#x27;'));
    }
    expect(html).toContain('pth--seq');
    expect(html).toContain('pth--h');
    expect(html).toContain('aria-label="Steps, overview"');
  });
  it('shows who does each step as a word, not only an icon', () => {
    const html = r(h(ProcessStrip, { steps: STEPS, idPrefix: 'proc', label: 'x' }));
    for (const w of new Set(STEPS.map((s) => ({ you: 'You', us: 'Us', together: 'Together' })[s.who]))) expect(html).toContain(`${w}</span>`);
  });
  it('takes a meta line per step (the trust kit puts its group name there)', () => {
    const html = r(h(ProcessStrip, { steps: STEPS.slice(0, 2), idPrefix: 'x', label: 'x', meta: (n) => (n === 0 ? 'Set up' : 'Answer') }));
    expect(html).toContain('Set up');
    expect(html).toContain('Answer');
  });
  it('replaces the old overview list in the timeline: one strip, the list below it unchanged', () => {
    const html = r(h(ProcessTimeline, { steps: STEPS, idPrefix: 'proc', label: 'Process steps' }));
    expect(html).not.toContain('fc-overview');
    expect(html.match(/pth--seq/g)).toHaveLength(1);
    expect(html).toContain('aria-label="Process steps, overview"');
    expect(html.match(/class="fc-step"/g)).toHaveLength(STEPS.length);
  });
  it('is left out when overview is off (a short group)', () => {
    const html = r(h(ProcessTimeline, { steps: STEPS, overview: false }));
    expect(html).not.toContain('pth--seq');
  });
});

describe('HowWeKnow ladder', () => {
  it('adds the three review levels as a ladder, with no level marked as current', () => {
    const html = r(h(HowWeKnowEntries, { facts: { version: '2026.11.0', asOf: '2026-11-27', instruments: 12 } }));
    for (const l of ['Draft', 'Human reviewed', 'Expert verified']) expect(html).toContain(`<b class="rvl-name">${l}</b>`);
    expect(html).not.toContain('rvl-li--now');
    expect(html).not.toContain('(current level)');
  });
});
