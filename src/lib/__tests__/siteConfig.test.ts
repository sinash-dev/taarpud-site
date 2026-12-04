import { describe, expect, it } from 'vitest';
import { GH_PAGES_BASE, GH_PAGES_ORIGIN, cleanDomain, legacyRedirectScript, siteConfig } from '../siteConfig';

describe('siteConfig', () => {
  it('keeps GitHub Pages when the domain is empty', () => {
    expect(siteConfig('')).toEqual({ base: GH_PAGES_BASE, origin: GH_PAGES_ORIGIN, cname: null });
    expect(GH_PAGES_BASE).toBe('/taarpud-site/');
    expect(GH_PAGES_ORIGIN).toBe('https://sinash-dev.github.io/taarpud-site/');
  });
  it('lets BASE_PATH win without a domain', () => {
    expect(siteConfig('', '/')).toMatchObject({ base: '/', origin: GH_PAGES_ORIGIN, cname: null });
    expect(siteConfig('', '/x')).toMatchObject({ base: '/x/' });
  });
  it('uses the root and the domain when one is set', () => {
    expect(siteConfig('example.org')).toEqual({ base: '/', origin: 'https://example.org/', cname: 'example.org' });
  });
  it('lets BASE_PATH win with a domain', () => {
    expect(siteConfig('example.org', '/sub/').base).toBe('/sub/');
  });
  it('cleans the domain', () => {
    expect(cleanDomain(' https://Example.ORG/path ')).toBe('example.org');
    expect(siteConfig('https://Example.org/').origin).toBe('https://example.org/');
  });
});

describe('legacyRedirectScript', () => {
  const run = (pathname: string, search = '', hash = '') => {
    let to: string | null = null;
    new Function('location', legacyRedirectScript())({ pathname, search, hash, replace: (u: string) => { to = u; } });
    return to;
  };
  it('drops the old prefix and keeps query and hash', () => {
    expect(run('/taarpud-site/rules/eu-ai-act/', '?lens=eu', '#timeline')).toBe('/rules/eu-ai-act/?lens=eu#timeline');
    expect(run('/taarpud-site/')).toBe('/');
  });
  it('cannot be turned into an open redirect', () => {
    for (const p of ['/taarpud-site//evil.com', '/taarpud-site/\\evil.com', '/taarpud-site/\\/evil.com', '/taarpud-site////evil.com']) {
      const to = run(p) as unknown as string;
      expect(to.startsWith('/') && !to.startsWith('//') && !to.startsWith('/\\')).toBe(true);
      expect(to).toBe('/evil.com');
    }
    expect(run('/taarpud-site/%2F%2Fevil.com')).toBe('/%2F%2Fevil.com');
  });
  it('leaves other paths alone', () => {
    expect(run('/nothing/here/')).toBeNull();
  });
});
