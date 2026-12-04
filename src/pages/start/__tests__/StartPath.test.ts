import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { MAIN, OTHERS } from '../../Start';
import { MainPath, RolePath } from '../StartPath';
import { stepStates } from '../startLogic';

const html = (el: Parameters<typeof renderToStaticMarkup>[0]) => renderToStaticMarkup(el);
const text = (s: string) => s.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();

describe('MainPath', () => {
  const states = stepStates([true, true, false, false, false]);
  const out = html(h(MainPath, { steps: MAIN.steps, states, label: MAIN.title }));
  it('has five items, each with its link, text and the link class the page has always had', () => {
    expect(out.match(/<li /g)).toHaveLength(5);
    expect(out.match(/class="start-step"/g)).toHaveLength(5);
    for (const s of MAIN.steps) { expect(text(out)).toContain(s.t); expect(text(out)).toContain(s.d); }
  });
  it('tells done, next and to do in words', () => {
    expect(text(out)).toContain('Done.');
    expect(text(out)).toContain('Next step');
    expect(text(out)).toContain('To do.');
    expect(out.match(/pth-li--done/g)).toHaveLength(2);
    expect(out.match(/pth-li--next/g)).toHaveLength(1);
  });
  it('is named after the section', () => { expect(out).toContain(`aria-label="${MAIN.title}"`); });
  it('every step has an icon', () => { for (const s of MAIN.steps) expect(s.icon).toBeTruthy(); });
});

describe('RolePath', () => {
  it('keeps every step of every role, in order, as a sequence with no states', () => {
    for (const a of OTHERS) {
      const out = html(h(RolePath, { steps: a.steps, label: a.title }));
      expect(out.match(/class="start-step"/g)).toHaveLength(a.steps.length);
      expect(out).toContain('pth--seq');
      expect(out).not.toContain('Next step');
      expect(out).not.toContain('Done.');
      a.steps.forEach((s, i) => { expect(text(out)).toContain(s.t); expect(text(out)).toContain(s.d); if (i) expect(out.indexOf(s.t)).toBeGreaterThan(out.indexOf(a.steps[i - 1].t)); });
    }
  });
});
