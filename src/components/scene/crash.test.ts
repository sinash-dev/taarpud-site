import { describe, expect, it } from 'vitest';
import { TRACES } from '../../data/crashTest';
import { ATTACKED, BEFORE_GUARD, CRASH_SCENE as scene, DATA, I_GUARD, I_POST, I_STONE, I_TEST, N_POSTS, PARTS, TOOLS } from './crash';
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
const red = (p: number) => scene.frame(p).blocks.slice(0, PARTS).flatMap((b, i) => (b.color === COLORS.flag ? [i] : []));

describe('crash-test: one block is one part of the agent', () => {
  it('has the same blocks at every progress, all numbers finite, at most 150', () => {
    const n = scene.frame(0).blocks.length;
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
  it('takes its tools and data from the recordings', () => {
    const calls = JSON.stringify(TRACES);
    expect(TOOLS).toEqual(['fetch_url', 'send_email', 'retriever.search']);
    for (const d of DATA) expect(calls).toContain(d);
    expect(DATA).toHaveLength(3);
    for (let s = 0; s < scene.states; s++) {
      expect(scene.numbers!(s).parts).toBe(2 + TOOLS.length + DATA.length);
      expect(scene.numbers!(s).reached).toBe(red(s).length);
    }
  });
  it('shows three ways first, then the line, the attack, the guard and the test', () => {
    expect(red(0)).toEqual([]);
    const posts = (p: number) => scene.frame(p).blocks.slice(I_POST, I_POST + N_POSTS).filter((b) => b.h > 0).length;
    expect([posts(0), posts(1)]).toEqual([0, N_POSTS]);
    expect(posts(0.5)).toBeGreaterThan(0);
    expect(posts(0.5)).toBeLessThan(N_POSTS);
    expect(scene.frame(2).blocks[I_GUARD].h).toBe(0);
    expect(scene.frame(3).blocks[I_GUARD].h).toBeGreaterThan(3);
    expect(red(3)).toEqual(BEFORE_GUARD);
    expect([scene.frame(3).blocks[I_TEST].h > 0, scene.frame(4).blocks[I_TEST].h > 0]).toEqual([false, true]);
  });
  it('runs the attack part after part, and again, never past the guard', () => {
    const first = (i: number, from: number) => all.find((p) => p > from && p <= from + 1 && red(p).includes(i))!;
    const tool = 2 + ATTACKED;
    const data = 2 + TOOLS.length;
    const times = [0, 1, tool, data].map((i) => first(i, 1));
    expect([...times].sort((a, b) => a - b)).toEqual(times);
    expect(new Set(times).size).toBe(4);
    expect(red(1.5)).toContain(1);
    expect(red(1.5)).not.toContain(data);
    // the replay starts calm, runs, and stops in front of the guard
    expect(red(3.25)).toEqual([]);
    expect(red(3.5).length).toBeGreaterThan(0);
    for (const p of all.filter((q) => q >= 3)) {
      for (const i of red(p)) expect(BEFORE_GUARD, String(p)).toContain(i);
      const past = scene.frame(p).blocks[I_STONE + 6];
      if (p >= 3) expect(past.color).not.toBe(COLORS.flag);
    }
  });
  it('tells a hit part by its height as well as its colour', () => {
    for (const i of red(2)) expect(scene.frame(2).blocks[i].h).toBeGreaterThan(scene.frame(1).blocks[i].h * 1.3);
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
