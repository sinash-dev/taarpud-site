import { describe, expect, it } from 'vitest';
import { bounds } from './scene';
import { STAGE_SCENE as scene } from './stages';

const all = Array.from({ length: 201 }, (_, k) => k / 100);

describe('three stages: one block on its way', () => {
  it('has the same blocks at every progress, all numbers finite', () => {
    const n = scene.frame(0).blocks.length;
    for (const p of [-1, ...all, 3]) {
      const f = scene.frame(p);
      expect(f.blocks).toHaveLength(n);
      expect(f.blocks.every((b) => Object.values(b).every(Number.isFinite)), String(p)).toBe(true);
      expect(Object.values(bounds(f)).every(Number.isFinite)).toBe(true);
    }
  });
  it('reads the same forwards and backwards', () => {
    const forward = all.map((p) => JSON.stringify(scene.frame(p)));
    expect([...all].reverse().map((p) => JSON.stringify(scene.frame(p)))).toEqual(forward.reverse());
  });
  it('ends with the whole way in one picture: outline, verified, classified', () => {
    const tall = scene.frame(2).blocks.filter((b) => b.h >= 2 && b.edge > 0.5);
    expect(tall.map((b) => b.h).sort()).toEqual([2.2, 2.2, 3.8]);
    expect(new Set(tall.map((b) => b.x)).size).toBe(3);
  });
});
