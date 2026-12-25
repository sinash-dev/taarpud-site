/** The local preview build: both ways into the scan on the home page lead to the local scan. */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { LANGS, langPath } from '../i18n';

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe('home page of the preview build', () => {
  it.each(LANGS)('%s: the scan buttons open the scan, the example buttons open its example', async (lang) => {
    vi.stubEnv('VITE_SCAN_URL', 'http://localhost:5180/');
    vi.resetModules();
    const { render } = await import('../entry-server');
    const { home } = await import('./pages');
    // the note for screen readers inside a link is not part of its label
    const main = render(langPath('/', lang)).replace(/<!-- -->/g, '').replace(/<span class="sr-only">[^<]*<\/span>/g, '');
    const hrefs = (label: string) =>
      [...main.matchAll(/<a [^>]*?href="([^"]*)"[^>]*>([^<]*)<\/a>/g)].filter((a) => a[2] === label).map((a) => a[1]);
    const t = home(lang);
    // the top bar, the scene and the closing screen
    expect(hrefs(t.opening.button)).toEqual(Array(3).fill('http://localhost:5180/'));
    // the example: scene and sample section, then the closing screen
    expect(hrefs(t.sample.button)).toEqual(Array(2).fill('http://localhost:5180/#example'));
    expect(hrefs(t.closing.second)).toEqual(['http://localhost:5180/#example']);
  }, 30_000); // loads the whole site afresh
});
