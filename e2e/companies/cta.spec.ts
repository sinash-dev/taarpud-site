import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { BASE, COMPANY_PAGES, gotoPage, manifestPaths, normalisePath } from './helpers';

/*
 * FORM_URL and CONTACT_EMAIL are both empty in src/data/site.ts, so today every page shows its
 * fallback links. The rules below hold in that state; the href rule also covers a configured contact
 * (https, or mailto with a subject). Unit tests cover configured contacts.
 */
for (const pg of COMPANY_PAGES) {
  test(`CTAs on /${pg.path}: no mailto, no primary button, valid hrefs, internal links resolve`, async ({ page }) => {
    await gotoPage(page, pg.path);
    const site = readFileSync('src/data/site.ts', 'utf8');
    const noContact = /FORM_URL: string = ''/.test(site) && /CONTACT_EMAIL: string = '([^']*\.example)?'/.test(site);
    const primary = await page.locator('main .btn-primary').count();
    if (noContact) {
      expect(await page.locator('a[href^="mailto:"]').count(), 'mailto links in fallback state').toBe(0);
      // The hero in-page link is the one solid button while there is no contact route.
      expect(primary, 'btn-primary elements').toBeLessThanOrEqual(1);
      expect(await page.locator('main .btn-primary[target], main a.btn-primary[href^="http"]').count(), 'solid external or contact buttons').toBe(0);
      await expect(page.getByText('Our contact link is not open yet.')).toHaveCount(1);
    } else {
      expect(primary, 'contact buttons when a contact is set').toBeGreaterThan(0);
    }

    const buttons = page.locator('main a.btn');
    const n = await buttons.count();
    expect(n, 'a.btn links in main').toBeGreaterThan(0);
    const routes = manifestPaths();
    const internal = new Set<string>();
    const anchors = new Set<string>();
    for (let i = 0; i < n; i++) {
      const href = (await buttons.nth(i).getAttribute('href')) ?? '';
      expect(href.length, `empty href on ${await buttons.nth(i).innerText()}`).toBeGreaterThan(0);
      if (href.startsWith('#')) {
        anchors.add(href.slice(1));
      } else if (href.startsWith(BASE) || href.startsWith('/')) {
        internal.add(href);
      } else if (href.startsWith('mailto:')) {
        expect(href, 'mailto must carry a subject').toMatch(/[?&]subject=[^&]+/);
      } else {
        expect(href, `external CTA must be https: ${href}`).toMatch(/^https:\/\//);
      }
    }
    for (const href of internal) {
      const path = normalisePath(href);
      expect(routes.has(path), `${href} is not a built route`).toBe(true);
      const res = await page.request.get(new URL(href, page.url()).toString());
      expect(res.status(), `${href} status`).toBe(200);
    }
    for (const id of anchors) {
      await expect(page.locator(`[id="${id}"]`), `anchor #${id}`).toHaveCount(1);
    }
  });
}
