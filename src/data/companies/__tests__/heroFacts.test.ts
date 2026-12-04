import { describe, expect, it } from 'vitest';
import {
  API_ANNUAL_RANGE, API_PILOT_PRICE_FROM, ASSESSMENT_PRICE_FROM, ASSESSMENT_TYPICAL_DURATION, FOUNDING_PRICE_NOTE, TRUSTKIT_MONTHLY_PRICE,
  TRUSTKIT_PACK_PRICE, VAT_NOTE, fmtEur,
} from '../../site';
import { HERO as ASSESSMENT } from '../assessment';
import { HERO as TRUST } from '../trustKit';
import { HERO as API } from '../api';
import { HERO as PRICING } from '../pricing';
import { HERO as HUB } from '../hub';

const text = (f?: { label: string; value: string; note?: string }[]) => JSON.stringify(f ?? []);
const pages = { assessment: ASSESSMENT, trustKit: TRUST, api: API, pricing: PRICING };

describe('hero facts', () => {
  it.each(Object.entries(pages))('%s has 2 to 4 facts, a status and a price, and the founding and VAT sentences', (_n, hero) => {
    const f = hero.facts!;
    expect(f.length).toBeGreaterThanOrEqual(2);
    expect(f.length).toBeLessThanOrEqual(4);
    expect(f.some((x) => /available now|early access/i.test(`${x.value} ${x.note ?? ''}`))).toBe(true);
    expect(f.some((x) => /€|on request/i.test(x.value))).toBe(true);
    expect(hero.factsNote).toContain(FOUNDING_PRICE_NOTE);
    expect(hero.factsNote!.toLowerCase()).toContain(VAT_NOTE.toLowerCase());
  });
  it('values are built from the site constants', () => {
    expect(text(ASSESSMENT.facts)).toContain(fmtEur(ASSESSMENT_PRICE_FROM));
    expect(text(ASSESSMENT.facts).toLowerCase()).toContain(ASSESSMENT_TYPICAL_DURATION.split(' from ')[0]);
    expect(text(TRUST.facts)).toContain(fmtEur(TRUSTKIT_PACK_PRICE));
    expect(text(TRUST.facts)).toContain(fmtEur(TRUSTKIT_MONTHLY_PRICE));
    expect(text(API.facts)).toContain(fmtEur(API_PILOT_PRICE_FROM));
    expect(text(API.facts)).toContain(API_ANNUAL_RANGE);
    expect(text(API.facts)).toContain('On request');
    for (const c of [ASSESSMENT_PRICE_FROM, TRUSTKIT_PACK_PRICE, TRUSTKIT_MONTHLY_PRICE, API_PILOT_PRICE_FROM]) expect(text(PRICING.facts)).toContain(fmtEur(c));
    expect(text(PRICING.facts)).toContain(API_ANNUAL_RANGE);
  });
  it('states units on the pricing strip', () => {
    const t = text(PRICING.facts);
    for (const u of ['per system', 'one-off', 'per month', 'On request']) expect(t).toContain(u);
  });
  it('the hub has no facts', () => {
    expect(HUB.facts).toBeUndefined();
  });
});
