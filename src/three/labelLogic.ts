/** Label placement for the 3D home map. Pure, no three.js; kept apart from the page so the scene chunk stays self-contained. */

export interface Box { x0: number; x1: number; y0: number; y1: number }

/** Two boxes are apart when they do not overlap at all (touching counts as apart). */
export const apart = (a: Box, b: Box) => a.x1 <= b.x0 || a.x0 >= b.x1 || a.y1 <= b.y0 || a.y0 >= b.y1;

/**
 * A label to place. (`x`, `y`) is the node's centre on screen and `r` its drawn radius (0 for a bare point); the label
 * hangs `gap` below the node, or `gap` above it when `above` (nodes in the lower half, so names point into the frame).
 */
export interface LabelItem { id: string; x: number; y: number; w: number; h: number; d: number; r?: number; above?: boolean }

/** The box of a label beside its node. */
export const labelBox = (it: Pick<LabelItem, 'x' | 'y' | 'w' | 'h' | 'r' | 'above'>, gap: number): Box => {
  const off = (it.r ?? 0) + gap;
  const y0 = it.above ? it.y - off - it.h : it.y + off;
  return { x0: it.x - it.w / 2, x1: it.x + it.w / 2, y0, y1: y0 + it.h };
};

/** The square round a node's drawn sphere. */
export const sphereBox = (it: Pick<LabelItem, 'x' | 'y' | 'r'>): Box => { const r = it.r ?? 0; return { x0: it.x - r, x1: it.x + r, y0: it.y - r, y1: it.y + r }; };

/**
 * Which labels to show, and on which side: the hovered one always, then the nearest first (smallest `d`). Each name tries
 * its own side first (`above` or below), then the other; a side is taken only if the box stays inside the frame (with
 * `inset`) and clears every obstacle (the core word, the Pause button), the sphere of every other node and every name
 * already placed. At most `max` names in all. Returns id -> shown above its node.
 */
export function placeLabels(items: readonly LabelItem[], o: { W: number; H: number; hover?: string | null; max: number; obstacles?: readonly Box[]; gap?: number; inset?: number }): Map<string, boolean> {
  const gap = o.gap ?? 6, inset = o.inset ?? 4;
  const order = [...items].sort((a, b) => (a.id === o.hover ? -1 : b.id === o.hover ? 1 : a.d - b.d));
  const placed: Box[] = [];
  const shown = new Map<string, boolean>();
  const free = (it: LabelItem, b: Box) =>
    b.x0 >= inset && b.x1 <= o.W - inset && b.y0 >= inset && b.y1 <= o.H - inset
    && (o.obstacles ?? []).every((x) => apart(b, x))
    && items.every((n) => n.id === it.id || !n.r || apart(b, sphereBox(n)))
    && placed.every((x) => apart(b, x));
  for (const it of order) {
    const first = !!it.above;
    if (it.id === o.hover) { shown.set(it.id, first); placed.push(labelBox(it, gap)); continue; }
    if (shown.size >= o.max) break;
    for (const above of [first, !first]) {
      const b = labelBox({ ...it, above }, gap);
      if (!free(it, b)) continue;
      shown.set(it.id, above);
      placed.push(b);
      break;
    }
  }
  return shown;
}
