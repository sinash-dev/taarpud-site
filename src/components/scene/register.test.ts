import { describe, expect, it } from 'vitest';
import { SAMPLE_APPS, countSample } from '../../data/sample';
import { BUILT, MISSING, REGISTER_SCENE as scene } from './register';
import { COLORS, type Frame, solids } from './scene';

const all = Array.from({ length: 101 }, (_, k) => k / 100);
const drawn = (f: Frame) => f.blocks.flatMap((b, i) => (b.h > 1e-6 && b.w > 1e-6 && (b.fill > 0.01 || b.edge > 0.01) ? solids(b).map((q) => ({ ...q, i })) : []));
const clashes = (p: number) => {
  const q = drawn(scene.frame(p));
  const over = (a0: number, a1: number, b0: number, b1: number) => a0 < b1 - 1e-6 && b0 < a1 - 1e-6;
  const out: string[] = [];
  for (const a of q) for (const b of q) {
    if (a.i < b.i && over(a.x0, a.x1, b.x0, b.x1) && over(a.y0, a.y1, b.y0, b.y1) && over(a.z0, a.z1, b.z0, b.z1)) out.push(`${p}: ${a.i}/${b.i}`);
  }
  return out;
};
const at = (name: string) => SAMPLE_APPS.findIndex((a) => a.name === name);
const colours = (p: number, color: number) => scene.frame(p).blocks.filter((b) => b.color === color).length;

describe('shadow AI: one block is one app', () => {
  it('has one block for each app at every progress, all numbers finite', () => {
    for (const p of [-1, ...all, 1.3, 1.7, 2, 3]) {
      const f = scene.frame(p);
      expect(f.blocks).toHaveLength(SAMPLE_APPS.length);
      expect(f.blocks.every((b) => Object.values(b).every(Number.isFinite)), String(p)).toBe(true);
      expect(Object.values(f.view).every(Number.isFinite)).toBe(true);
    }
  });
  it('reads the same forwards and backwards', () => {
    const forward = all.map((p) => JSON.stringify(scene.frame(p)));
    expect([...all].reverse().map((p) => JSON.stringify(scene.frame(p)))).toEqual(forward.reverse());
  });
  it('has the register small and in front, the bought apps behind it and dark', () => {
    for (const name of BUILT) expect(at(name), name).toBeGreaterThanOrEqual(0);
    const blocks = scene.frame(0).blocks;
    const front = Math.min(...BUILT.map((n) => blocks[at(n)].z));
    expect(blocks.filter((b) => b.z >= front)).toHaveLength(BUILT.length);
    expect(colours(0, COLORS.ai)).toBe(scene.numbers!(0).registered);
    expect(colours(0, COLORS.none)).toBe(scene.numbers!(0).bought);
  });
  it('has three states', () => {
    expect(scene.states).toBe(3);
  });
  it('state 1 lights exactly the bought apps with AI, all light blue, none red', () => {
    const n = scene.numbers!(1);
    expect(n.lit).toBe(countSample().ai - BUILT.length);
    expect(n.lit).toBe(MISSING.length);
    expect(colours(1, COLORS.ai)).toBe(n.lit + BUILT.length);
    expect(colours(1, COLORS.none)).toBe(n.bought - n.lit);
    expect(colours(1, COLORS.flag)).toBe(0);
  });
  it('state 2 raises the two red flags, red and tallest, opens the third case and changes nothing else', () => {
    expect(colours(2, COLORS.flag)).toBe(countSample().flag);
    const [one, two] = [scene.frame(1).blocks, scene.frame(2).blocks];
    const tallest = Math.max(...two.map((b) => b.h));
    two.forEach((b, i) => {
      if (SAMPLE_APPS[i].state === 'flag') expect(b.h).toBe(tallest);
      else if (SAMPLE_APPS[i].name === 'Credit limit module') expect(b.split).toBeGreaterThan(0);
      else expect(b).toEqual(one[i]);
    });
  });
  it('never changes the three on the register', () => {
    for (const name of BUILT) {
      for (const p of [0.3, 1, 1.5, 2]) expect(scene.frame(p).blocks[at(name)], `${name} ${p}`).toEqual(scene.frame(0).blocks[at(name)]);
    }
  });
  it('lights them one after another, each at its own moment', () => {
    const lit = all.map((p) => colours(p, COLORS.none));
    // the dark ones leave one at a time
    lit.slice(1).forEach((n, i) => expect(lit[i] - n).toBeLessThanOrEqual(1));
    expect(colours(0.5, COLORS.none)).toBeLessThan(scene.numbers!(0).bought);
    expect(colours(0.5, COLORS.none)).toBeGreaterThan(scene.numbers!(1).bought - scene.numbers!(1).lit);
  });
  it('no block is inside another', () => {
    expect(all.flatMap((p) => [...clashes(p), ...clashes(1 + p)])).toEqual([]);
  });
  it('names at most four drawn blocks per state, each key once', () => {
    for (let s = 0; s < scene.states; s++) {
      const marks = scene.marks(s);
      expect(marks.length).toBeGreaterThan(0);
      expect(marks.length).toBeLessThanOrEqual(4);
      expect(new Set(marks.map((m) => m.key)).size).toBe(marks.length);
      for (const m of marks) expect(scene.frame(s).blocks[m.block]?.h, m.key).toBeGreaterThan(0);
    }
  });
});
