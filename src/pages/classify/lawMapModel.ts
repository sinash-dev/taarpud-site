/** Pure layout of the "laws that apply" diagram on /classify/. No DOM, so the node test environment runs it. */
import type { Card } from '../../lib/classify';

/** Vertical distance between two nodes of one side, in px. The node is `LAW_NODE_H` tall; the rest is the gap. */
export const LAW_PITCH = 60;
export const LAW_NODE_H = 48;

export interface LawNode {
  id: string;
  title: string;
  tone: Card['tone'];
  /** the id of the element the node links to */
  target: string;
  side: 'start' | 'end';
  /** centre of the node from the top of the figure, in px */
  y: number;
}

export const BAND_ID = 'q-verdict-band';
export const lawAnchor = (cardId: string) => `q-law-${cardId}`;

/**
 * One node per card of the result, in card order: the first card (the verdict band) links to the band, every other card to
 * its entry. The nodes fill the start side first, then the end side; each side is centred on the hub.
 * `height` is the height of the figure.
 */
export function lawMapLayout(cards: Pick<Card, 'id' | 'title' | 'tone'>[]): { nodes: LawNode[]; height: number } {
  const n = cards.length;
  const atStart = Math.ceil(n / 2);
  const rows = Math.max(atStart, n - atStart, 1);
  const height = rows * LAW_PITCH - (LAW_PITCH - LAW_NODE_H);
  const nodes = cards.map((c, i): LawNode => {
    const side = i < atStart ? 'start' : 'end';
    const m = side === 'start' ? atStart : n - atStart;
    const k = side === 'start' ? i : i - atStart;
    return { id: c.id, title: c.title, tone: c.tone, target: i === 0 ? BAND_ID : lawAnchor(c.id), side, y: height / 2 + (k - (m - 1) / 2) * LAW_PITCH };
  });
  return { nodes, height };
}
