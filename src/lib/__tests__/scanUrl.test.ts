import { afterEach, describe, expect, it, vi } from 'vitest';
import { siteConfig } from '../siteConfig';
import { checkScanFolder, checkScanUrl } from '../scanUrl';

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});
const href = async (value: string) => {
  vi.stubEnv('VITE_SCAN_URL', value);
  vi.resetModules();
  const site = await import('../../data/site');
  return [site.scanHref(), site.exampleHref()];
};

describe('VITE_SCAN_URL', () => {
  it('is empty by default, and the buttons then go to the scan published with the site', async () => {
    expect(await href('')).toEqual(['/scan/', '/scan/#example']);
  });
  it('lets a local preview point at the local scan', async () => {
    expect(await href('http://127.0.0.1:5180/')).toEqual(['http://127.0.0.1:5180/', 'http://127.0.0.1:5180/#example']);
    for (const url of ['http://127.0.0.1:5180/', 'http://localhost:5180/']) expect(() => checkScanUrl(url, {}), url).not.toThrow();
  });
  it.each([
    'http://localhost:5180/', 'localhost:5180', 'https://localhost/', 'http://127.0.0.1/', 'https://127.1/', 'https://2130706433/',
    'https://0.0.0.0/', 'https://[::]/', 'https://[::1]:80/', 'https://10.0.0.5/', 'https://192.168.1.2/', 'https://172.16.0.1/',
    'https://printer.local/', 'https://scan.localhost./', 'https://intranet/', 'https://scan.corp/', 'http://example.org/',
    'https://localhost../', 'https://scan.local../', 'https://foo.localdomain/', 'file:///C:/scan.html', 'javascript:alert(1)', 'data:text/html,x', '//localhost/', '/scan/',
  ])('a CI build refuses %s', (url) => {
    for (const env of [{ CI: 'true' }, { GITHUB_ACTIONS: 'true' }]) expect(() => checkScanUrl(url, env)).toThrow(/public build/);
  });
  it('a CI build accepts https on a public host, or nothing', () => {
    for (const url of ['', 'https://example.org/scan/', 'https://scan.taarpud.eu/']) expect(() => checkScanUrl(url, { CI: 'true' }), url).not.toThrow();
  });
});

describe('the scan published with the site', () => {
  it.each([
    ['GitHub Pages', siteConfig('').base, '/taarpud-site/scan/'],
    ['a custom domain', siteConfig('taarpud.eu').base, '/scan/'],
  ])('%s: the link follows the base path, in the same tab', async (_, base, want) => {
    vi.stubEnv('BASE_URL', base);
    expect(await href('')).toEqual([want, `${want}#example`]);
    const { extProps } = await import('../../site/links');
    expect(extProps(want)).toEqual({});
  });

  it('a full address of this same site opens in the same tab, another site in a new one', async () => {
    vi.resetModules();
    const { extProps } = await import('../../site/links');
    const { SITE } = await import('../../data/site');
    expect(extProps(`${SITE.url}scan/`)).toEqual({});
    expect(extProps('https://example.org/scan/')).toHaveProperty('target', '_blank');
  });

  it('a public build that links to a scan that is not in it fails; with the scan, without the link, or locally it passes', () => {
    const page = '<a class="x" href="/taarpud-site/scan/">Scan</a>';
    const ci = { CI: 'true' };
    expect(() => checkScanFolder(page, '/taarpud-site/', ci, false)).toThrow(/dist\/scan\/index\.html is missing/);
    expect(() => checkScanFolder(page, '/taarpud-site/', { GITHUB_ACTIONS: 'true' }, false)).toThrow();
    expect(() => checkScanFolder(page, '/taarpud-site/', ci, true)).not.toThrow();
    expect(() => checkScanFolder('<a href="https://example.org/scan/">', '/taarpud-site/', ci, false)).not.toThrow();
    expect(() => checkScanFolder(page, '/taarpud-site/', {}, false)).not.toThrow();
  });
});
