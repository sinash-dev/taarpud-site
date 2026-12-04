import { describe, expect, it } from 'vitest';
import { LIVE_PATHS, MENUS, MENU_LABEL, NAV, groupOfPage, liveNav } from '../nav';
import { STATIC_PAGES } from '../routes';

describe('navigation map (N-01)', () => {
  it('has the six entries in order', () => {
    expect(MENUS.map((m) => m.label)).toEqual(['Start here', 'Check my AI', 'Rules & standards', 'Examples', 'Learn', 'For companies']);
  });

  it('puts each page in the group the spec names', () => {
    const paths = (g: Parameters<typeof liveNav>[0]) => liveNav(g).map((n) => n.path);
    expect(paths('start')).toEqual(['/start']);
    expect(paths('check')).toEqual(['/register', '/classify', '/toolkit']);
    expect(paths('rules')).toEqual(['/rules', '/rules/eu', '/sectors', '/changes', '/compare', '/crosswalk', '/glossary']);
    expect(paths('examples')).toEqual(['/', '/cases', '/basics']);
    expect(paths('learn')).toEqual(['/tracks', '/quiz', '/certificate', '/team', '/workshop']);
    expect(paths('companies')).toEqual(['/for-companies', '/services/assessment', '/trust-kit', '/api', '/pricing']);
    expect(paths('footer')).toEqual(['/about', '/updates']);
  });

  it('names the items as the spec does', () => {
    const label = (p: string) => NAV.find((n) => n.path === p)!.label;
    expect([label('/rules'), label('/changes'), label('/toolkit'), label('/classify'), label('/basics'), label('/for-companies'), label('/updates'), label('/')]).toEqual(
      ['All ten frameworks', 'Rule changes', 'Templates', 'Classify one AI system', 'AI basics', 'Which offer fits you', 'Site news', 'Worked examples']);
  });

  it('keeps every URL: each live page is reachable from a menu or the footer', () => {
    for (const p of LIVE_PATHS) expect(liveNav().some((n) => n.path === p), p).toBe(true);
    expect([...new Set(liveNav().map((n) => n.path))].filter((p) => !LIVE_PATHS.includes(p))).toEqual(['/rules/eu']);
  });

  it('every menu item points at a real route', () => {
    const routes = STATIC_PAGES.map((p) => p.path);
    for (const n of NAV) expect(routes.includes(n.path) || n.path === '/rules/eu', n.path).toBe(true);
    // the only link with a hash is the list of worked examples
    expect(NAV.filter((n) => n.to).map((n) => n.to)).toEqual(['/#all-examples']);
  });

  it('keeps the old labels as search aliases', () => {
    const aliases = (p: string) => NAV.find((n) => n.path === p)!.aliases ?? [];
    expect(aliases('/toolkit')).toContain('toolkit');
    expect(aliases('/changes')).toContain('what changed');
    expect(aliases('/classify')).toContain('classify your system');
    expect(aliases('/updates')).toContain('site updates');
    expect(aliases('/for-companies')).toContain('overview');
    expect(aliases('/basics')).toContain('basics');
    expect(aliases('/rules')).toContain('frameworks');
  });

  it('the breadcrumb group is the menu group, for every page that has one', () => {
    for (const n of NAV) {
      const page = n.path.split('/')[1] ?? '';
      if (n.group === 'footer') { expect(groupOfPage(page), n.path).toBeUndefined(); continue; }
      expect(groupOfPage(page, true), n.path).toBe(n.group);
    }
    // pages below a page share its group
    for (const page of ['model', 'lab']) expect(groupOfPage(page)).toBe('examples');
    expect(groupOfPage('services')).toBe('companies');
    expect(groupOfPage('')).toBeUndefined();
    expect(MENU_LABEL.rules).toBe('Rules & standards');
  });

  it('gives every item a label and a description', () => {
    for (const n of NAV) { expect(n.label.length, n.path).toBeGreaterThan(2); expect(n.desc.length, n.path).toBeGreaterThan(5); }
  });
});
