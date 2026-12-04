import { readFileSync } from 'node:fs';
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { STATIC_PAGES } from '../../routes';
import { API_ANNUAL_RANGE, API_PILOT_PRICE_FROM, PRICING, fmtEur } from '../../site';
import Pricing, { priceRows } from '../../../pages/company/Pricing';
import { COMPARE, CTA, FAQ, MOVES_SECTION, PAYMENT_SECTION, PILOT_SECTION, QUOTE_SECTION, START_SECTION, TOC, priceCards } from '../pricing';

const html = renderToStaticMarkup(h(Pricing));
const source = readFileSync(new URL('../pricing.ts', import.meta.url), 'utf8');

/** Every string in the content module, flattened. */
function strings(v: unknown, out: string[] = []): string[] {
  if (typeof v === 'string') out.push(v);
  else if (Array.isArray(v)) v.forEach((x) => strings(x, out));
  else if (v && typeof v === 'object') Object.values(v).forEach((x) => strings(x, out));
  return out;
}
const all = strings([priceCards(), COMPARE, START_SECTION, MOVES_SECTION, QUOTE_SECTION, PILOT_SECTION, PAYMENT_SECTION, FAQ, CTA, TOC]);

describe('pricing content', () => {
  it('has at least 12 FAQ items with unique ids and answers of 2 to 6 sentences', () => {
    expect(FAQ.length).toBeGreaterThanOrEqual(12);
    expect(new Set(FAQ.map((f) => f.id)).size).toBe(FAQ.length);
    for (const f of FAQ) {
      expect(f.q.trim().length).toBeGreaterThan(5);
      const sentences = f.a.split(/(?<=[.?])\s+(?=[A-Z[])/).length;
      expect(sentences, f.id).toBeGreaterThanOrEqual(2);
      expect(sentences, f.id).toBeLessThanOrEqual(6);
    }
  });
  it('covers the questions the brief asks for', () => {
    const ids = FAQ.map((f) => f.id).join(' ');
    for (const k of ['vat', 'discounts', 'combine', 'refunds', 'after-founding', 'currency', 'contracts', 'nda', 'small-start']) expect(ids).toContain(k);
  });
  it('fills every process step: who, what, prepare, duration, output', () => {
    for (const s of [...QUOTE_SECTION.steps, ...PILOT_SECTION.steps]) {
      expect(['you', 'us', 'together']).toContain(s.who);
      for (const k of ['title', 'what', 'prepare', 'duration', 'output', 'details'] as const) expect((s[k] ?? '').trim().length, `${s.id}.${k}`).toBeGreaterThan(3);
    }
    expect(QUOTE_SECTION.steps.length).toBeGreaterThanOrEqual(5);
    expect(PILOT_SECTION.steps.length).toBeGreaterThanOrEqual(5);
    for (const list of [QUOTE_SECTION.steps, PILOT_SECTION.steps]) expect(new Set(list.map((s) => s.id)).size).toBe(list.length);
  });
  it('every internal link resolves to a known page', () => {
    const known = new Set(STATIC_PAGES.map((p) => p.path));
    const links = [...all.join('\n').matchAll(/\]\((\/[^)\s]*)\)/g)].map((m) => m[1]).concat(
      START_SECTION.chooser.to, ...CTA.fallback.map((f) => f.to),
      ...priceCards().flatMap((c) => [c.secondary?.to ?? '/']),
    );
    expect(links.length).toBeGreaterThan(5);
    for (const l of links) expect(known.has(l.split('#')[0]), l).toBe(true);
  });
  it('has no exclamation marks and no years in the content file', () => {
    expect(all.join('\n')).not.toContain('!');
    expect(source).not.toMatch(/\b(19|20)\d\d\b/);
    expect(all.join('\n')).not.toMatch(/\b(null|undefined|NaN)\b/);
  });
  it('does not invent guarantees, certifications or customers', () => {
    expect(all.join('\n')).not.toMatch(/guarantee|accredit|certified by|our customers|testimonial|money-back|free trial|cancel anytime/i);
  });
  it('uses the shared terms and event names', () => {
    expect(CTA.event).toBe('pricing-band');
    expect(START_SECTION.ask.subject).toBe('Question about your offers');
    expect(START_SECTION.ask.label).toBe('Ask us which offer fits');
    const subjects = priceCards().map((c) => c.cta?.subject);
    expect(subjects).toEqual(['Assessment request', 'AI Trust Kit early access', 'Obligation Graph API access']);
    expect(priceCards().map((c) => c.cta?.event)).toEqual(['pricing-assessment', 'pricing-trustkit', 'pricing-api']);
  });
});

describe('pricing page', () => {
  it('renders one h1 and no heading-level skips', () => {
    expect(html.match(/<h1/g)).toHaveLength(1);
    const levels = [...html.matchAll(/<h([1-6])[\s>]/g)].map((m) => Number(m[1]));
    for (let i = 1; i < levels.length; i++) expect(levels[i] - levels[i - 1], `heading ${i}`).toBeLessThanOrEqual(1);
  });
  it('keeps the co-table: caption, 3 column headers, 4 body rows, "On request"', () => {
    const table = html.match(/<table class="co-table">[\s\S]*?<\/table>/)?.[0] ?? '';
    expect(table).toContain('<caption>Founding prices in euro</caption>');
    expect(table.match(/<th scope="col"/g)).toHaveLength(3);
    expect(table.match(/<tbody>[\s\S]*<\/tbody>/)?.[0].match(/<tr>/g)).toHaveLength(4);
    expect(table).toContain('On request');
    expect(html.match(/class="co-table"/g)).toHaveLength(1);
  });
  it('shows the pilot price and the annual range in the API row from the constants', () => {
    const api = priceRows().find((r) => r.id === 'api');
    expect(api?.price).toBe('On request');
    expect(api?.note).toContain(fmtEur(API_PILOT_PRICE_FROM));
    expect(api?.note).toContain(API_ANNUAL_RANGE);
  });
  it('shows every price from PRICING and the three cards', () => {
    expect(html).toContain(fmtEur(PRICING.assessmentFrom));
    expect(html).toContain(fmtEur(PRICING.trustKitReadinessFrom));
    expect(html).toContain(fmtEur(PRICING.trustKitKeepCurrentMonthly));
    expect(priceCards()).toHaveLength(3);
    expect(html.match(/class="card card-pad[^"]*fc-price/g)).toHaveLength(3);
  });
  it('links the decision guide to the hub chooser', () => {
    expect(html).toMatch(/href="[^"]*for-companies\/?#chooser"/);
    expect(html).toContain('Where should I start?');
  });
  it('marks both outlines as illustrative and carries the legal note', () => {
    expect(html.match(/Illustrative example/g)?.length).toBeGreaterThanOrEqual(2);
    expect(html).toContain('not legal advice');
    expect(html).toContain('qualified lawyer');
  });
  it('shows no dead button, no email link and no "Get in touch" without contact settings', () => {
    expect(html).not.toContain('mailto:');
    expect((html.match(/btn-primary/g) ?? []).length).toBeLessThanOrEqual(1);
    expect(html).not.toMatch(/<a href="(?:https?:|mailto:)[^"]*" class="btn btn-primary"/); // only the hero in-page link may be solid
    expect(html).not.toContain('Get in touch');
    expect(html).not.toContain('Enquiries');
    expect(html).not.toMatch(/<a[^>]*>\s*<\/a>/);
    expect(html).not.toContain('!');
  });
  it('puts the offers before the founding text and the payment text before the quote steps', () => {
    expect(TOC.map((t) => t.id).slice(0, 2)).toEqual(['offers', 'founding']);
    expect(html.indexOf('id="offers"')).toBeLessThan(html.indexOf('id="founding"'));
    expect(html.indexOf('id="payment"')).toBeLessThan(html.indexOf('id="quote"'));
  });
  it('has "Applies to every price" with the four facts, and one link line under the FAQ', () => {
    expect(html).toContain('Applies to every price');
    for (const t of ['Euro', 'VAT', 'Invoice']) expect(html).toContain(t);
    expect(html).toMatch(/href="[^"]*for-companies\/?#common-to-all-offers"/);
  });
  it('keeps every old anchor', () => {
    for (const id of ['founding', 'offers', 'compare', 'start', 'moves', 'quote', 'pilot', 'payment', 'faq']) expect(html, id).toContain(`id="${id}"`);
  });
  it('every section in the table of contents exists', () => {
    for (const t of TOC) expect(html, t.id).toContain(`id="${t.id}"`);
  });
});
