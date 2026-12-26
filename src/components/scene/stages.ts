/**
 * The three stages as one movement: a single block on a path through three stations. It is read (a flat light passes
 * down through it), turned and checked (lifted while the view goes round it), then set into its place by the rule, in
 * the form and colour of its class. What it was stays behind at each station, so the last state is the whole way in one
 * picture. Pure: no three, no DOM.
 */
import { type Block, COLORS, FRAME_DEG, clamp01, ease, lookOf, mix, mixColor } from './scene';
import type { PageScene } from './types';

const STATIONS = [{ x: -3.5, z: 1.6 }, { x: 0, z: 0 }, { x: 3.5, z: -1.6 }] as const;
const VIEWS = [{ yaw: 24, pitch: 30 }, { yaw: 40, pitch: 34 }, { yaw: 24, pitch: 36 }];
const PLATE = 0.22;
const SIZE = 2.2;
const FORMS = [
  { ...lookOf('unchecked'), h: 2.2, fill: 0.14, edge: 1 },
  { ...lookOf('ai'), h: 2.2 },
  { ...lookOf('flag'), h: 3.8 },
];
const gone = { fill: 0, edge: 0 };

const at = (station: number, form: (typeof FORMS)[number], k = 1): Block => ({
  ...STATIONS[station], y: PLATE, w: SIZE, ...form, fill: form.fill * k, edge: form.edge * k,
});

function blocks(p: number): Block[] {
  const s = Math.min(Math.floor(p), 1);
  const t = p - s;
  // the first part of the way the block stands still and is read, or is set down
  const go = ease(clamp01((t - 0.35) / 0.5));
  const change = ease(clamp01((t - 0.4) / 0.4));
  const [from, to] = [STATIONS[s], STATIONS[s + 1]];
  const [a, b] = [FORMS[s], FORMS[s + 1]];
  const mover: Block = {
    x: mix(from.x, to.x, go), z: mix(from.z, to.z, go), y: PLATE + 1.4 * Math.sin(Math.PI * go) + (s === 0 ? 0.6 * go : 0.6 * (1 - go)),
    w: SIZE, h: mix(a.h, b.h, change), split: 0, color: mixColor(a.color, b.color, change), shadow: mixColor(a.shadow, b.shadow, change),
    fill: mix(a.fill, b.fill, change), edge: mix(a.edge, b.edge, change),
  };
  // the light that reads it comes down once through the block
  const read = s === 0 ? clamp01((t - 0.02) / 0.33) : 1;
  const light: Block = {
    ...STATIONS[0], y: PLATE + mix(2.9, 0.1, read), w: SIZE * 1.4, h: 0.07, split: 0, color: COLORS.band, shadow: 0x8aa2ff,
    fill: read < 1 ? 0.55 : 0, edge: read < 1 ? 1 : 0,
  };
  const plates = STATIONS.map((spot, i): Block => ({
    ...spot, y: 0, w: 3, h: PLATE, split: 0, shadow: 0, color: p >= i - 0.15 ? 0x2a47c0 : COLORS.none, fill: 1, edge: p >= i - 0.15 ? 0.9 : 0.35,
  }));
  // the path between the stations: two tiles to each leg
  const tiles = [0, 1].flatMap((leg) => [0.39, 0.61].map((k): Block => ({
    x: mix(STATIONS[leg].x, STATIONS[leg + 1].x, k), z: mix(STATIONS[leg].z, STATIONS[leg + 1].z, k), y: 0, w: 0.55, h: 0.1,
    split: 0, shadow: 0, color: COLORS.list, fill: p >= leg + 0.5 ? 1 : 0.25, edge: p >= leg + 0.5 ? 0.9 : 0.4,
  })));
  const left = [0, 1].map((i) => {
    const k = clamp01((p - i - 0.75) / 0.2);
    return k > 0 ? at(i, FORMS[i], k) : { ...at(i, FORMS[i]), ...gone };
  });
  return [...plates, ...tiles, ...left, mover, light];
}

export const STAGE_SCENE: PageScene = {
  states: 3,
  frame(progress) {
    const p = progress < 0 ? 0 : progress > 2 ? 2 : progress;
    const s = Math.min(Math.floor(p), 1);
    const e = ease(p - s);
    return {
      view: { yaw: mix(VIEWS[s].yaw, VIEWS[s + 1].yaw, e) * FRAME_DEG, pitch: mix(VIEWS[s].pitch, VIEWS[s + 1].pitch, e) * FRAME_DEG },
      blocks: blocks(p),
    };
  },
  marks: () => [],
};
