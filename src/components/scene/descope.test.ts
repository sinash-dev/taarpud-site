import { describe, expect, it } from 'vitest';
import { N_AFTER, N_BEFORE } from '../scope-stage/layout';
import { COMPONENTS, DESCOPE_SCENE as scene, MOVED, PER_COMPONENT } from './descope';
import { COLORS, type Frame, solids } from './scene';

const LAST = scene.states - 1;
const all = Array.from({ length: LAST * 100 + 1 }, (_, k) => k / 100);
const drawn = (f: Frame) => f.blocks.flatMap((b, i) => (b.h > 1e-6 && b.w > 1e-6 && (b.fill > 0.01 || b.edge > 0.01) ? solids(b).map((q) => ({ ...q, i })) : []));
const clashes = (p: number) => {
  const q = drawn(scene.frame(p));
  const out: string[] = [];
  const over = (a0: number, a1: number, b0: number, b1: number) => a0 < b1 - 1e-6 && b0 < a1 - 1e-6;
  for (const a of q) for (const b of q) {
    if (a.i < b.i && over(a.x0, a.x1, b.x0, b.x1) && over(a.y0, a.y1, b.y0, b.y1) && over(a.z0, a.z1, b.z0, b.z1)) out.push(`${p}: ${a.i}/${b.i}`);
  }
  return out;
};
const obligations = (state: number) => scene.frame(state).blocks.slice(COMPONENTS);
const solidOnes = (state: number) => obligations(state).filter((b) => b.h > 0.1 && b.fill > 0.1);
const outlines = (state: number) => obligations(state).filter((b) => b.h > 0 && b.fill === 0 && b.edge > 0);

describe('de-scoping: one block is one obligation', () => {
  it('has the same blocks at every progress, all numbers finite', () => {
    const n = N_BEFORE + COMPONENTS;
    for (const p of [-1, ...all, LAST + 1]) {
      const f = scene.frame(p);
      expect(f.blocks).toHaveLength(n);
      expect(f.blocks.every((b) => Object.values(b).every(Number.isFinite)), String(p)).toBe(true);
      expect(Object.values(f.view).every(Number.isFinite)).toBe(true);
    }
    expect(n).toBeLessThanOrEqual(150);
  });
  it('reads the same forwards and backwards', () => {
    const forward = all.map((p) => JSON.stringify(scene.frame(p)));
    expect([...all].reverse().map((p) => JSON.stringify(scene.frame(p)))).toEqual(forward.reverse());
  });
  it('counts the obligations of the data in every state', () => {
    expect(COMPONENTS * PER_COMPONENT).toBe(N_BEFORE);
    expect([0, 1, 2, 3, 4, 5].map((s) => solidOnes(s).length)).toEqual([0, 0, N_BEFORE, N_AFTER, N_AFTER, N_AFTER]);
    expect([0, 1, 2, 3, 4, 5].map((s) => outlines(s).length)).toEqual([0, 0, 0, N_BEFORE - N_AFTER, N_BEFORE - N_AFTER, N_BEFORE - N_AFTER]);
    for (let s = 0; s < scene.states; s++) expect(scene.numbers!(s).standing).toBe(solidOnes(s).length);
  });
  it('is one red block at first, three components after, and light blue at the end', () => {
    const start = drawn(scene.frame(0));
    expect(start).toHaveLength(1);
    expect(scene.frame(0).blocks[0].color).toBe(COLORS.flag);
    expect(new Set(drawn(scene.frame(1)).map((q) => q.i))).toEqual(new Set([0, 1, 2]));
    expect(scene.frame(3).blocks[MOVED].color).not.toBe(COLORS.flag);
    expect(solidOnes(5).every((b) => b.color === COLORS.ai)).toBe(true);
  });
  it('keeps the two components that stay red, and no component is ever light blue', () => {
    for (const p of all) {
      const parts = scene.frame(p).blocks.slice(0, COMPONENTS);
      expect(parts.filter((b) => b.color === COLORS.ai), String(p)).toEqual([]);
      if (p >= 3) expect(parts.filter((b) => b.color === COLORS.flag), String(p)).toHaveLength(COMPONENTS - 1);
    }
  });
  it('lays the outlines on the third component, which keeps its size', () => {
    for (const s of [3, 4, 5]) {
      const plate = scene.frame(s).blocks[MOVED];
      expect(plate.w).toBe(scene.frame(2).blocks[MOVED].w);
      expect(plate.fill).toBeGreaterThan(0);
      expect(plate.fill).toBeLessThan(0.5);
      expect(plate.edge).toBeGreaterThan(0.4);
      for (const b of outlines(s)) {
        expect(Math.abs(b.x - plate.x) + b.w / 2).toBeLessThan(plate.w / 2);
        expect(Math.abs(b.z - plate.z) + b.w / 2).toBeLessThan(plate.w / 2);
        expect(b.y).toBeCloseTo(plate.y + plate.h, 9);
      }
    }
  });
  it('stands the set on one common ground of the two that stay', () => {
    for (const s of [4, 5]) {
      const [a, b] = scene.frame(s).blocks;
      expect(b.x - a.x).toBeCloseTo(a.w, 9);
      expect(b.z).toBe(a.z);
      for (const o of solidOnes(s)) {
        expect(o.y).toBeCloseTo(a.h, 9);
        expect(Math.abs(o.x - (a.x + b.x) / 2) + o.w / 2).toBeLessThan(a.w);
        expect(Math.abs(o.z - a.z) + o.w / 2).toBeLessThan(a.w / 2);
      }
    }
  });
  it('no block is inside another, settled or on the way', () => {
    expect(all.flatMap(clashes)).toEqual([]);
  });
  it('arrives at each state without a jump', () => {
    for (let s = 1; s <= LAST; s++) {
      const near = drawn(scene.frame(s - 1e-5));
      for (const q of drawn(scene.frame(s))) {
        const twin = near.find((o) => o.i === q.i)!;
        expect(Math.abs(twin.x0 - q.x0) + Math.abs(twin.y1 - q.y1) + Math.abs(twin.z0 - q.z0), `state ${s} block ${q.i}`).toBeLessThan(0.01);
      }
    }
  });
  it('draws what stands on a block after it, as the still picture sorts by the middle of each block', () => {
    for (let s = 0; s < scene.states; s++) {
      const f = scene.frame(s);
      const depth = (q: ReturnType<typeof drawn>[number]) => {
        const towards = [Math.sin(f.view.yaw) * Math.cos(f.view.pitch), Math.sin(f.view.pitch), Math.cos(f.view.yaw) * Math.cos(f.view.pitch)];
        return ((q.x0 + q.x1) * towards[0] + (q.y0 + q.y1) * towards[1] + (q.z0 + q.z1) * towards[2]) / 2;
      };
      const q = drawn(f);
      for (const a of q) for (const b of q) {
        const on = f.blocks[b.i].fill >= 0.5 && Math.abs(a.y0 - b.y1) < 1e-6 && a.x0 < b.x1 && b.x0 < a.x1 && a.z0 < b.z1 && b.z0 < a.z1;
        if (on) expect(depth(a), `state ${s}: ${a.i} on ${b.i}`).toBeGreaterThan(depth(b));
      }
    }
  });
  it('half way between two states already shows what is happening', () => {
    for (let s = 0; s < LAST; s++) {
      const mid = JSON.stringify(scene.frame(s + 0.5).blocks);
      expect(mid).not.toBe(JSON.stringify(scene.frame(s).blocks));
      expect(mid).not.toBe(JSON.stringify(scene.frame(s + 1).blocks));
    }
  });
  it('names at most four drawn blocks per state, each key once', () => {
    for (let s = 0; s < scene.states; s++) {
      const marks = scene.marks(s);
      const there = new Set(drawn(scene.frame(s)).map((q) => q.i));
      expect(marks.length).toBeGreaterThan(0);
      expect(marks.length).toBeLessThanOrEqual(4);
      expect(new Set(marks.map((m) => m.key)).size).toBe(marks.length);
      for (const m of marks) expect(there.has(m.block), `${s} ${m.key}`).toBe(true);
    }
  });
});
