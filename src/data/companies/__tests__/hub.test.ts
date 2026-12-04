import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { STATIC_PAGES } from '../../routes';
import Hub, { Chooser, ChooserResult } from '../../../pages/company/Hub';
import { stripRich } from '../../../components/companies';
import * as C from '../hub';
import { ASSESSMENT_PRICE_FROM, TRUSTKIT_MONTHLY_PRICE, TRUSTKIT_PACK_PRICE, fmtEur } from '../../site';
import { ALL_ANSWERS, COMPARISON, FAQ, HERO, HOW_ITEMS, JOURNEY_STAGES, OFFERS, PROBLEM, TOC, decide, isComplete } from '../hub';

const internalLinks = (s: string) => [...s.matchAll(/\]\((\/[^)\s#]*)/g)].map((m) => m[1]);
const strings = (v: unknown): string[] => (typeof v === 'string' ? [v] : Array.isArray(v) ? v.flatMap(strings) : v && typeof v === 'object' ? Object.values(v).flatMap(strings) : []);
const allCopy = () => strings({ ...C, decide: undefined }).concat(ALL_ANSWERS.map((a) => JSON.stringify(decide(a))));

describe('decide: every answer combination', () => {
  it('covers 12 combinations', () => {
    expect(ALL_ANSWERS).toHaveLength(12);
    expect(new Set(ALL_ANSWERS.map((a) => JSON.stringify(a))).size).toBe(12);
  });

  for (const a of ALL_ANSWERS) {
    const name = `${a.need} / sells to businesses: ${a.sellsB2B} / several countries: ${a.multi}`;
    it(`${name}: one known offer, a reason that reflects every answer, honest secondary`, () => {
      const r = decide(a);
      expect(Object.keys(OFFERS)).toContain(r.offer);
      expect(r.reason.length).toBeGreaterThan(120);
      expect(r.reason.length).toBeLessThan(560);
      // the reason names each of the three answers
      expect(r.reason).toContain({ rules: 'know which rules apply', prove: 'prove compliance to your customers', data: 'rules data into your own product' }[a.need]);
      expect(r.reason).toContain(a.sellsB2B === 'yes' ? 'You sell AI to other businesses' : 'You do not sell AI to other businesses');
      expect(r.reason).toContain(a.multi === 'yes' ? 'more than one country' : 'in one country');
      // the data need always leads to the API, the others never do
      expect(r.offer === 'api').toBe(a.need === 'data');
      // the Trust Kit leads only for a vendor who sells to businesses and needs proof
      expect(r.offer === 'trust-kit').toBe(a.need === 'prove' && a.sellsB2B === 'yes');
      if (r.secondary) {
        expect(r.secondary.offer).not.toBe(r.offer);
        expect(Object.keys(OFFERS)).toContain(r.secondary.offer);
        expect(r.secondary.reason.length).toBeGreaterThan(40);
        expect(r.secondary.reason).not.toMatch(/!/);
      }
      expect(r.reason).not.toMatch(/!|undefined|null|NaN/);
      // pure: same answers, same result
      expect(decide({ ...a })).toEqual(r);
    });
  }

  it('does not send a company without business customers to the Trust Kit first', () => {
    for (const multi of ['yes', 'no'] as const) expect(decide({ need: 'prove', sellsB2B: 'no', multi }).offer).toBe('assessment');
  });
  it('suggests the Trust Kit as a later step for a company that needs rules and sells to businesses', () => {
    expect(decide({ need: 'rules', sellsB2B: 'yes', multi: 'yes' }).secondary?.offer).toBe('trust-kit');
    expect(decide({ need: 'rules', sellsB2B: 'no', multi: 'yes' }).secondary).toBeNull();
  });
  it('gives different reasons for different answers', () => {
    expect(new Set(ALL_ANSWERS.map((a) => decide(a).reason)).size).toBe(12);
  });
});

describe('flipping one answer', () => {
  it('always changes the reason', () => {
    for (const a of ALL_ANSWERS) {
      const flips = [{ ...a, need: a.need === 'rules' ? 'prove' : 'rules' }, { ...a, sellsB2B: a.sellsB2B === 'yes' ? 'no' : 'yes' }, { ...a, multi: a.multi === 'yes' ? 'no' : 'yes' }] as typeof ALL_ANSWERS;
      for (const f of flips) expect(decide(f).reason).not.toBe(decide(a).reason);
    }
  });
});

describe('isComplete', () => {
  it('needs all three answers', () => {
    expect(isComplete({})).toBe(false);
    expect(isComplete({ need: 'rules', sellsB2B: 'yes' })).toBe(false);
    expect(isComplete({ need: 'rules', sellsB2B: 'yes', multi: 'no' })).toBe(true);
  });
});

describe('offers and availability', () => {
  it('state availability per offer, and the assessment is the only one available now', () => {
    expect(OFFERS.assessment.availability).toBe('now');
    expect(OFFERS['trust-kit'].availability).toBe('early');
    expect(OFFERS.api.availability).toBe('early');
  });
  it('the comparison table has an availability row and one column per offer', () => {
    expect(COMPARISON.columns).toHaveLength(3);
    const row = COMPARISON.rows.find((r) => r.id === 'availability');
    expect(row?.cells).toHaveLength(3);
    expect(row?.cells[0]).toContain('Available now');
    expect(row?.cells[1]).toContain('Early access');
    expect(row?.cells[2]).toContain('Early access');
    for (const r of COMPARISON.rows) expect(r.cells).toHaveLength(3);
    expect(COMPARISON.rows.map((r) => r.label)).toEqual(['Who it is for', 'What you get', 'How it is delivered', 'How long it takes', 'Availability', 'Price from']);
  });
});

describe('content', () => {
  it('has at least 10 FAQ entries with unique slug ids and 2 to 6 sentences each', () => {
    expect(FAQ.length).toBeGreaterThanOrEqual(10);
    const ids = FAQ.map((f) => f.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id).toMatch(/^[a-z0-9-]+$/);
    for (const f of FAQ) {
      const n = stripRich(f.a).split(/(?<=[.?])\s+/).filter(Boolean).length;
      expect(n, f.id).toBeGreaterThanOrEqual(2);
      expect(n, f.id).toBeLessThanOrEqual(6);
    }
  });
  it('covers the questions the brief asks for', () => {
    const q = FAQ.map((f) => f.q).join(' ').toLowerCase();
    for (const w of ['who is behind', 'current', 'confidential', 'combine', 'first']) expect(q).toContain(w);
  });
  it('has a section for every toc entry and a chooser id', () => {
    expect(TOC.map((t) => t.id)).toContain('chooser');
    expect(new Set(TOC.map((t) => t.id)).size).toBe(TOC.length);
  });
  it('has a paragraph for each of the four journey stages and three problem cards', () => {
    expect(JOURNEY_STAGES.map((s) => s.id)).toEqual(['learn', 'assess', 'prove', 'stay']);
    expect(PROBLEM).toHaveLength(3);
    expect(HOW_ITEMS.length).toBeGreaterThanOrEqual(3);
  });
  it('every internal link resolves to a known page', () => {
    const known = new Set([...STATIC_PAGES.map((p) => p.path), '/classify', '/register', '/crosswalk', '/changes', '/rules', '/about']);
    const links = [...allCopy().flatMap(internalLinks), ...Object.values(C.JOURNEY_HREFS), ...Object.values(OFFERS).map((o) => o.to), HERO.secondary?.to ?? ''].filter((l) => l && !l.startsWith('#'));
    expect(links.length).toBeGreaterThan(8);
    for (const l of links) expect(known.has(l), l).toBe(true);
  });
  it('has no exclamation marks, no years, no hard-coded rule facts', () => {
    const copy = allCopy().join('\n');
    expect(copy).not.toContain('!');
    expect(copy).not.toMatch(/\b(19|20)\d\d\b/);
    expect(copy).not.toMatch(/\bArticle\s+\d|\bArt\.\s*\d/i);
  });
  it('makes no certification, customer or guarantee claims', () => {
    const copy = allCopy().join('\n');
    expect(copy).not.toMatch(/guarantee|accredit|testimonial|our customers include/i);
  });
  it('uses the fixed terms and subjects', () => {
    expect(HERO.primary?.subject).toBe('Question about your offers');
    expect(HERO.primary?.label).toBe('Ask us which offer fits');
    expect(OFFERS.assessment.name).toBe('Cross-market Applicability Assessment');
    expect(OFFERS['trust-kit'].name).toBe('AI Trust Kit');
    expect(OFFERS.api.name).toBe('Obligation Graph API');
  });
  it('has at most one em dash per paragraph', () => {
    for (const s of allCopy()) for (const p of s.split(/\n\s*\n/)) expect((p.match(/—/g) ?? []).length).toBeLessThanOrEqual(1);
  });
});

describe('Hub page', () => {
  const html = renderToStaticMarkup(h(Hub));
  it('renders one h1, no heading skips, and no forbidden words', () => {
    expect(html.match(/<h1/g)).toHaveLength(1);
    const levels = [...html.matchAll(/<h([1-6])[\s>]/g)].map((m) => Number(m[1]));
    for (let i = 1; i < levels.length; i++) expect(levels[i] - levels[i - 1], `heading ${i}`).toBeLessThanOrEqual(1);
    expect(html).not.toMatch(/\b(null|undefined|NaN)\b/);
    expect(html).not.toContain('!');
    expect(html).not.toContain('btn-primary');
    expect(html).not.toContain('Get in touch');
    expect(html).not.toContain('Enquiries');
    expect(html).not.toMatch(/<a[^>]*>\s*<\/a>/);
    expect(html).not.toContain('mailto:');
  });
  it('has the chooser section with three fieldsets, native radios and a polite live region', () => {
    expect(html).toContain('<section id="chooser"');
    expect(html.match(/<fieldset/g)).toHaveLength(3);
    expect(html.match(/<legend>/g)).toHaveLength(3);
    expect(html.match(/type="radio"/g)).toHaveLength(7);
    expect(html).toContain('aria-live="polite"');
    // nothing is answered at first, so no result yet
    expect(html).not.toContain('fp-hub-res ');
  });
  it('shows the three offers with availability, the journey figure, the faq and the not-legal-advice note', () => {
    expect(html).toContain('Available now');
    expect(html).toContain('Early access');
    expect(html).toContain('fcv-journey');
    expect(html).toContain('not legal advice');
    expect(html).toContain('qualified lawyer');
    expect(html).toContain('id="faq"');
  });
  it('without a contact route shows fallback links and no contact button', () => {
    expect(html).toContain('Cross-market assessment');
    expect(html).not.toContain('cta-hub-');
  });
});

describe('Chooser states', () => {
  it('shows one quiet line with the count before completion, and the result after', () => {
    const h0 = renderToStaticMarkup(h(Chooser, { initial: { need: 'rules' } }));
    expect(h0).toContain('1 of 3 questions answered');
    expect(h0).not.toContain('fp-hub-res');
    expect(h0).toContain('checked');
    const h1 = renderToStaticMarkup(h(Chooser, { initial: { need: 'rules', sellsB2B: 'yes', multi: 'yes' } }));
    expect(h1).toContain('fp-hub-res');
    expect(h1).not.toContain('questions answered');
  });
});

describe('ChooserResult', () => {
  for (const a of ALL_ANSWERS) {
    it(`renders ${a.need}/${a.sellsB2B}/${a.multi} with the offer name, availability, reason and a link to the page`, () => {
      const html = renderToStaticMarkup(h(ChooserResult, { answers: a }));
      const r = decide(a);
      expect(html).toContain(OFFERS[r.offer].name);
      expect(html).toContain(OFFERS[r.offer].availability === 'now' ? 'Available now' : 'Early access');
      expect(html).toContain(r.reason);
      expect(html).toContain(OFFERS[r.offer].to.replace(/^\//, '') + '/');
      expect(html).not.toContain('!');
      if (r.secondary) expect(html).toContain(OFFERS[r.secondary.offer].name);
      else expect(html).not.toContain('Also worth a look');
    });
  }
});

describe('offer columns, shared price line, common group (O-02, O-04, O-05)', () => {
  const html = renderToStaticMarkup(h(Hub));
  it('puts the offers first, with three columns that carry status, price and three inclusions', () => {
    expect(TOC.map((t) => t.id).slice(0, 3)).toEqual(['offers', 'chooser', 'compare']);
    expect(C.OFFER_COLUMNS).toHaveLength(3);
    expect(html.indexOf('id="offers"')).toBeLessThan(html.indexOf('id="chooser"'));
    expect(html.match(/class="fp-hub-col"/g)).toHaveLength(3);
    for (const c of C.OFFER_COLUMNS) {
      expect(c.includes).toHaveLength(3);
      expect(html).toContain(OFFERS[c.id].name);
      expect(html).toContain(c.price.value);
    }
  });
  it('reads the prices from site.ts', () => {
    expect(C.OFFER_COLUMNS[0].price.value).toBe(`From ${fmtEur(ASSESSMENT_PRICE_FROM)}`);
    expect(C.OFFER_COLUMNS[1].price.value).toBe(`From ${fmtEur(TRUSTKIT_PACK_PRICE)}`);
    expect(C.OFFER_COLUMNS[1].price.note).toContain(fmtEur(TRUSTKIT_MONTHLY_PRICE));
  });
  it('has the "Applies to every price" line with the full sentences, and keeps the table note', () => {
    expect(html).toContain('Applies to every price.');
    const note = C.COMPARE_NOTE.replace(/'/g, '&#x27;');
    expect(html.split(note).length - 1).toBeGreaterThanOrEqual(2);
  });
  it('groups common questions as links to existing answers, with none removed', () => {
    expect(html).toContain('id="common-to-all-offers"');
    for (const id of C.COMMON_FAQ_IDS) {
      expect(FAQ.map((f) => f.id)).toContain(id);
      expect(html).toContain(`href="#faq-${id}"`);
    }
    expect(FAQ).toHaveLength(14);
  });
  it('names price and link in every chooser result', () => {
    for (const a of ALL_ANSWERS) {
      const r = renderToStaticMarkup(h(ChooserResult, { answers: a }));
      expect(r).toContain(C.offerPrice(decide(a).offer).value);
      expect(r).toContain('fp-hub-res-price');
    }
  });
  it('keeps every old anchor', () => {
    for (const id of ['problem', 'journey', 'chooser', 'compare', 'how-we-work', 'faq', 'cta']) expect(html, id).toContain(`id="${id}"`);
  });
});
