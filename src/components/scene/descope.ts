/**
 * De-scoping: one block is one obligation; three more blocks are the components they stand on.
 * 0 the finding, 1 three components, 2 every obligation on its component, 3 one component leaves the high-risk area
 * with its obligations, now only outlines, 4 the two that stay close up into one ground with one set on it,
 * 5 one set of controls covers that set. The two that stay are high-risk, and red, to the end.
 * Pure: no three, no DOM. The helpers at the top are shared with the other page pictures.
 */
import { N_AFTER, N_BEFORE } from '../scope-stage/layout';
import { type Block, COLORS, FRAME_DEG, type Frame, type View, clamp01, ease, mix, mixColor } from './scene';
import type { Mark, PageScene } from './types';

/* ---------- shared helpers ---------- */
/** how far t is through the stretch from..to, 0..1 */
export const span = (t: number, from: number, to: number) => clamp01((t - from) / (to - from));
export const blend = (a: Block, b: Block, t: number): Block => ({
  x: mix(a.x, b.x, t), y: mix(a.y, b.y, t), z: mix(a.z, b.z, t), w: mix(a.w, b.w, t), h: mix(a.h, b.h, t),
  split: mix(a.split, b.split, t), color: mixColor(a.color, b.color, t), shadow: mixColor(a.shadow, b.shadow, t),
  fill: mix(a.fill, b.fill, t), edge: mix(a.edge, b.edge, t),
});
export const blendView = (a: View, b: View, t: number): View => ({ yaw: mix(a.yaw, b.yaw, ease(t)), pitch: mix(a.pitch, b.pitch, ease(t)) });
export const viewOf = (yaw: number, pitch: number): View => ({ yaw: yaw * FRAME_DEG, pitch: pitch * FRAME_DEG });
/** a block that is not there yet: no size, nothing drawn */
export const absent = (x: number, z: number, y = 0): Block => ({ x, y, z, w: 0, h: 0, split: 0, color: COLORS.list, shadow: 0, fill: 0, edge: 0 });
export interface Spot { x: number; z: number }
/**
 * Which target each start takes so that the sum of squared ways is smallest under any single swap.
 * Blocks that then move together do not cross (the same rule as on the home page).
 */
export function uncrossed(from: readonly Spot[], to: readonly Spot[]): number[] {
  const way = (i: number, k: number) => (from[i].x - to[k].x) ** 2 + (from[i].z - to[k].z) ** 2;
  const out = from.map((_, i) => i);
  for (let swapped = true; swapped;) {
    swapped = false;
    for (let i = 0; i < out.length; i++) {
      for (let j = i + 1; j < out.length; j++) {
        if (way(i, out[j]) + way(j, out[i]) < way(i, out[i]) + way(j, out[j]) - 1e-9) {
          [out[i], out[j]] = [out[j], out[i]];
          swapped = true;
        }
      }
    }
  }
  return out;
}
/** Splits a progress into the state before it and the way to the next one. */
export function stepOf(progress: number, states: number): { s: number; t: number } {
  const p = progress > 0 ? Math.min(progress, states - 1) : 0;
  const s = Math.min(Math.floor(p), states - 2);
  return { s, t: p - s };
}

/* ---------- data ---------- */
export const PER_COMPONENT = N_BEFORE - N_AFTER;
export const COMPONENTS = N_BEFORE / PER_COMPONENT;
/** the component that moves out of the high-risk area */
export const MOVED = COMPONENTS - 1;

/* ---------- places: blocks 0..2 are the components, the obligations follow, component by component ---------- */
const HOMES: readonly Spot[] = [{ x: -3.4, z: -3.3 }, { x: 3.4, z: -3.3 }, { x: 0, z: 3.3 }];
const PLATE = { w: 5.4, h: 1.5 };
const TOWER = { w: 3.4, h: 2.4 };
const PITCH = 0.85;
const TILE = { w: 0.64, h: 1 };
/** where the third component goes: the same size, clearly apart from the two that stay */
const AWAY: Spot = { x: 7.2, z: 4.6 };
/** how thick its plate is once it is out of the high-risk area */
const THIN = 0.2;
/** how high it is lifted on the way out */
const LIFT = 3.2;
/** the two that stay, side by side and touching: one common ground */
const JOINED: readonly Spot[] = [{ x: -PLATE.w / 2, z: HOMES[0].z }, { x: PLATE.w / 2, z: HOMES[1].z }];
/** the set closes its ranks: a narrower pitch than on the separate components */
const SET_PITCH = 0.76;

/** a grid of cols x rows without its four corners */
const grid = (cols: number, rows: number, pitch = PITCH): Spot[] => {
  const out: Spot[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if ((r === 0 || r === rows - 1) && (c === 0 || c === cols - 1)) continue;
      out.push({ x: (c - (cols - 1) / 2) * pitch, z: (r - (rows - 1) / 2) * pitch });
    }
  }
  return out;
};
/** 6 x 5 without corners is the 26 of one component */
const ON_PLATE = grid(6, 5);
const LOCAL = Array.from({ length: N_BEFORE }, (_, i) => ON_PLATE[i % PER_COMPONENT]);
const ownerOf = (i: number) => Math.floor(i / PER_COMPONENT);
const onPlate = (i: number): Spot => ({ x: HOMES[ownerOf(i)].x + LOCAL[i].x, z: HOMES[ownerOf(i)].z + LOCAL[i].z });

/** 8 x 7 without corners is the 52 that stay, over the seam: each component keeps its own 26 on its side */
const SET: Spot[] = (() => {
  const all = grid(8, 7, SET_PITCH).map((p) => ({ x: p.x, z: p.z + HOMES[0].z }));
  const out: Spot[] = [];
  [all.filter((p) => p.x < 0), all.filter((p) => p.x > 0)].forEach((half, c) => {
    const from = Array.from({ length: PER_COMPONENT }, (_, k) => onPlate(c * PER_COMPONENT + k));
    uncrossed(from, half).forEach((k, i) => { out[c * PER_COMPONENT + i] = half[k]; });
  });
  return out;
})();

/* ---------- the six settled states ---------- */
const VIEWS = [viewOf(24, 34), viewOf(18, 50), viewOf(8, 62), viewOf(8, 62), viewOf(6, 65), viewOf(6, 65)];

const red = { color: COLORS.flag, shadow: COLORS.flagShadow, fill: 1, edge: 0.85 } as const;
const blue = { color: COLORS.list, shadow: 0, fill: 1, edge: 0.75 } as const;
const light = { color: COLORS.ai, shadow: COLORS.aiShadow, fill: 1, edge: 0.95 } as const;
/** out of the high-risk area: still there, dark and see-through */
const left = { color: COLORS.none, shadow: 0, fill: 0.4, edge: 0.75 } as const;

function component(state: number, c: number): Block {
  const flat = { split: 0, y: 0 };
  // the finding is one block; its parts have no size until it opens
  if (state === 0) return { ...flat, ...red, x: 0, z: 0, w: TOWER.w, h: c === 0 ? TOWER.h * COMPONENTS : 0, y: c === 0 ? 0 : TOWER.h * COMPONENTS };
  if (state === 1) return { ...flat, ...red, ...HOMES[c], w: TOWER.w, h: TOWER.h };
  const plate: Block = { ...flat, ...red, ...HOMES[c], w: PLATE.w, h: PLATE.h };
  if (state === 2) return plate;
  if (c === MOVED) return { ...plate, ...left, ...AWAY, h: THIN, ...(state === 5 ? { fill: 0.28, edge: 0.55 } : {}) };
  return state === 3 ? plate : { ...plate, ...JOINED[c] };
}

/** an obligation that no longer applies: its outline, lying on the component that left */
const gone = (i: number): Block => ({
  x: AWAY.x + LOCAL[i].x, z: AWAY.z + LOCAL[i].z, y: THIN, w: TILE.w, h: 0.08, split: 0, color: COLORS.outline, shadow: 0, fill: 0, edge: 0.85,
});

function obligation(state: number, i: number): Block {
  const c = ownerOf(i);
  if (state === 0) return absent(0, 0);
  if (state === 1) return absent(HOMES[c].x, HOMES[c].z);
  const on: Block = { ...onPlate(i), y: PLATE.h, w: TILE.w, h: TILE.h, split: 0, ...blue };
  if (state === 2) return on;
  if (c === MOVED) return state === 5 ? { ...gone(i), edge: 0.6 } : gone(i);
  if (state === 3) return on;
  const set: Block = { ...on, ...SET[i], w: 0.68 };
  return state === 4 ? set : { ...set, ...light };
}

const settled = (state: number): Block[] => [
  ...Array.from({ length: COMPONENTS }, (_, c) => component(state, c)),
  ...Array.from({ length: N_BEFORE }, (_, i) => obligation(state, i)),
];

/* ---------- between the states ---------- */
/** the finding opens: seams part it, the parts slide out at their own heights, then each comes down on its place */
function opening(t: number): Block[] {
  const a = settled(0);
  const b = settled(1);
  const whole = TOWER.h * COMPONENTS;
  const seam = ease(span(t, 0, 0.18));
  const low = mix(whole, TOWER.h, seam);
  const slab = (whole - low) / (COMPONENTS - 1);
  const across = ease(span(t, 0.2, 0.66));
  const down = ease(span(t, 0.68, 1));
  return a.map((from, i) => {
    if (i >= COMPONENTS) return absent(mix(from.x, b[i].x, across), mix(from.z, b[i].z, across));
    const h = i === 0 ? low : slab;
    const y = i === 0 ? 0 : low + (i - 1) * slab;
    return { ...from, h, y: mix(y, 0, down), x: mix(0, HOMES[i].x, across), z: mix(0, HOMES[i].z, across) };
  });
}

/** the components flatten into floors, then the obligations grow out of them, one component after the other */
function standing(t: number): Block[] {
  const a = settled(1);
  const b = settled(2);
  return a.map((from, i) => {
    if (i < COMPONENTS) return blend(from, b[i], ease(span(t, 0, 0.35)));
    const k = i - COMPONENTS;
    const start = 0.36 + ownerOf(k) * 0.16 + (k % PER_COMPONENT) * 0.004;
    const grow = ease(span(t, start, start + 0.2));
    return grow === 0 ? from : { ...b[i], h: b[i].h * grow, y: PLATE.h };
  });
}

/** the third component leaves with its obligations: its plate thins and darkens, they flatten to outlines on it */
function cut(t: number): Block[] {
  const a = settled(2);
  const b = settled(3);
  const move = ease(span(t, 0, 0.85));
  const fade = ease(span(t, 0.2, 0.9));
  const sink = ease(span(t, 0.35, 1));
  const h = mix(PLATE.h, THIN, sink);
  const x = mix(HOMES[MOVED].x, AWAY.x, move);
  const z = mix(HOMES[MOVED].z, AWAY.z, move);
  // it is lifted out of the system and set down apart: the one thing that leaves the ground on this page
  const up = LIFT * Math.sin(Math.PI * move);
  return a.map((from, i) => {
    if (i === MOVED) return { ...blend(from, b[i], fade), x, z, h, y: up };
    const k = i - COMPONENTS;
    if (i < COMPONENTS || ownerOf(k) !== MOVED) return from;
    return { ...blend(from, b[i], fade), x: x + LOCAL[k].x, z: z + LOCAL[k].z, y: h + up };
  });
}

/** the two components close up, their obligations riding on them and drawing together into one set */
function gather(t: number): Block[] {
  const a = settled(3);
  const b = settled(4);
  const k = ease(span(t, 0.05, 0.95));
  return a.map((from, i) => {
    const out = blend(from, b[i], k);
    // smaller on the way, so that neighbours changing places keep their distance
    if (i >= COMPONENTS && ownerOf(i - COMPONENTS) !== MOVED) out.w *= 1 - 0.4 * Math.sin(Math.PI * k);
    return out;
  });
}

/** one set of controls: light spreads over the obligations from the back to the front; the ground does not change */
function covering(t: number): Block[] {
  const a = settled(4);
  const b = settled(5);
  return a.map((from, i) => blend(from, b[i], ease(span(t - (from.z - HOMES[0].z) * 0.05, 0.2, 0.8))));
}

const STEPS = [opening, standing, cut, gather, covering];
const STATES = STEPS.length + 1;

function frame(progress: number): Frame {
  const { s, t } = stepOf(progress, STATES);
  const view = blendView(VIEWS[s], VIEWS[s + 1], t);
  if (t === 0) return { view, blocks: settled(s) };
  if (t === 1) return { view, blocks: settled(s + 1) };
  return { view, blocks: STEPS[s](t) };
}

/* ---------- names ---------- */
/** an obligation of the set near its front middle, and one outline near the front of the third component's place */
const IN_SET = COMPONENTS + SET.reduce((best, p, i) => (p.z - Math.abs(p.x) > SET[best].z - Math.abs(SET[best].x) ? i : best), 0);
const DROPPED = COMPONENTS + MOVED * PER_COMPONENT + ON_PLATE.length - 2;
const PARTS: readonly Mark[] = Array.from({ length: COMPONENTS }, (_, c) => ({ block: c, key: `component-${c + 1}` }));
const MARKS: readonly (readonly Mark[])[] = [
  [{ block: 0, key: 'finding' }],
  PARTS,
  PARTS,
  [{ block: MOVED, key: PARTS[MOVED].key }, { block: DROPPED, key: 'dropped' }],
  [{ block: IN_SET, key: 'set' }, PARTS[0], PARTS[1]],
  [{ block: IN_SET, key: 'set' }, { block: DROPPED, key: 'dropped' }],
];

export const DESCOPE_SCENE: PageScene = {
  states: STATES,
  frame,
  marks: (state) => MARKS[state] ?? [],
  numbers: (state) => ({
    components: COMPONENTS,
    perComponent: PER_COMPONENT,
    before: N_BEFORE,
    after: N_AFTER,
    dropped: N_BEFORE - N_AFTER,
    standing: state < 2 ? 0 : state === 2 ? N_BEFORE : N_AFTER,
  }),
};
