import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { LIVE_PATHS, liveNav } from '../../../data/nav';
import { STATIC_PAGES } from '../../../data/routes';
import { PRICING, fmtEur } from '../../../data/site';
import Api from '../Api';
import Assessment from '../Assessment';
import Pricing, { priceRows } from '../Pricing';
import TrustKit from '../TrustKit';
import { Enquire } from '../parts';

const pages = { Assessment, TrustKit, Api, Pricing };

describe('company pages', () => {
  for (const [name, C] of Object.entries(pages)) {
    it(`${name} renders one h1 and no empty buttons or links without contact settings`, () => {
      const html = renderToStaticMarkup(h(C));
      expect(html.match(/<h1/g)).toHaveLength(1);
      expect(html).not.toMatch(/<a[^>]*>\s*<\/a>/);
      expect((html.match(/btn-primary/g) ?? []).length).toBeLessThanOrEqual(1);
    expect(html).not.toMatch(/<a href="(?:https?:|mailto:)[^"]*" class="btn btn-primary"/); // only the hero in-page link may be solid
      expect(html).not.toContain('Enquiries');
      expect(html).not.toContain('Get in touch');
      expect(html).not.toContain('!');
    });
  }
  it('Assessment says it is not legal advice and makes no certification claim', () => {
    const html = renderToStaticMarkup(h(Assessment));
    expect(html).toContain('not legal advice');
    expect(html).toContain('qualified lawyer');
    expect(html).not.toMatch(/guarantee|accredit|partner law firm|we examine|gap list/i);
    expect(html).toContain('not a legal opinion');
  });
  it('TrustKit says the kit is planned and mentions the import file', () => {
    const html = renderToStaticMarkup(h(TrustKit));
    expect(html).toContain('planned');
    expect(html).toContain('trust-kit-import.json');
  });
});

describe('pricing', () => {
  it('reads every price from PRICING', () => {
    const html = renderToStaticMarkup(h(Pricing));
    expect(html).toContain(fmtEur(PRICING.assessmentFrom));
    expect(html).toContain(fmtEur(PRICING.trustKitReadinessFrom));
    expect(html).toContain(fmtEur(PRICING.trustKitKeepCurrentMonthly));
    expect(html).toContain('On request');
  });
  it('follows changed prices', () => {
    const rows = priceRows({ assessmentFrom: 1, trustKitReadinessFrom: 2, trustKitKeepCurrentMonthly: 3, api: 4 });
    expect(rows.map((r) => r.price)).toEqual(['€1', '€2', '€3', '€4']);
  });
});

describe('Enquire', () => {
  it('shows the button when contact is possible', () => {
    const html = renderToStaticMarkup(h(Enquire, { subject: 's', label: 'Go', event: 'e', canContact: true }));
    expect(html).toContain('Get in touch');
  });
  it('renders nothing when there is no contact route and no newsletter', () => {
    expect(renderToStaticMarkup(h(Enquire, { subject: 's', label: 'Go', event: 'e', canContact: false, showNewsletter: false }))).toBe('');
  });
  it('shows the newsletter link only when asked', () => {
    expect(renderToStaticMarkup(h(Enquire, { subject: 's', label: 'Go', event: 'e', canContact: false, showNewsletter: false }))).not.toContain('What changed');
  });
});

describe('company routes', () => {
  const paths = ['/for-companies', '/services/assessment', '/trust-kit', '/api', '/pricing'];
  it('are in the nav group, live paths and static pages', () => {
    expect(liveNav('companies').map((n) => n.path)).toEqual(paths);
    for (const p of paths) {
      expect(LIVE_PATHS).toContain(p);
      const r = STATIC_PAGES.find((s) => s.path === p);
      expect(r?.title).toBeTruthy();
      expect(r?.description.length).toBeGreaterThan(40);
    }
  });
});

describe('Services dispatch', () => {
  it('shows the assessment only for "assessment"', async () => {
    const { servicePage } = await import('../Services');
    expect(servicePage('assessment')).toBe('assessment');
    expect(servicePage(undefined)).toBe('notfound');
    expect(servicePage('other')).toBe('notfound');
  });
});

describe('/services', () => {
  it('has no page of its own, so it gets the 404 metadata', async () => {
    const { routeMeta } = await import('../../../data/routes');
    expect(routeMeta('/services').title).toBe('Page not found');
    expect(routeMeta('/services/assessment').title).toContain('assessment');
  });
});
