import { expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { routes } from '../routes';

export const BASE = process.env.E2E_BASE ?? '/ai-risk-observatory/';

export interface CompanyPage {
  path: string;
  name: string;
  faqMin: number;
  steps: boolean;
  samples: boolean;
}

/** The five "For companies" pages. The hub has no process steps and no samples. */
export const COMPANY_PAGES: CompanyPage[] = [
  { path: 'for-companies/', name: 'hub', faqMin: 10, steps: false, samples: false },
  { path: 'services/assessment/', name: 'assessment', faqMin: 15, steps: true, samples: true },
  { path: 'trust-kit/', name: 'trust-kit', faqMin: 18, steps: true, samples: true },
  { path: 'api/', name: 'api', faqMin: 15, steps: true, samples: true },
  { path: 'pricing/', name: 'pricing', faqMin: 12, steps: true, samples: true },
];

export const SIZES = [360, 768, 1280] as const;

/** Console and page errors, minus the analytics script, which is blocked offline. */
export function watchErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('console', (m) => {
    if (m.type() === 'error' && !/goatcounter|gc\.zgo\.at/.test(m.text())) errors.push(`console: ${m.text()}`);
  });
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  return errors;
}

/** Route paths from the build manifest, normalised to "/x/" form with no base. */
export function manifestPaths(): Set<string> {
  return new Set(routes().map((r) => normalisePath(r.path)));
}

export function normalisePath(p: string): string {
  const bare = p.split('#')[0].split('?')[0];
  const noBase = bare.startsWith(BASE) ? '/' + bare.slice(BASE.length) : bare;
  const withSlash = noBase.startsWith('/') ? noBase : '/' + noBase;
  return withSlash.endsWith('/') ? withSlash : withSlash + '/';
}

/** Bottom edge of the sticky site header, in CSS pixels from the viewport top. */
export async function headerBottom(page: Page): Promise<number> {
  return page.evaluate(() => {
    const h = document.querySelector('header');
    return h ? h.getBoundingClientRect().bottom : 0;
  });
}

/** Asserts an element's top sits below the sticky header and inside the viewport. */
export async function expectInView(page: Page, locator: import('@playwright/test').Locator) {
  await expect.poll(async () => {
    const top = await locator.evaluate((el) => el.getBoundingClientRect().top);
    const hb = await headerBottom(page);
    const vh = await page.evaluate(() => window.innerHeight);
    return top >= hb - 2 && top < vh;
  }, { message: 'element top is not below the header and inside the viewport' }).toBe(true);
}

export async function gotoPage(page: Page, path: string, scheme: 'light' | 'dark' = 'light') {
  await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' });
  await page.goto(BASE + path);
  await expect(page.locator('h1').first()).toBeVisible();
}

export async function axeSerious(page: Page): Promise<string[]> {
  const axe = await new AxeBuilder({ page }).disableRules(['color-contrast-enhanced']).analyze();
  return axe.violations
    .filter((v) => v.impact === 'serious' || v.impact === 'critical')
    .map((v) => `${v.id}: ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' | ')}`);
}

/** Clicks every "Open all" control on the page (the shared Disclosure toggle). Each click flips its label, so re-query each time. */
export async function expandAll(page: Page) {
  const buttons = page.locator('button.fc-expand', { hasText: /^Open all/ });
  for (let guard = 0; guard < 10 && (await buttons.count()) > 0; guard++) {
    await buttons.first().click();
    await page.waitForTimeout(200); // the label follows the toggle events
  }
}
