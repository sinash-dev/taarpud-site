/** The local preview build: the ways into the scan on the home page lead to the local scan. */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { LANGS, langPath } from '../i18n';

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe('home page of the preview build', () => {
  it.each(LANGS)('%s: the scan buttons open the scan, the example link opens its example', async (lang) => {
    vi.stubEnv('VITE_SCAN_URL', 'http://localhost:5180/');
    vi.resetModules();
    const { render } = await import('../entry-server');
    const { home } = await import('./pages');
    // the note for screen readers inside a link is not part of its label
    const main = render(langPath('/', lang)).replace(/<!-- -->/g, '').replace(/<span class="sr-only">[^<]*<\/span>/g, '');
    const hrefs = (label: string) =>
      [...main.matchAll(/<a [^>]*?href="([^"]*)"[^>]*>([^<]*)<\/a>/g)].filter((a) => a[2] === label).map((a) => a[1]);
    const t = home(lang);
    // the top bar, the opening, the dashboard and the closing screen
    const scan = [...new Set([t.opening.button, t.dashboard.button, t.closing.button])].flatMap(hrefs);
    expect(scan.length).toBeGreaterThanOrEqual(4);
    expect(new Set(scan)).toEqual(new Set(['http://localhost:5180/']));
    // the example stands beside the dashboard
    expect(hrefs(t.dashboard.second)).toEqual(['http://localhost:5180/#example']);
  }, 30_000); // loads the whole site afresh
});
