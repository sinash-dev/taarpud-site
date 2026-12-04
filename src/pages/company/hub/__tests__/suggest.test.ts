import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { JourneyDiagram, JOURNEY_STAGES } from '../../../../components/companies/viz/JourneyDiagram';
import { COMPARISON, NEEDS, OFFERS, YES_NO, ALL_ANSWERS, decide, type Answers } from '../../../../data/companies/hub';
import { ChooserResult } from '../../Hub';
import { CompareOffers, splitStatus } from '../CompareOffers';
import { SUGGESTED_LABEL, suggestedStage } from '../suggest';

const text = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
const diagram = (a: Partial<Answers>) => renderToStaticMarkup(h(JourneyDiagram, { current: suggestedStage(a), currentLabel: SUGGESTED_LABEL }));
/** The text of the one outlined block. */
const outlined = (html: string) => {
  const m = [...html.matchAll(/<(li|div) class="(?:fcv-j-step|fcv-j-layer)[^"]*fcv-j-current[^"]*"[^>]*>([\s\S]*?)<\/\1>/g)];
  return m.map((x) => text(x[2]));
};

describe('V-08: the outlined stage', () => {
  it('names nothing before all three answers', () => {
    const partials: Partial<Answers>[] = [{}, { need: 'rules' }, { sellsB2B: 'yes' }, { multi: 'no' }, { need: 'data', sellsB2B: 'no' }, { need: 'prove', multi: 'yes' }, { sellsB2B: 'no', multi: 'yes' }];
    for (const a of partials) {
      const html = diagram(a);
      expect(html).not.toContain(SUGGESTED_LABEL);
      expect(html).not.toContain('fcv-j-current');
    }
  });

  for (const need of NEEDS) for (const sellsB2B of YES_NO) for (const multi of YES_NO) {
    const a: Answers = { need, sellsB2B, multi };
    it(`${need} / ${sellsB2B} / ${multi}: one outlined block, the one the result text names`, () => {
      const html = diagram(a);
      const hits = outlined(html);
      expect(hits).toHaveLength(1);
      expect(hits[0]).toContain(SUGGESTED_LABEL);
      expect(html.split(SUGGESTED_LABEL)).toHaveLength(2);
      const offer = OFFERS[decide(a).offer];
      // the result text names the offer; the outlined block names the same offer
      expect(text(renderToStaticMarkup(h(ChooserResult, { answers: a })))).toContain(offer.name);
      const blockName = hits[0].includes('Obligation Graph API') ? 'Obligation Graph API' : JOURNEY_STAGES.find((s) => hits[0].includes(s.offer))?.offer;
      expect(offer.name).toContain(blockName);
    });
  }

  it('covers all 12 combinations and all three offers', () => {
    expect(ALL_ANSWERS).toHaveLength(12);
    expect(new Set(ALL_ANSWERS.map((a) => suggestedStage(a))).size).toBe(3);
  });
});

describe('V-08: status words in the comparison table', () => {
  const html = renderToStaticMarkup(h(CompareOffers, { table: COMPARISON }));
  it('splits the availability cells into word and rest', () => {
    expect(splitStatus('**Available now.**')).toEqual({ word: 'Available now', tone: 'now', rest: '' });
    expect(splitStatus('**Early access.** Design partners and pilot partners are onboarded personally.')).toMatchObject({ word: 'Early access', tone: 'next' });
    expect(splitStatus('Not a status cell')).toBeNull();
  });
  it('keeps every cell text and shows the three words with a mark', () => {
    const t = text(html);
    for (const r of COMPARISON.rows) for (const c of r.cells) {
      const plain = c.replace(/\*\*/g, '').replace(/\.$/, '');
      expect(t.replace(/\s+/g, ' ')).toContain(plain.split(/(?<=\.)\s/)[0].replace(/\.$/, ''));
    }
    expect(html.match(/ui-status-word">Available now</g)).toHaveLength(1);
    expect(html.match(/ui-status-word">Early access</g)).toHaveLength(2);
    expect(html).toContain('Design partners and pilot partners are onboarded personally.');
  });
});
