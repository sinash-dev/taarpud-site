import { describe, expect, it } from 'vitest';
import { PAUSE_KEY, motionStopped, readPaused, writePaused } from '../motion';

const memory = () => {
  const m = new Map<string, string>();
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k), m };
};
const blocked = {
  getItem: () => { throw new Error('blocked'); },
  setItem: () => { throw new Error('blocked'); },
  removeItem: () => { throw new Error('blocked'); },
};

describe('pause motion choice', () => {
  it('starts running and remembers a pause for the session', () => {
    const s = memory();
    expect(readPaused(s)).toBe(false);
    writePaused(true, s);
    expect(s.m.get(PAUSE_KEY)).toBe('1');
    expect(readPaused(s)).toBe(true);
    writePaused(false, s);
    expect(readPaused(s)).toBe(false);
  });
  it('survives blocked storage', () => {
    expect(readPaused(blocked)).toBe(false);
    expect(() => writePaused(true, blocked)).not.toThrow();
  });
  it('stops on pause or on focus inside the scene', () => {
    expect(motionStopped(false, false)).toBe(false);
    expect(motionStopped(true, false)).toBe(true);
    expect(motionStopped(false, true)).toBe(true);
  });
});
