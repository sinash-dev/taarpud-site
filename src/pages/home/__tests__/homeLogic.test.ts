import { describe, expect, it } from 'vitest';
import { countLabs, filterGroups } from '../homeLogic';

const groups = [{ key: 'a', labs: [1, 2] }, { key: 'b', labs: [3] }, { key: 'c', labs: [4, 5, 6] }];

describe('home family filter', () => {
  it('shows every group for "all"', () => expect(filterGroups(groups, 'all')).toEqual(groups));
  it('shows one group by key', () => expect(filterGroups(groups, 'b')).toEqual([groups[1]]));
  it('falls back to every group for an unknown key', () => expect(filterGroups(groups, 'zzz')).toHaveLength(3));
  it('counts the examples shown', () => { expect(countLabs(groups)).toBe(6); expect(countLabs(filterGroups(groups, 'c'))).toBe(3); });
});
