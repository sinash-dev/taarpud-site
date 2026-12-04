import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { EU_TIERS } from '../../../data/euTiers';
import { EMPTY, classify, type Answers } from '../../../lib/classify';
import { LawMap } from '../LawMap';
import { VerdictLadder } from '../VerdictLadder';
import { BAND_ID, LAW_NODE_H, LAW_PITCH, lawAnchor, lawMapLayout } from '../lawMapModel';

const html = (el: Parameters<typeof renderToStaticMarkup>[0]) => renderToStaticMarkup(el);
const CHAT: Answers = { ...EMPTY, where: ['eu', 'us'], interact: ['chat'], personal: 'yes' };

describe('lawMapLayout', () => {
  const card = (id: string) => ({ id, title: id.toUpperCase(), tone: 'info' as const });

  it('fills the start side first and centres each side on the hub', () => {
    const { nodes, height } = lawMapLayout(['eu', 'gdpr', 'us', 'owasp'].map(card));
    expect(nodes.map((n) => n.side)).toEqual(['start', 'start', 'end', 'end']);
    expect(height).toBe(2 * LAW_PITCH - (LAW_PITCH - LAW_NODE_H));
    // two nodes on a side sit one pitch apart, either side of the middle
    expect(nodes[1].y - nodes[0].y).toBe(LAW_PITCH);
    expect((nodes[0].y + nodes[1].y) / 2).toBe(height / 2);
  });

  it('a lone node on the shorter side sits at the middle', () => {
    const { nodes, height } = lawMapLayout(['eu', 'gdpr', 'us'].map(card));
    expect(nodes.map((n) => n.side)).toEqual(['start', 'start', 'end']);
    expect(nodes[2].y).toBe(height / 2);
  });

  it('links the first card to the verdict band and every other card to its entry', () => {
    const { nodes } = lawMapLayout(['eu', 'gdpr', 'us'].map(card));
    expect(nodes.map((n) => n.target)).toEqual([BAND_ID, lawAnchor('gdpr'), lawAnchor('us')]);
  });
});

describe('LawMap', () => {
  const r = classify(CHAT);
  const s = html(h(LawMap, { cards: r.cards }));

  it('has one real link for each card of the result, with the card title as its text', () => {
    expect(r.cards.length).toBeGreaterThan(2);
    for (const c of r.cards) expect(s).toContain(`>${c.title}</a>`);
    expect((s.match(/<a /g) ?? []).length).toBe(r.cards.length);
  });

  it('points every link at the id an entry of the page carries', () => {
    for (const c of r.cards.slice(1)) expect(s).toContain(`href="#${lawAnchor(c.id)}"`);
    expect(s).toContain(`href="#${BAND_ID}"`);
  });

  it('hides the lines from assistive technology and names the figure', () => {
    expect(s).toMatch(/<svg[^>]*aria-hidden="true"/);
    expect(s).toContain('aria-label="Laws that apply to this system"');
  });

  it('draws nothing when there is only the verdict', () => {
    expect(html(h(LawMap, { cards: r.cards.slice(0, 1) }))).toBe('');
  });
});

describe('VerdictLadder', () => {
  it('names every level with its own name, in the order of the ladder, and marks the current one', () => {
    const s = html(h(VerdictLadder, { tier: 'limited' }));
    let at = -1;
    for (const t of EU_TIERS) {
      const i = s.indexOf(`>${t.label}</span>`);
      expect(i, t.label).toBeGreaterThan(at);
      at = i;
    }
    expect((s.match(/aria-current="true"/g) ?? []).length).toBe(1);
    expect(s).toMatch(/aria-current="true"[^>]*>.*Transparency duties/);
  });

  it('gives all levels the same row (no width or height encodes a share)', () => {
    const s = html(h(VerdictLadder, { tier: 'high' }));
    expect((s.match(/class="vl-r/g) ?? []).length).toBe(EU_TIERS.length);
    expect(s).not.toMatch(/style="[^"]*(width|height)/);
  });

  it('draws nothing when the result has no level', () => {
    expect(html(h(VerdictLadder, { tier: null }))).toBe('');
  });
});
