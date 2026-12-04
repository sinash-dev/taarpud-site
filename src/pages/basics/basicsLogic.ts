/** Pure helpers of the Basics page pictures (no DOM: the node test environment runs them). */

export interface RingSegment {
  /** SVG path of the segment */
  d: string;
  /** centre of the segment, for its number */
  mid: { x: number; y: number };
  /** start and end angle in degrees, 0 at the top, clockwise */
  from: number;
  to: number;
}

const rad = (deg: number) => ((deg - 90) * Math.PI) / 180;
const pt = (cx: number, cy: number, r: number, deg: number) => ({ x: cx + r * Math.cos(rad(deg)), y: cy + r * Math.sin(rad(deg)) });
const f = (n: number) => Math.round(n * 100) / 100;

/**
 * `n` equal segments of a ring, the first starting at the top and running clockwise. Every segment spans the same angle:
 * no segment is wider because of a number, the ring only tells the eight apart.
 */
export function ringSegments(n: number, cx: number, cy: number, rOut: number, rIn: number, gap = 1.5): RingSegment[] {
  const span = 360 / n;
  return Array.from({ length: n }, (_, i) => {
    const from = i * span;
    const to = (i + 1) * span;
    const a0 = from + gap / 2;
    const a1 = to - gap / 2;
    const o0 = pt(cx, cy, rOut, a0), o1 = pt(cx, cy, rOut, a1), i1 = pt(cx, cy, rIn, a1), i0 = pt(cx, cy, rIn, a0);
    const large = a1 - a0 > 180 ? 1 : 0;
    const d = `M${f(o0.x)},${f(o0.y)} A${rOut},${rOut} 0 ${large} 1 ${f(o1.x)},${f(o1.y)} L${f(i1.x)},${f(i1.y)} A${rIn},${rIn} 0 ${large} 0 ${f(i0.x)},${f(i0.y)} Z`;
    const m = pt(cx, cy, (rOut + rIn) / 2, (from + to) / 2);
    return { d, mid: { x: f(m.x), y: f(m.y) }, from, to };
  });
}
