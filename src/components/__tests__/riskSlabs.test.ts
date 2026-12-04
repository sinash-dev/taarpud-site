import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { EU_TIERS } from '../../data/euTiers';
import { RiskSlabs } from '../RiskSlabs';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/'/g, '&#x27;').replace(/"/g, '&quot;');

describe('RiskSlabs', () => {
  const html = renderToStaticMarkup(h(RiskSlabs, { today: '2026-12-01' }));
  it('has four slabs, each with the level name, linked to its row', () => {
    expect(html.match(/<li class="rs-li"/g)).toHaveLength(4);
    for (const t of EU_TIERS) {
      expect(html).toContain(`href="#level-${t.key}"`);
      expect(html).toContain(esc(t.label));
    }
  });
  it('writes the dates as the rows do', () => {
    expect(html).toContain('In effect');
    expect(html).toContain('Next: 2 Dec 2026');
    expect(html).toContain('Upcoming: 2 Dec 2027');
  });
  it('is a picture of four equal slabs: no size, width or count is set from data', () => {
    expect(html).not.toMatch(/style="[^"]*(width|height|size)/);
    expect(html).not.toMatch(/example/i);
  });
  it('takes no id that the rows own', () => {
    expect(html).not.toMatch(/\sid="/);
  });
});
