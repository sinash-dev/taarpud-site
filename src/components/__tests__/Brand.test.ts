import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { BrandBy } from '../Brand';

describe('BrandBy', () => {
  it('renders nothing without a name', () => {
    expect(renderToStaticMarkup(h(BrandBy, { name: '', href: 'https://x.example' }))).toBe('');
  });
  it('renders plain text without a link', () => {
    const html = renderToStaticMarkup(h(BrandBy, { name: 'Acme', href: '' }));
    expect(html).toContain('Acme');
    expect(html).toMatch(/^<span class="brand-by">by /);
    expect(html).not.toContain('<a');
  });
  it('links to the brand site when set', () => {
    const html = renderToStaticMarkup(h(BrandBy, { name: 'Acme', href: 'https://acme.example' }));
    expect(html).toContain('href="https://acme.example"');
    expect(html).toContain('rel="noopener noreferrer"');
  });
});
