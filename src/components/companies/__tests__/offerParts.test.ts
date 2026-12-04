import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { getDemo } from '../viz/useDemo';
import { AppliesToEveryPrice, INSTRUMENT_COLUMNS, InstrumentTable, LayeredStory, PRICE_CAVEATS, paragraphs } from '../OfferParts';
import { STORY } from '../../../data/companies/assessment';
import { FOUNDING_PRICE_NOTE, PAYMENT_NOTE, VAT_NOTE } from '../../../data/site';

const r = (el: Parameters<typeof renderToStaticMarkup>[0]) => renderToStaticMarkup(el);

describe('offer parts', () => {
  it('splits rich text at blank lines without changing a word', () => {
    const ps = paragraphs('One.\n\nTwo **b**.\n\n\nThree.');
    expect(ps).toEqual(['One.', 'Two **b**.', 'Three.']);
  });

  it('the price line holds every caveat sentence in full', () => {
    const html = r(h(AppliesToEveryPrice));
    expect(html).toContain('Applies to every price');
    for (const s of [FOUNDING_PRICE_NOTE, PAYMENT_NOTE]) expect(html.replace(/&#x27;/g, "'")).toContain(s);
    expect(html).toContain('Prices exclude VAT');
    expect(PRICE_CAVEATS.join(' ')).toContain(VAT_NOTE.slice(1));
  });

  it('the instrument table has one set of columns and one row per instrument', () => {
    const demo = getDemo();
    const html = r(h(InstrumentTable, { demo, caption: 'x' }));
    for (const c of Object.values(INSTRUMENT_COLUMNS)) expect(html).toContain(`>${c}<`);
    expect((html.match(/<tbody>.*<\/tbody>/s)?.[0].match(/<tr>/g) ?? []).length).toBe(demo.coverage.length);
  });

  it('the layered story keeps its label, shows the first chapter and keeps every other chapter in the DOM', () => {
    const html = r(h(LayeredStory, { story: STORY, shown: 1 }));
    expect(html).toContain('Illustrative example – fictional company');
    for (const c of STORY.chapters) expect(html).toContain(c.label);
    expect((html.match(/<details/g) ?? []).length).toBe(STORY.chapters.length - 1);
  });
});
