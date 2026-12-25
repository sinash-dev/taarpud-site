/** SHOW_GERMAN off (the default): no route, link, address or alternate in German. The shipped files: e2e/german.spec.ts. */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

beforeEach(() => {
  vi.stubEnv('VITE_SHOW_GERMAN', '');
  vi.resetModules();
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe('German is hidden', () => {
  it('has no German route, and a /de address is not found', async () => {
    const { ROUTES } = await import('../../data/routes');
    const { splitLang } = await import('../../i18n');
    const { PAGES } = await import('../../pages/registry');
    expect(ROUTES.map((r) => r.lang)).toEqual(Array(7).fill('en'));
    expect(ROUTES.filter((r) => r.path === '/de' || r.path.startsWith('/de/'))).toEqual([]);
    for (const path of ['/de', '/de/crash-test']) {
      expect(splitLang(path)).toEqual({ lang: 'en', page: path });
      expect(PAGES[splitLang(path).page]).toBeUndefined();
    }
  }, 30_000);

  it('shows no language link and names no alternate', async () => {
    const { render, ROUTES } = await import('../../entry-server');
    const { headTags } = await import('../seo');
    for (const r of ROUTES) {
      expect(render(r.path), r.path).not.toMatch(/hreflang|href="[^"]*\/de\/|bp-nav-lang|<li><\/li>/i);
      expect(headTags(r).join('\n'), r.path).not.toMatch(/hreflang|rel="alternate"|\/de\//);
    }
  }, 30_000);
});
