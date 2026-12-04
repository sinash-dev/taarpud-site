import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { liveNav } from '../../data/nav';
import { Footer, TOOL_PAGES, footerGroups } from '../Footer';
import { Breadcrumbs, Toc, withGroup } from '../Nav';

describe('withGroup: the breadcrumb group is the menu group', () => {
  it('swaps an old group name for the menu group', () => {
    expect(withGroup([{ label: 'Tools' }, { label: 'My AI register' }], 'register')).toEqual([{ label: 'Check my AI' }, { label: 'My AI register' }]);
    expect(withGroup([{ label: 'About' }, { label: 'What changed' }], 'changes')).toEqual([{ label: 'Rules & standards' }, { label: 'What changed' }]);
    expect(withGroup([{ label: 'Tools' }, { label: 'Case library' }], 'cases')[0].label).toBe('Examples');
  });
  it('adds the group above a trail that starts with a page', () => {
    expect(withGroup([{ to: '/rules', label: 'Frameworks' }, { label: 'EU AI Act' }], 'rules').map((c) => c.label)).toEqual(['Rules & standards', 'Frameworks', 'EU AI Act']);
    expect(withGroup([{ to: '/', label: 'Models' }, { label: 'Credit scoring' }], 'model')[0].label).toBe('Examples');
  });
  it('does not double a group the trail already names', () => {
    expect(withGroup([{ label: 'Learn' }, { label: 'Quizzes' }], 'quiz').map((c) => c.label)).toEqual(['Learn', 'Quizzes']);
    expect(withGroup([{ label: 'For companies', to: '/for-companies' }, { label: 'Pricing' }], 'pricing').map((c) => c.label)).toEqual(['For companies', 'Pricing']);
    expect(withGroup([{ label: 'Start here' }], 'start')).toEqual([{ label: 'Start here' }]);
  });
  it('leaves footer pages and the home page alone', () => {
    expect(withGroup([{ label: 'About' }, { label: 'Site updates' }], 'updates')).toEqual([{ label: 'About' }, { label: 'Site updates' }]);
    expect(withGroup([{ label: 'About' }], '')).toEqual([{ label: 'About' }]);
  });
  it('Breadcrumbs renders Home and the trail with the current page marked', () => {
    const html = renderToStaticMarkup(h(Breadcrumbs, { trail: [{ label: 'Learn' }, { label: 'Quizzes' }] }));
    expect(html).toContain('aria-label="Breadcrumb"');
    expect(html).toContain('aria-current="page">Quizzes');
  });
});

describe('Toc: "On this page (7)" with the full labels', () => {
  const items = [{ id: 'a', label: 'What the 2026 Omnibus changed for high-risk systems' }, { id: 'b', label: 'Beta' }];
  const html = renderToStaticMarkup(h(Toc, { items }));
  it('is a disclosure that states the number of items', () => {
    expect(html).toContain('<details');
    expect(html).toContain('On this page<span class="toc-n"> (2)</span>');
    expect(html).not.toContain(' open');
  });
  it('keeps every label whole and links to the anchor', () => {
    expect(html).toContain('What the 2026 Omnibus changed for high-risk systems');
    expect(html).not.toContain('…');
    expect(html).toContain('href="#a"');
    expect(html).toContain('aria-label="On this page"');
  });
  it('takes another label', () => {
    expect(renderToStaticMarkup(h(Toc, { items, label: 'Contents' }))).toContain('aria-label="Contents"');
  });
});

describe('Footer: groups match the menu groups (T-11)', () => {
  const groups = footerGroups();
  it('has six groups in the menu order, About last', () => {
    expect(groups.map(([g]) => g)).toEqual(['Check my AI', 'Rules & standards', 'Examples', 'Learn', 'For companies', 'About']);
  });
  it('lists every menu link once, so no page is lost', () => {
    const links = groups.flatMap(([, l]) => l.map((x) => x.to));
    for (const n of liveNav().filter((x) => x.group !== 'start')) expect(links, n.path).toContain(n.to ?? n.path);
    expect(new Set(links).size).toBe(links.length);
  });
  it('keeps the five company links and the footer-only links', () => {
    expect(groups.find(([g]) => g === 'For companies')![1]).toHaveLength(5);
    const about = groups.find(([g]) => g === 'About')![1].map((l) => l.label);
    expect(about).toEqual(['About', 'Site news', 'Source on GitHub', 'Report an error']);
  });
  it('renders Start here, the legal lines and the brand line', () => {
    const html = renderToStaticMarkup(h(Footer));
    expect(html).toContain('Start here');
    expect(html).toContain('They are not legal advice');
    expect(html).toContain('brand-by');
    expect((html.match(/<nav /g) ?? []).length).toBe(6);
    expect(html).not.toContain('footer-compact'); // the home page is not a tool page
  });
  it('shrinks to one row on tool pages', () => {
    expect(TOOL_PAGES).toEqual(['register', 'classify', 'crosswalk', 'compare', 'toolkit']);
  });
});
