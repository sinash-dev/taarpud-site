import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import Crosswalk from '../../pages/Crosswalk';
import { controls, graphMeta } from '../graph';

describe('Crosswalk page', () => {
  const html = renderToStaticMarkup(createElement(Crosswalk));
  it('renders a captioned table with column and row headers', () => {
    expect(html).toContain('<caption');
    expect(html).toContain('scope="col"');
    expect(html).toContain('scope="row"');
    expect(html).toContain('scope="rowgroup"');
  });
  it('names the graph version and shows the draft badge once at the top', () => {
    expect(html).toContain(graphMeta().graphVersion);
    expect(html.split('Draft – not yet reviewed').length - 1).toBe(1);
    expect(html).toContain('All graph mappings are drafts');
  });
  it('shows a legend for strengths 0 to 3 and the site marker', () => {
    expect(html).toContain('At least one full mapping to a binding rule');
    expect(html).toContain('No mapping');
    expect(html).toContain('Not yet in the Obligation Graph');
    expect(html).toContain('>site<');
  });
  it('has a row for every graph control', () => {
    for (const c of controls()) expect(html).toContain(c.name.replace(/&/g, '&amp;').replace(/'/g, '&#x27;'));
  });
});
