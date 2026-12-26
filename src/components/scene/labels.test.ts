import { describe, expect, it } from 'vitest';
import { spread, arrange } from './labels';

const bounds = { left: 0, top: 0, right: 400, bottom: 300 };

describe('free labels', () => {
  it('stay where they are wished when nothing is in the way, and inside the bounds', () => {
    expect(arrange([{ x: 10, y: 20, w: 100, h: 40 }], bounds)).toEqual([{ x: 10, y: 20 }]);
    expect(arrange([{ x: 390, y: -30, w: 100, h: 40 }], bounds)).toEqual([{ x: 300, y: 0 }]);
  });
  it('never lie on each other, however many ask for the same place', () => {
    const wishes = Array.from({ length: 12 }, () => ({ x: 150, y: 140, w: 120, h: 44 }));
    const out = arrange(wishes, bounds).map((s, i) => s && { ...s, w: wishes[i].w, h: wishes[i].h });
    const placed = out.filter((s) => s !== null);
    expect(placed.length).toBeGreaterThanOrEqual(10);
    for (const [i, a] of placed.entries()) {
      expect(a.x >= 0 && a.y >= 0 && a.x + a.w <= 400 && a.y + a.h <= 300).toBe(true);
      for (const b of placed.slice(i + 1)) expect(a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h).toBe(false);
    }
  });
  it('one that cannot fit is left out, not laid on top', () => {
    expect(arrange([{ x: 0, y: 0, w: 401, h: 10 }], bounds)).toEqual([null]);
  });
});

describe('spread', () => {
  it('keeps a row of labels inside its ends and off each other, in the order of their blocks', () => {
    const wishes = [{ x: 100, w: 90 }, { x: 300, w: 100 }, { x: 420, w: 110 }, { x: 520, w: 155 }];
    const xs = spread(wishes, 4, 660);
    expect(xs[3] + 155).toBeLessThanOrEqual(660);
    for (let i = 1; i < xs.length; i++) expect(xs[i]).toBeGreaterThanOrEqual(xs[i - 1] + wishes[i - 1].w + 6);
    expect(xs[0]).toBe(100);
  });
});
