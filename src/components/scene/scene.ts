/**
 * The home page's one scene: for a state and a progress, the position, height, colour and form of every block.
 * Pure: no three, no DOM. The WebGL engine, the still SVG pictures and the labels all read from here, so they agree.
 *
 * Block i is app i of the sample list and cube i of the logo. Progress runs 0..4:
 * 0 logo, 1 the list, 2 the result, 3 the open questions, 4 the register.
 */
import { type AppState, SAMPLE_APPS } from '../../data/sample';
import { CUBES, FOOT, assemblyDelay } from '../logo-hub/layout';

export interface Block {
  x: number;
  /** height of the underside above the ground */
  y: number;
  z: number;
  w: number;
  h: number;
  /** gap between the two halves; 0 is one whole block */
  split: number;
  /** 0xrrggbb of the top face; the sides are shades of it */
  color: number;
  /** the sides are mixed from the top colour towards this */
  shadow: number;
  /** opacity of the faces; 0 leaves the outline only */
  fill: number;
  edge: number;
}
export interface View { yaw: number; pitch: number }
export interface Frame { blocks: Block[]; view: View }
/** screen = projected world * scale + offset */
export interface Transform { scale: number; ox: number; oy: number }
export interface Box { left: number; top: number; right: number; bottom: number }

export const STATES = 5;
export const LAST = STATES - 1;
export const FRAME_DEG = Math.PI / 180;

export const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

export function mixColor(a: number, b: number, t: number): number {
  const ch = (s: number) => Math.round(mix((a >> s) & 255, (b >> s) & 255, t));
  return (ch(16) << 16) | (ch(8) << 8) | ch(0);
}
export const shade = (c: number, k: number, shadow = 0x000000) => mixColor(shadow, c, k);
export const css = (c: number) => `#${c.toString(16).padStart(6, '0')}`;
export const SHADE_FRONT = 0.74;
export const SHADE_SIDE = 0.52;

export const COLORS = {
  logo: 0x1f38a8,
  list: 0x3b5ad6,
  flag: 0xff5a4c,
  flagShadow: 0x8c101c,
  ai: 0xcbd8ff,
  /** light blue stays light blue on every face */
  aiShadow: 0x3a68ff,
  ask: 0x3a5ee6,
  /** an open question while the rest rests */
  askLit: 0x8aa2ff,
  none: 0x17297c,
  outline: 0x1f38a8,
  band: 0xffffff,
} as const;

/* ---------- where the blocks stand ---------- */
/** the list: seven to a row, row 0 at the back */
export const FIELD_COLS = 7;
export const FIELD_PITCH = 1.5;
const rows = Math.ceil(SAMPLE_APPS.length / FIELD_COLS);
export const fieldSpot = (i: number) => ({
  x: ((i % FIELD_COLS) - (FIELD_COLS - 1) / 2) * FIELD_PITCH,
  z: (Math.floor(i / FIELD_COLS) - (rows - 1) / 2) * FIELD_PITCH,
});

type Spot = { x: number; z: number };
/**
 * Which target each start takes so that the sum of squared ways is smallest under any single swap. Then, for every pair,
 * (from_i - from_j)·(to_i - to_j) >= 0: blocks that move together never cross and stay apart on the way.
 */
function assign(from: readonly Spot[], to: readonly Spot[]): number[] {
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

/** the logo cube each app stands on in state 0: chosen for short, uncrossed ways into the field */
export const CUBE_OF: readonly number[] = assign(SAMPLE_APPS.map((_, i) => fieldSpot(i)), CUBES);

/** the block that stands on a cell of the logo, or -1 */
export const blockOnCell = (row: number, col: number) => CUBE_OF.findIndex((c) => CUBES[c].row === row && CUBES[c].col === col);

/** the register: one group per state, the most urgent at the back (top of the screen) */
export const GROUPS: readonly AppState[][] = [['flag'], ['ai', 'ai-ask'], ['ask'], ['unchecked'], ['none']];
export const CHART_COLS = 9;
const CHART_PITCH = 1.35;
const CHART_ROW = 1.6;
const CHART_GAP = 0.5;

export interface Group { states: readonly AppState[]; /** in the order of their places, row by row */ apps: number[]; rows: number }
const CHART: Spot[] = [];
export const GROUPED: readonly Group[] = (() => {
  const members = GROUPS.map((states) => SAMPLE_APPS.map((a, i) => (states.includes(a.state) ? i : -1)).filter((i) => i >= 0));
  const rowsOf = (n: number) => Math.max(1, Math.ceil(n / CHART_COLS));
  let z = -members.reduce((n, m) => n + rowsOf(m.length) * CHART_ROW + CHART_GAP, -CHART_ROW - CHART_GAP) / 2;
  return GROUPS.map((states, g) => {
    const list = members[g];
    const spots = list.map((_, k) => ({ x: (k % CHART_COLS - (CHART_COLS - 1) / 2) * CHART_PITCH, z: z + Math.floor(k / CHART_COLS) * CHART_ROW }));
    const place = assign(list.map(fieldSpot), spots);
    const apps: number[] = [];
    list.forEach((app, i) => {
      apps[place[i]] = app;
      CHART[app] = spots[place[i]];
    });
    z += rowsOf(list.length) * CHART_ROW + CHART_GAP;
    return { states, apps, rows: rowsOf(list.length) };
  });
})();

/* ---------- the five settled states ---------- */
const VIEWS: readonly View[] = [
  { yaw: 18 * FRAME_DEG, pitch: 50 * FRAME_DEG },
  { yaw: 16 * FRAME_DEG, pitch: 56 * FRAME_DEG },
  { yaw: 20 * FRAME_DEG, pitch: 44 * FRAME_DEG },
  { yaw: 20 * FRAME_DEG, pitch: 48 * FRAME_DEG },
  { yaw: 9 * FRAME_DEG, pitch: 54 * FRAME_DEG },
];

const logoBlock = (i: number): Block => {
  const c = CUBES[CUBE_OF[i]];
  return { x: c.x, y: 0, z: c.z, w: FOOT, h: c.height, split: 0, color: COLORS.logo, shadow: 0, fill: 0.92, edge: 0.65 };
};

/** Each state has its own form, so it never rests on colour alone. */
export function lookOf(state: AppState): Pick<Block, 'h' | 'split' | 'color' | 'shadow' | 'fill' | 'edge'> {
  switch (state) {
    case 'flag': return { h: 2.3, split: 0, color: COLORS.flag, shadow: COLORS.flagShadow, fill: 1, edge: 0.8 };
    case 'ai': return { h: 1.1, split: 0, color: COLORS.ai, shadow: COLORS.aiShadow, fill: 1, edge: 0.95 };
    case 'ai-ask': return { h: 1.1, split: 0.3, color: COLORS.ai, shadow: COLORS.aiShadow, fill: 1, edge: 1 };
    // two upright halves: nothing like the flat whole blocks of the field, with or without colour
    case 'ask': return { h: 0.95, split: 0.32, color: COLORS.ask, shadow: 0, fill: 1, edge: 1 };
    case 'unchecked': return { h: 0.6, split: 0, color: COLORS.outline, shadow: 0, fill: 0, edge: 0.9 };
    default: return { h: 0.18, split: 0, color: COLORS.none, shadow: 0, fill: 1, edge: 0.62 };
  }
}
export const asks = (s: AppState) => s === 'ask' || s === 'ai-ask';

export function settled(state: number, i: number): Block {
  if (state === 0) return logoBlock(i);
  const app = SAMPLE_APPS[i].state;
  if (state === 1) return { ...fieldSpot(i), y: 0, w: FOOT, h: 0.5, split: 0, color: COLORS.list, shadow: 0, fill: 0.95, edge: 0.7 };
  const spot = state === 4 ? CHART[i] : fieldSpot(i);
  const b: Block = { ...spot, y: 0, w: FOOT, ...lookOf(app) };
  // side by side in the register, a narrower gap keeps the two halves reading as one block
  if (state === 4 && b.split > 0) b.split = 0.16;
  if (state === 3) {
    if (asks(app)) return { ...b, split: 0.42, edge: 1, ...(app === 'ask' ? { color: COLORS.askLit, shadow: COLORS.aiShadow } : {}) };
    return { ...b, fill: b.fill * 0.32, edge: b.edge * 0.5 };
  }
  return b;
}

const blend = (a: Block, b: Block, t: number): Block => ({
  x: mix(a.x, b.x, t), y: mix(a.y, b.y, t), z: mix(a.z, b.z, t), w: mix(a.w, b.w, t), h: mix(a.h, b.h, t),
  split: mix(a.split, b.split, t), color: mixColor(a.color, b.color, t), shadow: mixColor(a.shadow, b.shadow, t), fill: mix(a.fill, b.fill, t), edge: mix(a.edge, b.edge, t),
});

/** the sorting into the register: group after group, red flags first, each in its own stretch of the way */
const SORT_START = [0, 0.18, 0.32, 0.52, 0.72];
const SORT_SPAN = [0.24, 0.28, 0.28, 0.28, 0.28];
const SORT_LIFT = [0.3, 0.3, 0.3, 1.35, 2.2];
const groupOf = (i: number) => GROUPS.findIndex((states) => states.includes(SAMPLE_APPS[i].state));
/** blocks draw in a little while they travel, so neighbours keep their distance */
const slim = (b: Block, k: number) => { b.w *= 1 - 0.34 * Math.sin(Math.PI * k); };

const xs = SAMPLE_APPS.map((_, i) => fieldSpot(i).x);
const BAND_FROM = Math.min(...xs) - 1.6;
const BAND_TO = Math.max(...xs) + 1.6;

/** the progress from which the band of light has passed block i: nothing may name a finding before that */
export const bandPassed = (i: number) => 1 + clamp01((fieldSpot(i).x + 0.6 - BAND_FROM) / (BAND_TO - BAND_FROM));
/** the progress at which group k of the register has arrived in its row */
export const groupArrives = (k: number) => 3 + SORT_START[k] + SORT_SPAN[k];

/** The frame at a continuous progress 0..4. Stateless: scrolling back runs it backwards. */
export function sceneFrame(progress: number): Frame {
  const p = progress < 0 ? 0 : progress > LAST ? LAST : progress;
  const s = Math.min(Math.floor(p), LAST - 1);
  const t = p - s;
  const n = SAMPLE_APPS.length;
  const e = ease(t);
  const view = { yaw: mix(VIEWS[s].yaw, VIEWS[s + 1].yaw, e), pitch: mix(VIEWS[s].pitch, VIEWS[s + 1].pitch, e) };
  const bandX = mix(BAND_FROM, BAND_TO, t);
  const blocks = SAMPLE_APPS.map((app, i) => {
    const a = settled(s, i);
    const b = settled(s + 1, i);
    if (s === 1) {
      // the band crosses once; behind it each block takes its state
      const done = clamp01((bandX - a.x) / 1.2 + 0.5);
      const out = blend(a, b, ease(done));
      const light = t > 0 && t < 1 ? clamp01(1 - Math.abs(a.x - bandX) / 1.3) : 0;
      if (light > 0) {
        out.color = mixColor(out.color, COLORS.band, light * 0.7);
        // the shaded sides are mixed towards the brand blue, not towards black: the light never turns a block grey
        out.shadow = mixColor(out.shadow, COLORS.aiShadow, light);
        out.edge = mix(out.edge, 1, light);
        out.fill = mix(out.fill, 1, light * 0.5);
      }
      return out;
    }
    if (s === 2) {
      const out = blend(a, b, e);
      // one pulse as the halves arrive apart
      if (asks(app.state)) out.split += 0.1 * Math.sin(Math.PI * clamp01((t - 0.55) / 0.45));
      return out;
    }
    if (s === 0) {
      // all together on uncrossed ways, low over the ground
      const out = blend(a, b, e);
      out.y += 0.5 * Math.sin(Math.PI * e);
      slim(out, e);
      return out;
    }
    // sorting: who still waits lies flat and faint; a group lights up and goes to its row
    const g = groupOf(i);
    const start = SORT_START[g];
    const k = clamp01((t - start) / SORT_SPAN[g]);
    const waiting = blend(a, { ...a, h: 0.06, fill: 0.14, edge: 0.2 }, clamp01(t / 0.08));
    const ready = blend(waiting, { ...a, fill: b.fill, edge: b.edge }, clamp01((t - start) / 0.05));
    const out = blend(ready, b, ease(k));
    const lift = SORT_LIFT[g];
    if (lift > 1) {
      // these pass rows that already stand: up, across above them, down
      const across = ease(clamp01((k - 0.16) / 0.68));
      out.x = mix(a.x, b.x, across);
      out.z = mix(a.z, b.z, across);
      out.y = lift * ease(clamp01(Math.min(k, 1 - k) / 0.16));
      // flat until it is up: a tile that leaves from under a finished row does not push through it
      out.h = mix(0.06, b.h, ease(clamp01((k - 0.55) / 0.35)));
    } else out.y += lift * Math.sin(Math.PI * k);
    slim(out, ease(k));
    return out;
  });
  return { blocks, view };
}

/** The logo building itself up, a 0..1: every block drops into place, the core last. */
export function assemble(frame: Frame, a: number): Frame {
  if (a >= 1) return frame;
  const blocks = frame.blocks.map((b, i) => {
    const k = easeOut(clamp01((a - assemblyDelay(CUBES[CUBE_OF[i]])) / 0.45));
    return { ...b, y: b.y + (1 - k) * 3.5, fill: b.fill * k, edge: b.edge * k };
  });
  return { ...frame, blocks };
}

/* ---------- scroll ---------- */
/** share of the way between two states during which the picture holds still at each end */
const HOLD = 0.14;
/** `anchors[i]` is the scroll position at which state i is settled. */
export function progressFromScroll(y: number, anchors: readonly number[]): number {
  if (y <= anchors[0]) return 0;
  for (let i = 0; i + 1 < anchors.length; i++) {
    if (y >= anchors[i + 1]) continue;
    const t = (y - anchors[i]) / (anchors[i + 1] - anchors[i]);
    return i + clamp01((t - HOLD) / (1 - 2 * HOLD));
  }
  return anchors.length - 1;
}
/** how strongly the labels of a state show at a progress */
export const weight = (state: number, progress: number) => clamp01(1 - Math.abs(progress - state) * 3);

/* ---------- projection (orthographic, the same as the engine's camera) ---------- */
export function project(x: number, y: number, z: number, v: View): [number, number] {
  const sy = Math.sin(v.yaw), cy = Math.cos(v.yaw), sp = Math.sin(v.pitch), cp = Math.cos(v.pitch);
  return [x * cy - z * sy, x * sy * sp - y * cp + z * cy * sp];
}
export interface Solid { x0: number; x1: number; y0: number; y1: number; z0: number; z1: number }
/** the one box of a block, or its two halves */
export function solids(b: Block): Solid[] {
  const half = b.w / 2;
  const base = { y0: b.y, y1: b.y + b.h, z0: b.z - half, z1: b.z + half };
  if (b.split <= 0.005) return [{ ...base, x0: b.x - half, x1: b.x + half }];
  // the gap lies mostly inside the block's own place: it reads as one app in two halves, not as two apps
  const g = b.split / 2;
  const wide = (b.w - b.split / 2) / 2;
  return [
    { ...base, x0: b.x - g - wide, x1: b.x - g },
    { ...base, x0: b.x + g, x1: b.x + g + wide },
  ];
}
/** a block with no size or nothing to draw: it takes no room and no picture draws it */
export const unseen = (b: Block) => b.w <= 0 || (b.fill <= 0.01 && b.edge <= 0.01);
export function bounds(frame: Frame): Box {
  const out = { left: Infinity, top: Infinity, right: -Infinity, bottom: -Infinity };
  for (const b of frame.blocks) {
    if (unseen(b)) continue;
    for (const s of solids(b)) {
      for (const x of [s.x0, s.x1]) for (const y of [s.y0, s.y1]) for (const z of [s.z0, s.z1]) {
        const [sx, sy] = project(x, y, z, frame.view);
        if (sx < out.left) out.left = sx;
        if (sx > out.right) out.right = sx;
        if (sy < out.top) out.top = sy;
        if (sy > out.bottom) out.bottom = sy;
      }
    }
  }
  return out;
}
/** `max` caps the scale, so that a picture of very few blocks does not fill the screen with one of them */
export function fit(frame: Frame, box: Box, max = Infinity): Transform {
  const b = bounds(frame);
  const scale = Math.max(1, Math.min(max, (box.right - box.left) / (b.right - b.left), (box.bottom - box.top) / (b.bottom - b.top)));
  return {
    scale,
    ox: (box.left + box.right) / 2 - ((b.left + b.right) / 2) * scale,
    oy: (box.top + box.bottom) / 2 - ((b.top + b.bottom) / 2) * scale,
  };
}
export interface Camera {
  /** the picture's frames and how many settled states it has */
  frame?(progress: number): Frame;
  states?: number;
  /** share of the way from a state to the next over which the view changes; 1 by default */
  lead?(state: number): number;
  max?: number;
}
/** The fit of a progress lies between the fits of its two states, so the camera moves evenly while blocks travel. */
export function fitAt(
  progress: number, width: number, height: number, boxOf: (state: number, w: number, h: number) => Box,
  { frame = sceneFrame, states = STATES, lead, max }: Camera = {},
): Transform {
  const s = Math.max(0, Math.min(Math.floor(progress), states - 2));
  const t = ease(clamp01((progress - s) / (lead?.(s) ?? 1)));
  const a = fit(frame(s), boxOf(s, width, height), max);
  const b = fit(frame(s + 1), boxOf(s + 1, width, height), max);
  return { scale: mix(a.scale, b.scale, t), ox: mix(a.ox, b.ox, t), oy: mix(a.oy, b.oy, t) };
}
/** screen position of the middle of a block's top face */
export function topOf(b: Block, view: View, t: Transform): { x: number; y: number } {
  const [x, y] = project(b.x, b.y + b.h, b.z, view);
  return { x: x * t.scale + t.ox, y: y * t.scale + t.oy };
}

/* ---------- the flight into a block ---------- */
const PITCH_TOP = Math.PI / 2 - 0.02;
/** u 0..1: the view turns to top-down and the block's top face grows until it covers the screen. */
export function flight(frame: Frame, from: Transform, i: number, u: number, width: number, height: number): { frame: Frame; transform: Transform } {
  const e = ease(u);
  const view = { yaw: mix(frame.view.yaw, 0, e), pitch: mix(frame.view.pitch, PITCH_TOP, e) };
  const zoom = clamp01(u / 0.85);
  const end = (1.1 * Math.max(width, height)) / FOOT;
  const scale = from.scale * Math.pow(end / from.scale, zoom * zoom);
  const b = frame.blocks[i];
  const now = topOf(b, frame.view, from);
  const pan = easeOut(clamp01(u / 0.35));
  const [px, py] = project(b.x, b.y + b.h, b.z, view);
  const transform = { scale, ox: mix(now.x, width / 2, pan) - px * scale, oy: mix(now.y, height / 2, pan) - py * scale };
  const fade = clamp01((u - 0.45) / 0.35);
  const blocks = frame.blocks.map((o, k) => (k === i ? { ...o, edge: 1 } : { ...o, fill: o.fill * (1 - fade), edge: o.edge * (1 - fade) }));
  return { frame: { view, blocks }, transform };
}
