/**
 * Deterministic layout shared by the WebGL engine and the SVG fallback.
 * No three.js here: this file is part of the main bundle.
 * Node order: indices 0..5 are the six retained controls (octahedron vertices
 * +x -x +y -y +z -z); indices 6..45 are the 40 pruned obligations.
 */
import { rng } from '../../lib/util';

export const N_BEFORE = 46;
export const N_AFTER = 6;
export type V3 = [number, number, number];
export type BeforeKind = 'bad' | 'amber';
export type AfterKind = 'good' | 'accent';

export interface NodeSpec {
  before: V3;
  /** only the 6 retained controls */
  after: V3 | null;
  beforeKind: BeforeKind;
  afterKind: AfterKind | null;
  /** radius in world units before / after */
  r: number;
  rAfter: number;
  /** stagger in [0, STAGGER] */
  delay: number;
  /** drift vector applied (scaled by progress) to pruned nodes */
  drift: V3;
}
export interface LinkSpec {
  a: number;
  b: number;
  /** edge of the retained octahedron */
  keep: boolean;
  /** present in the Before cluster */
  existed: boolean;
}
export interface Layout {
  nodes: NodeSpec[];
  links: LinkSpec[];
}

/** max stagger as a fraction of the transition */
export const STAGGER = 0.3;

const AFTER_AXIS: V3[] = [
  [1.1, 0, 0], [-1.1, 0, 0],
  [0, 1.45, 0], [0, -1.45, 0],
  [0, 0, 1.1], [0, 0, -1.1],
];
const AFTER_KIND: AfterKind[] = ['good', 'good', 'accent', 'accent', 'good', 'good'];

const norm = (p: V3): V3 => {
  const l = Math.hypot(p[0], p[1], p[2]) || 1;
  return [p[0] / l, p[1] / l, p[2] / l];
};
const dist = (p: V3, q: V3) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);

let cached: Layout | null = null;

export function getLayout(): Layout {
  if (cached) return cached;
  const rand = rng(461);

  // 1. scatter 46 points in an ellipsoid with a soft minimum distance
  const pts: V3[] = [];
  let minD = 0.66;
  let tries = 0;
  while (pts.length < N_BEFORE) {
    tries++;
    if (tries % 1500 === 0) minD *= 0.92;
    const x = rand() * 2 - 1, y = rand() * 2 - 1, z = rand() * 2 - 1;
    if (x * x + y * y + z * z > 1) continue;
    const p: V3 = [x * 2.2, y * 1.55, z * 1.8];
    if (pts.every((q) => dist(p, q) >= minD)) pts.push(p);
  }

  // 2. pick, per octahedron vertex, the point lying most nearly in that direction
  const taken = new Set<number>();
  const survivors: number[] = [];
  AFTER_AXIS.forEach((axis) => {
    const d = norm(axis);
    let best = -1, bestScore = -Infinity;
    pts.forEach((p, i) => {
      if (taken.has(i)) return;
      const n = norm(p);
      const rad = Math.hypot(p[0], p[1], p[2]);
      // prefer aligned points that are not buried at the very centre
      const score = n[0] * d[0] + n[1] * d[1] + n[2] * d[2] + Math.min(rad, 1.4) * 0.12;
      if (score > bestScore) { bestScore = score; best = i; }
    });
    taken.add(best);
    survivors.push(best);
  });
  const order = [...survivors, ...pts.map((_, i) => i).filter((i) => !taken.has(i))];

  // 3. node specs
  const nodes: NodeSpec[] = order.map((src, idx) => {
    const keep = idx < N_AFTER;
    const p = pts[src];
    const n = norm(p);
    const push = 0.9 + rand() * 0.9;
    return {
      before: p,
      after: keep ? AFTER_AXIS[idx] : null,
      beforeKind: rand() < 0.3 ? 'amber' : 'bad',
      afterKind: keep ? AFTER_KIND[idx] : null,
      r: 0.075 + rand() * 0.075,
      rAfter: idx === 2 || idx === 3 ? 0.21 : 0.19,
      delay: keep ? rand() * 0.1 : rand() * STAGGER,
      drift: [n[0] * push, n[1] * push, n[2] * push] as V3,
    };
  });

  // 4. links: three nearest neighbours each, plus long cross-links
  const seen = new Set<string>();
  const links: LinkSpec[] = [];
  const key = (a: number, b: number) => (a < b ? `${a}-${b}` : `${b}-${a}`);
  const isEdge = (a: number, b: number) => a < N_AFTER && b < N_AFTER && a >> 1 !== b >> 1;
  const add = (a: number, b: number) => {
    if (a === b || seen.has(key(a, b))) return;
    seen.add(key(a, b));
    links.push({ a: Math.min(a, b), b: Math.max(a, b), keep: isEdge(a, b), existed: true });
  };
  nodes.forEach((n, i) => {
    nodes
      .map((m, j) => ({ j, d: i === j ? Infinity : dist(n.before, m.before) }))
      .sort((p, q) => p.d - q.d)
      .slice(0, 3)
      .forEach((o) => add(i, o.j));
  });
  let extra = 0, guard = 0;
  while (extra < 22 && guard++ < 2000) {
    const a = Math.floor(rand() * N_BEFORE), b = Math.floor(rand() * N_BEFORE);
    if (a === b || seen.has(key(a, b)) || dist(nodes[a].before, nodes[b].before) < 1.7) continue;
    add(a, b);
    extra++;
  }
  // 5. the 12 crystal edges (some may already exist)
  for (let a = 0; a < N_AFTER; a++) {
    for (let b = a + 1; b < N_AFTER; b++) {
      if (!isEdge(a, b)) continue;
      const k = key(a, b);
      if (seen.has(k)) {
        links.find((l) => l.a === a && l.b === b)!.keep = true;
      } else {
        seen.add(k);
        links.push({ a, b, keep: true, existed: false });
      }
    }
  }
  cached = { nodes, links };
  return cached;
}

/* ---------------- easing ---------------- */
/** CSS-style cubic-bezier(x1,y1,x2,y2) as a function of time in [0,1]. */
export function cubicBezier(x1: number, y1: number, x2: number, y2: number) {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
  const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  const sx = (t: number) => ((ax * t + bx) * t + cx) * t;
  const sy = (t: number) => ((ay * t + by) * t + cy) * t;
  const dx = (t: number) => (3 * ax * t + 2 * bx) * t + cx;
  return (x: number) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 6; i++) {
      const e = sx(t) - x;
      if (Math.abs(e) < 1e-5) return sy(t);
      const d = dx(t);
      if (Math.abs(d) < 1e-6) break;
      t -= e / d;
    }
    let lo = 0, hi = 1;
    t = x;
    for (let i = 0; i < 20; i++) {
      const e = sx(t);
      if (Math.abs(e - x) < 1e-5) break;
      if (e < x) lo = t; else hi = t;
      t = (lo + hi) / 2;
    }
    return sy(t);
  };
}
/** matches --ease-out in tokens.css */
export const easeOut = cubicBezier(0.22, 1, 0.36, 1);

/* ---------------- 2D projection for the SVG fallback ---------------- */
export interface P2 { x: number; y: number; z: number; s: number }
/** yaw/pitch then a mild perspective; output in a 1000x1000 viewBox centred on (500,500). */
export function project(p: V3, scale = 150, yaw = 0.62, pitch = 0.3): P2 {
  const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
  const x1 = p[0] * cy + p[2] * sy;
  const z1 = -p[0] * sy + p[2] * cy;
  const y2 = p[1] * cp - z1 * sp;
  const z2 = p[1] * sp + z1 * cp;
  const f = 1 / (1 - z2 / 11);
  return { x: 500 + x1 * scale * f, y: 500 - y2 * scale * f, z: z2, s: f };
}
