import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Tabs, nextTab } from '../Tabs';

describe('nextTab', () => {
  it('moves with the arrow keys and wraps', () => {
    expect(nextTab('ArrowRight', 0, 3)).toBe(1);
    expect(nextTab('ArrowRight', 2, 3)).toBe(0);
    expect(nextTab('ArrowLeft', 0, 3)).toBe(2);
    expect(nextTab('ArrowDown', 1, 3)).toBe(2);
    expect(nextTab('ArrowUp', 1, 3)).toBe(0);
  });
  it('Home and End jump to the ends', () => {
    expect(nextTab('Home', 2, 4)).toBe(0);
    expect(nextTab('End', 0, 4)).toBe(3);
  });
  it('swaps left and right in right-to-left text', () => {
    expect(nextTab('ArrowLeft', 0, 3, true)).toBe(1);
    expect(nextTab('ArrowRight', 0, 3, true)).toBe(2);
  });
  it('ignores other keys and empty lists', () => {
    expect(nextTab('a', 0, 3)).toBeNull();
    expect(nextTab('ArrowRight', 0, 0)).toBeNull();
  });
});

const tabs = [{ id: 'a', label: 'One', panel: 'Panel one' }, { id: 'b', label: 'Two', panel: 'Panel two' }, { id: 'c', label: 'Three', panel: 'Panel three' }];

describe('Tabs markup', () => {
  const html = renderToStaticMarkup(h(Tabs, { label: 'Things', tabs, active: 'b', onChange: () => {} }));
  it('has one tab stop and marks the selected tab', () => {
    expect(html.match(/tabindex="0"/g)).toHaveLength(1);
    expect(html.match(/tabindex="-1"/g)).toHaveLength(2);
    expect(html.match(/aria-selected="true"/g)).toHaveLength(1);
    expect(html).toContain('role="tablist"');
    expect(html).toContain('aria-label="Things"');
  });
  it('keeps every panel in the DOM, hiding the others', () => {
    expect(html.match(/role="tabpanel"/g)).toHaveLength(3);
    expect(html.match(/ hidden=""/g)).toHaveLength(2);
    for (const t of ['Panel one', 'Panel two', 'Panel three']) expect(html).toContain(t);
  });
  it('links each tab to its panel with matching ids', () => {
    const controls = [...html.matchAll(/aria-controls="([^"]+)"/g)].map((m) => m[1]);
    expect(controls).toHaveLength(3);
    for (const id of controls) expect(html).toContain(`id="${id}"`);
    const labelled = [...html.matchAll(/aria-labelledby="([^"]+)"/g)].map((m) => m[1]);
    for (const id of labelled) expect(html).toContain(`id="${id}"`);
  });
  it('can use one shared panel that follows the selected tab', () => {
    const shared = renderToStaticMarkup(h(Tabs, { label: 'Things', tabs: tabs.map(({ id, label }) => ({ id, label })), active: 'c', onChange: () => {}, shared: 'Shared body' }));
    expect(shared.match(/role="tabpanel"/g)).toHaveLength(1);
    expect(shared).toContain('Shared body');
    const ids = [...shared.matchAll(/aria-controls="([^"]+)"/g)].map((m) => m[1]);
    expect(new Set(ids).size).toBe(1);
    expect(shared).toContain(`id="${ids[0]}"`);
  });
  it('falls back to the first tab when active is unknown', () => {
    const odd = renderToStaticMarkup(h(Tabs, { label: 'Things', tabs, active: 'zzz', onChange: () => {} }));
    expect(odd.match(/aria-selected="true"/g)).toHaveLength(1);
  });
});
