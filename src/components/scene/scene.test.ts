import { describe, expect, it } from 'vitest';
import { SAMPLE_APPS, countSample } from '../../data/sample';
import { CUBES } from '../logo-hub/layout';
import {
  CUBE_OF, blockOnCell, GROUPED, LAST, STATES, fitAt, asks, bounds, fit, flight, progressFromScroll, bandPassed, groupArrives, COLORS, SHADE_FRONT, SHADE_SIDE, shade, project, sceneFrame, settled, solids, topOf, weight,
} from './scene';

const each = (state: number) => SAMPLE_APPS.map((a, i) => ({ app: a, block: settled(state, i) }));

describe('one block is one app', () => {
  it('the list and the logo have the same number of members', () => {
    expect(SAMPLE_APPS).toHaveLength(CUBES.length);
    for (let s = 0; s < STATES; s++) expect(sceneFrame(s).blocks).toHaveLength(CUBES.length);
  });
  it('has at least one app of every state', () => {
    for (const state of ['none', 'ai', 'ai-ask', 'flag', 'ask', 'unchecked']) expect(SAMPLE_APPS.some((a) => a.state === state), state).toBe(true);
  });
  it('state 0 is the logo', () => {
    sceneFrame(0).blocks.forEach((b, i) => expect([b.x, b.z, b.h]).toEqual([CUBES[CUBE_OF[i]].x, CUBES[CUBE_OF[i]].z, CUBES[CUBE_OF[i]].height]));
    expect(new Set(CUBE_OF).size).toBe(CUBES.length);
  });
  it('the block asked for by its cell stands on that cell of the logo', () => {
    for (const cube of CUBES) {
      const b = settled(0, blockOnCell(cube.row, cube.col));
      expect([b.x, b.z]).toEqual([cube.x, cube.z]);
    }
  });
  it('state 1 is an even field, all alike', () => {
    const blocks = each(1).map((e) => e.block);
    expect(new Set(blocks.map((b) => `${b.h}|${b.color}|${b.fill}|${b.edge}|${b.split}`)).size).toBe(1);
    expect(new Set(blocks.map((b) => b.x)).size).toBe(7);
    expect(new Set(blocks.map((b) => b.z)).size).toBe(6);
  });
});

describe('a state never rests on colour alone', () => {
  const form = (state: number) => each(state).map(({ app, block }) => ({ state: app.state, h: block.h, split: block.split, fill: block.fill }));
  for (const state of [2, 4]) {
    it(`state ${state}: height, split and outline tell the states apart`, () => {
      const all = form(state);
      const flag = all.find((f) => f.state === 'flag')!;
      expect(all.every((f) => f.state === 'flag' || f.h < flag.h)).toBe(true);
      for (const f of all) {
        expect(f.split > 0).toBe(asks(f.state));
        expect(f.fill === 0).toBe(f.state === 'unchecked');
      }
      const h = (s: string) => all.find((f) => f.state === s)!.h;
      expect(h('ai')).toBeGreaterThan(h('unchecked'));
      expect(h('none')).toBeLessThan(h('unchecked'));
      expect(h('none')).toBeLessThan(h('ask'));
    });
  }
  it('state 3 keeps the open questions bright and dims the rest', () => {
    for (const { app, block } of each(3)) {
      if (asks(app.state)) expect(block.split).toBeGreaterThan(settled(2, SAMPLE_APPS.indexOf(app)).split);
      else expect(block.fill).toBeLessThan(0.4);
    }
  });
});

describe('the register', () => {
  it('puts every app in one group, red flags first and at the back', () => {
    expect(GROUPED.flatMap((g) => g.apps).sort((a, b) => a - b)).toEqual(SAMPLE_APPS.map((_, i) => i));
    expect(GROUPED[0].apps).toHaveLength(countSample().flag);
    expect(GROUPED[0].apps.length + GROUPED[1].apps.length).toBe(countSample().ai);
    const z = GROUPED.map((g) => settled(4, g.apps[0]).z);
    expect([...z].sort((a, b) => a - b)).toEqual(z);
  });
  it('no two blocks of a settled state overlap', () => {
    for (let s = 0; s < STATES; s++) {
      const all = sceneFrame(s).blocks.flatMap((b, i) => solids(b).map((q) => ({ ...q, i })));
      for (const a of all) for (const b of all) {
        if (a.i >= b.i) continue;
        expect(a.x0 < b.x1 && b.x0 < a.x1 && a.z0 < b.z1 && b.z0 < a.z1, `state ${s}: ${a.i} and ${b.i}`).toBe(false);
      }
    }
  });
});

describe('scroll position to state', () => {
  const anchors = [0, 900, 1800, 2700, 3600];
  it('is each state exactly where its text stands', () => {
    anchors.forEach((y, i) => expect(progressFromScroll(y, anchors)).toBe(i));
  });
  it('holds near a state and is half way half way', () => {
    expect(progressFromScroll(80, anchors)).toBe(0);
    expect(progressFromScroll(1350, anchors)).toBeCloseTo(1.5, 9);
    expect(progressFromScroll(-50, anchors)).toBe(0);
    expect(progressFromScroll(9999, anchors)).toBe(LAST);
  });
  it('never goes backwards while scrolling forwards, and reads the same on the way back', () => {
    const ys = Array.from({ length: 400 }, (_, k) => k * 10);
    const forward = ys.map((y) => progressFromScroll(y, anchors));
    forward.forEach((p, k) => expect(p).toBeGreaterThanOrEqual(forward[k - 1] ?? 0));
    expect([...ys].reverse().map((y) => progressFromScroll(y, anchors))).toEqual([...forward].reverse());
  });
  it('shows the labels of one state at a time', () => {
    for (let p = 0; p <= LAST; p += 0.05) {
      expect([0, 1, 2, 3, 4].filter((s) => weight(s, p) > 0).length).toBeLessThanOrEqual(1);
    }
    expect(weight(2, 2)).toBe(1);
  });
});

describe('the frame between states', () => {
  it('starts and ends on the settled states', () => {
    for (let s = 0; s < LAST; s++) {
      sceneFrame(s + 0.999999).blocks.forEach((b, i) => {
        const to = settled(s + 1, i);
        expect(b.x).toBeCloseTo(to.x, 3);
        expect(b.h).toBeCloseTo(to.h, 3);
      });
    }
  });
  it('the band reaches the left of the field before the right', () => {
    const half = sceneFrame(1.5).blocks;
    const flags = SAMPLE_APPS.map((a, i) => (a.state === 'flag' ? half[i] : null)).filter(Boolean) as typeof half;
    const [left, right] = [...flags].sort((a, b) => a.x - b.x);
    expect(left.h).toBeGreaterThan(right.h);
  });
});

describe('movement', () => {
  /** pairs of standing blocks that share space at a progress */
  const through = (p: number) => {
    const all = sceneFrame(p).blocks.flatMap((b, i) => (b.h > 0.15 ? solids(b).map((q) => ({ ...q, i })) : []));
    const out: string[] = [];
    for (const a of all) for (const b of all) {
      if (a.i < b.i && a.x0 < b.x1 && b.x0 < a.x1 && a.z0 < b.z1 && b.z0 < a.z1 && a.y0 < b.y1 && b.y0 < a.y1) out.push(`${p.toFixed(2)}: ${a.i}/${b.i}`);
    }
    return out;
  };
  for (const [from, name] of [[0, 'logo to list'], [3, 'sorting into the register']] as const) {
    it(`${name}: no block passes through another`, () => {
      const clashes = Array.from({ length: 41 }, (_, k) => through(from + k / 40)).flat();
      expect(clashes).toEqual([]);
    });
  }
  it('sorts the red flags first: half way they stand in their row while the last group still lies flat', () => {
    const half = sceneFrame(3.5).blocks;
    for (const i of GROUPED[0].apps) expect(half[i].z).toBeCloseTo(settled(4, i).z, 3);
    for (const i of GROUPED[4].apps) expect(half[i].h).toBeLessThan(0.1);
  });
});

describe('projection', () => {
  it('no block leaves the picture on the way into the register', () => {
    const boxOf = (_: number, w: number, h: number) => ({ left: 40, top: 40, right: w - 40, bottom: h - 40 });
    for (let p = 3; p <= 4; p += 0.02) {
      const f = sceneFrame(p);
      const t = fitAt(p, 800, 600, boxOf, { lead: (s) => (s === 3 ? 0.18 : 1) });
      const b = bounds(f);
      expect(b.top * t.scale + t.oy, p.toFixed(2)).toBeGreaterThanOrEqual(0);
      expect(b.bottom * t.scale + t.oy, p.toFixed(2)).toBeLessThanOrEqual(600);
    }
  });
  const box = { left: 100, top: 50, right: 700, bottom: 450 };
  it('fits every block into the box it is given', () => {
    for (let s = 0; s < STATES; s++) {
      const f = sceneFrame(s);
      const t = fit(f, box);
      const b = bounds(f);
      expect(b.left * t.scale + t.ox).toBeGreaterThanOrEqual(box.left - 0.01);
      expect(b.right * t.scale + t.ox).toBeLessThanOrEqual(box.right + 0.01);
      expect(b.top * t.scale + t.oy).toBeGreaterThanOrEqual(box.top - 0.01);
      expect(b.bottom * t.scale + t.oy).toBeLessThanOrEqual(box.bottom + 0.01);
    }
  });
  it('looking straight from the front, x stays x and up is up', () => {
    const v = { yaw: 0, pitch: 0 };
    expect(project(2, 0, 0, v)).toEqual([2, 0]);
    expect(project(0, 1, 0, v)[1]).toBeCloseTo(-1, 9);
  });
  it('the flight ends with the block in the middle of the screen, larger than it', () => {
    const f = sceneFrame(0);
    const from = fit(f, box);
    const end = flight(f, from, 5, 1, 800, 500);
    const at = topOf(end.frame.blocks[5], end.frame.view, end.transform);
    expect(at.x).toBeCloseTo(400, 3);
    expect(at.y).toBeCloseTo(250, 3);
    expect(end.transform.scale * end.frame.blocks[5].w).toBeGreaterThan(800);
    expect(end.frame.blocks[6].fill).toBe(0);
  });
});

const channels = (c: number) => [(c >> 16) & 255, (c >> 8) & 255, c & 255];
const luma = (c: number) => { const [r, g, b] = channels(c); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };

describe('the corrections of blueprint v5', () => {
  it('the band of light never turns a face grey: each is coloured or near white', () => {
    for (let p = 1.02; p < 2; p += 0.02) {
      for (const b of sceneFrame(p).blocks) {
        if (b.fill === 0) continue;
        for (const face of [b.color, shade(b.color, SHADE_FRONT, b.shadow), shade(b.color, SHADE_SIDE, b.shadow)]) {
          const c = channels(face);
          expect(Math.max(...c) - Math.min(...c) >= 40 || Math.max(...c) >= 200, `p ${p.toFixed(2)} #${face.toString(16)}`).toBe(true);
        }
      }
    }
  });
  it('state 3: the open questions are clearly the brightest, the rest stays visible', () => {
    const ground = 0x0b1440;
    const seen = (b: { color: number; fill: number }) => luma(b.color) * b.fill + luma(ground) * (1 - b.fill);
    const open = each(3).filter((e) => asks(e.app.state)).map((e) => seen(e.block));
    const rest = each(3).filter((e) => !asks(e.app.state) && e.app.state !== 'unchecked');
    expect(Math.min(...open)).toBeGreaterThan(1.4 * Math.max(...rest.map((e) => seen(e.block))));
    for (const e of rest) expect(e.block.fill).toBeGreaterThanOrEqual(0.3);
    expect(open.length).toBeGreaterThan(0);
    expect(COLORS.askLit).not.toBe(COLORS.ask);
  });
  it('a red flag is complete before anything names it', () => {
    SAMPLE_APPS.forEach((a, i) => {
      if (a.state !== 'flag') return;
      const at = bandPassed(i);
      expect(sceneFrame(at).blocks[i].h).toBeCloseTo(settled(2, i).h, 1);
      expect(sceneFrame(1).blocks[i].h).not.toBeCloseTo(settled(2, i).h, 1);
      expect(at).toBeGreaterThan(1.2);
    });
  });
  it('a group has arrived in its row when its count appears', () => {
    GROUPED.forEach((g, k) => {
      for (const i of g.apps) {
        const now = sceneFrame(groupArrives(k)).blocks[i];
        const end = settled(LAST, i);
        expect(Math.hypot(now.x - end.x, now.z - end.z)).toBeLessThan(0.01);
      }
    });
  });
});
