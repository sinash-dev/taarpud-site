import { describe, expect, it } from 'vitest';
import { ROUTES } from '../../data/routes';
import { headTags, routeUrl } from '../seo';

describe('head tags', () => {
  for (const r of ROUTES) {
    it(`${r.path}: own canonical and a hreflang pair`, () => {
      const head = headTags(r).join('\n');
      expect(head).toContain(`<link rel="canonical" href="${routeUrl(r.path)}" />`);
      const twin = ROUTES.find((o) => o.page === r.page && o.lang !== r.lang)!;
      expect(head).toContain(`hreflang="${r.lang}" href="${routeUrl(r.path)}"`);
      expect(head).toContain(`hreflang="${twin.lang}" href="${routeUrl(twin.path)}"`);
      expect(head).toContain('hreflang="x-default"');
    });
  }
});
