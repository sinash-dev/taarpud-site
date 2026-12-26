/** Where free labels stand: as near to the wish as the picture allows, and never on each other. Pure. */
import type { Box } from './scene';

export interface Wish {
  /** wished top left corner */
  x: number;
  y: number;
  w: number;
  h: number;
}
export interface Spot { x: number; y: number }

const GAP = 6;

/**
 * Places the labels in the order given, inside `bounds`. A label that would lie on an earlier one moves up or down to the
 * nearest free place, and sideways only if the whole column is full. `null`: there is no free place, so it is left out.
 */
export function arrange(wishes: readonly Wish[], bounds: Box): (Spot | null)[] {
  const placed: Wish[] = [];
  return wishes.map((wish) => {
    if (wish.w > bounds.right - bounds.left || wish.h > bounds.bottom - bounds.top) return null;
    const within = (v: number, min: number, max: number) => Math.max(min, Math.min(v, max));
    const x0 = within(wish.x, bounds.left, bounds.right - wish.w);
    const y0 = within(wish.y, bounds.top, bounds.bottom - wish.h);
    const columns = [x0, ...placed.flatMap((p) => [p.x + p.w + GAP, p.x - GAP - wish.w])]
      .filter((x) => x >= bounds.left && x + wish.w <= bounds.right);
    let best: Wish | null = null;
    let cost = Infinity;
    for (const x of columns) {
      for (const y of [y0, ...placed.flatMap((p) => [p.y + p.h + GAP, p.y - GAP - wish.h])]) {
        if (y < bounds.top || y + wish.h > bounds.bottom) continue;
        if (placed.some((p) => x < p.x + p.w && p.x < x + wish.w && y < p.y + p.h && p.y < y + wish.h)) continue;
        const c = Math.abs(y - y0) + 3 * Math.abs(x - x0);
        if (c < cost) { cost = c; best = { x, y, w: wish.w, h: wish.h }; }
      }
    }
    if (!best) return null;
    placed.push(best);
    return { x: best.x, y: best.y };
  });
}

/** Labels in one row: each as near its wished x as it can stand, in the order of the wishes, inside left..right. */
export function spread(wishes: readonly { x: number; w: number }[], left: number, right: number): number[] {
  const order = wishes.map((_, i) => i).sort((a, b) => wishes[a].x - wishes[b].x);
  const out: number[] = [];
  let edge = left - GAP;
  for (const i of order) {
    out[i] = Math.max(wishes[i].x, edge + GAP);
    edge = out[i] + wishes[i].w;
  }
  // what ran over the right end moves back, and takes its neighbours with it
  edge = right + GAP;
  for (const i of [...order].reverse()) {
    out[i] = Math.min(out[i], edge - GAP - wishes[i].w);
    edge = out[i];
  }
  return out;
}
