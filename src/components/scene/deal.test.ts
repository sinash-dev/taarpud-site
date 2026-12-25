import { describe, expect, it } from 'vitest';
import { CELLS, DOMAINS, summarize } from '../../data/dealUnblocker';
import { DEAL_SCENE as scene, MEMBERS, QUESTIONS, TOPICS, TOPIC_AT, lookOf } from './deal';
import { type Frame, solids } from './scene';

const LAST = scene.states - 1;
const all = Array.from({ length: LAST * 100 + 1 }, (_, k) => k / 100);
const drawn = (f: Frame) => f.blocks.flatMap((b, i) => (b.h > 1e-6 && b.w > 1e-6 && (b.fill > 0.01 || b.edge > 0.01) ? solids(b).map((q) => ({ ...q, i })) : []));
type Q = ReturnType<typeof drawn>[number];
const over = (a0: number, a1: number, b0: number, b1: number) => a0 < b1 - 1e-6 && b0 < a1 - 1e-6;
const clashes = (p: number) => {
  const q = drawn(scene.frame(p)).sort((a, b) => a.x0 - b.x0);
  const out: string[] = [];
  for (let n = 0; n < q.length; n++) for (let m = n + 1; m < q.length && q[m].x0 < q[n].x1 - 1e-6; m++) {
    const a = q[n], b = q[m];
    if (a.i !== b.i && over(a.y0, a.y1, b.y0, b.y1) && over(a.z0, a.z1, b.z0, b.z1)) out.push(`${p}: ${a.i}/${b.i}`);
  }
  return out;
};
/** the status a block shows, told by its form and colour */
const shown = (state: number) => {
  const count = { answered: 0, partial: 0, blocking: 0, tbd: 0, gap: 0 };
  for (const b of scene.frame(state).blocks.slice(0, QUESTIONS)) {
    const status = (Object.keys(count) as (keyof typeof count)[]).filter((s) => {
      const l = lookOf(s);
      return b.color === l.color && (b.split > 0) === (l.split > 0) && (b.fill === 0) === (l.fill === 0);
    });
    expect(status).toHaveLength(1);
    count[status[0]]++;
  }
  return count;
};

describe('deal unblocker: one block is one question', () => {
  it('has the same blocks at every progress, all numbers finite, about 150', () => {
    const n = QUESTIONS + TOPICS;
    for (const p of [-1, ...all, LAST + 1]) {
      const f = scene.frame(p);
      expect(f.blocks).toHaveLength(n);
      expect(f.blocks.every((b) => Object.values(b).every(Number.isFinite)), String(p)).toBe(true);
      expect(Object.values(f.view).every(Number.isFinite)).toBe(true);
    }
    expect(n).toBeLessThanOrEqual(155);
  });
  it('reads the same forwards and backwards', () => {
    const some = all.filter((_, k) => k % 5 === 0);
    const forward = some.map((p) => JSON.stringify(scene.frame(p)));
    expect([...some].reverse().map((p) => JSON.stringify(scene.frame(p)))).toEqual(forward.reverse());
  });
  it('shows the counts of the data in every state', () => {
    for (let s = 0; s < scene.states; s++) {
      const c = shown(s);
      const n = scene.numbers!(s);
      expect([c.answered, c.partial, c.blocking, c.tbd, c.gap], `state ${s}`).toEqual([n.answered, n.partial, n.blocking, n.unanswered, n.gaps]);
      expect(c.answered + c.partial + c.blocking + c.tbd + c.gap).toBe(CELLS.length);
    }
    for (const [state, when] of [[0, 'before'], [1, 'before'], [4, 'after'], [5, 'after']] as const) {
      const d = summarize(when);
      const c = shown(state);
      expect([c.answered + c.gap, c.partial, c.blocking, c.tbd, c.gap]).toEqual([d.answered, d.partial, d.blocking, d.tbd, d.gaps]);
    }
  });
  it('fills more in each step, and never takes an answer back', () => {
    const open = [1, 2, 3, 4].map((s) => shown(s).partial + shown(s).blocking + shown(s).tbd);
    expect(open[1]).toBeLessThan(open[0]);
    expect(open[2]).toBeLessThan(open[1] / 2);
    expect(open[3]).toBe(0);
  });
  it('sorts every topic onto its own ground', () => {
    expect(MEMBERS.map((m) => m.length)).toEqual(DOMAINS.map((d) => d.count));
    MEMBERS.forEach((m, g) => {
      for (const i of m) {
        const b = scene.frame(1).blocks[i];
        expect(Math.abs(b.x - TOPIC_AT[g].x)).toBeLessThan(3);
        expect(Math.abs(b.z - TOPIC_AT[g].z)).toBeLessThan(3);
      }
    });
  });
  it('keeps the disclosed gaps split, and taller than the rest at the end', () => {
    const last = scene.frame(5).blocks.slice(0, QUESTIONS);
    CELLS.forEach((c, i) => {
      expect(last[i].split > 0).toBe(c.isGap);
      if (c.isGap) expect(last[i].h).toBeGreaterThan(last.find((b) => b.split === 0)!.h * 2);
    });
  });
  it('no block is inside another, settled or on the way', () => {
    expect(all.flatMap(clashes)).toEqual([]);
  });
  it('draws every question after the base it stands on, as the still picture sorts by the middle of each block', () => {
    for (const s of [4, 5]) {
      const f = scene.frame(s);
      const towards = [Math.sin(f.view.yaw) * Math.cos(f.view.pitch), Math.sin(f.view.pitch), Math.cos(f.view.yaw) * Math.cos(f.view.pitch)];
      const depth = (q: Q) => ((q.x0 + q.x1) * towards[0] + (q.y0 + q.y1) * towards[1] + (q.z0 + q.z1) * towards[2]) / 2;
      const q = drawn(f);
      for (const b of q.filter((o) => o.i >= QUESTIONS)) {
        for (const a of q.filter((o) => o.i < QUESTIONS && over(o.x0, o.x1, b.x0, b.x1) && over(o.z0, o.z1, b.z0, b.z1))) {
          expect(depth(a), `state ${s}: ${a.i} on ${b.i}`).toBeGreaterThan(depth(b));
        }
      }
    }
  });
  it('arrives at each state without a jump', () => {
    for (let s = 1; s <= LAST; s++) {
      const near = scene.frame(s - 1e-5).blocks;
      scene.frame(s).blocks.forEach((b, i) => {
        if (b.h === 0) return;
        for (const k of ['x', 'y', 'z', 'w', 'h', 'split'] as const) expect(Math.abs(near[i][k] - b[k]), `state ${s} block ${i} ${k}`).toBeLessThan(0.01);
      });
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
      // state 0 carries none: the count table beside it, with its small block icons, explains the blocks
      if (s === 0) expect(marks).toEqual([]);
      else expect(marks.length).toBeGreaterThan(0);
      expect(marks.length).toBeLessThanOrEqual(4);
      expect(new Set(marks.map((m) => m.key)).size).toBe(marks.length);
      for (const m of marks) expect(there.has(m.block), `${s} ${m.key}`).toBe(true);
    }
  });
});
