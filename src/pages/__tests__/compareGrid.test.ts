import { describe, expect, it } from 'vitest';
import { moveCell } from '../Compare';

// 11 topic rows; columns 0 (topic name) and 1..7 (frameworks)
const R = 11, C = 7;

describe('moveCell', () => {
  it('moves one cell with the arrow keys', () => {
    expect(moveCell('ArrowRight', 2, 3, R, C)).toEqual([2, 4]);
    expect(moveCell('ArrowLeft', 2, 3, R, C)).toEqual([2, 2]);
    expect(moveCell('ArrowDown', 2, 3, R, C)).toEqual([3, 3]);
    expect(moveCell('ArrowUp', 2, 3, R, C)).toEqual([1, 3]);
  });
  it('stops at the edges instead of wrapping', () => {
    expect(moveCell('ArrowLeft', 0, 0, R, C)).toBeNull();
    expect(moveCell('ArrowRight', 0, C, R, C)).toBeNull();
    expect(moveCell('ArrowUp', 0, 2, R, C)).toBeNull();
    expect(moveCell('ArrowDown', R - 1, 2, R, C)).toBeNull();
  });
  it('Home and End go to the ends of the row, with Ctrl to the corners', () => {
    expect(moveCell('Home', 4, 5, R, C)).toEqual([4, 0]);
    expect(moveCell('End', 4, 2, R, C)).toEqual([4, C]);
    expect(moveCell('Home', 4, 5, R, C, true)).toEqual([0, 0]);
    expect(moveCell('End', 4, 2, R, C, true)).toEqual([R - 1, C]);
  });
  it('swaps left and right in right-to-left text', () => {
    expect(moveCell('ArrowLeft', 1, 1, R, C, false, true)).toEqual([1, 2]);
    expect(moveCell('ArrowRight', 1, 1, R, C, false, true)).toEqual([1, 0]);
  });
  it('ignores other keys', () => { expect(moveCell('a', 1, 1, R, C)).toBeNull(); });
});
