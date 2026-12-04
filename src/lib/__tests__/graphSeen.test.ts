import { describe, expect, it } from 'vitest';
import { SEEN_KEY, changedSinceLastVisit, markSeen, readSeen, type SeenStore } from '../graphSeen';

const fake = (init: Record<string, string> = {}): SeenStore & { data: Record<string, string> } => {
  const data = { ...init };
  return { data, getItem: (k) => data[k] ?? null, setItem: (k, v) => { data[k] = v; } };
};
const broken: SeenStore = { getItem: () => { throw new Error('blocked'); }, setItem: () => { throw new Error('blocked'); } };

describe('graphSeen', () => {
  it('uses its own key', () => {
    expect(SEEN_KEY).toBe('are-graph-seen');
  });
  it('first visit stores the version and shows no badge', () => {
    const s = fake();
    expect(changedSinceLastVisit('2026.11.0', s)).toBe(false);
    expect(s.data[SEEN_KEY]).toBe('2026.11.0');
  });
  it('same version shows no badge', () => {
    expect(changedSinceLastVisit('2026.11.0', fake({ [SEEN_KEY]: '2026.11.0' }))).toBe(false);
  });
  it('a different version shows the badge and does not mark it seen', () => {
    const s = fake({ [SEEN_KEY]: '2026.10.0' });
    expect(changedSinceLastVisit('2026.11.0', s)).toBe(true);
    expect(s.data[SEEN_KEY]).toBe('2026.10.0');
  });
  it('markSeen clears the badge', () => {
    const s = fake({ [SEEN_KEY]: '2026.10.0' });
    markSeen('2026.11.0', s);
    expect(changedSinceLastVisit('2026.11.0', s)).toBe(false);
  });
  it('survives storage that throws', () => {
    expect(readSeen(broken)).toBeNull();
    expect(() => markSeen('x', broken)).not.toThrow();
    expect(changedSinceLastVisit('x', broken)).toBe(false);
  });
  it('survives missing storage', () => {
    expect(readSeen(null)).toBeNull();
    expect(changedSinceLastVisit('x', null)).toBe(false);
  });
});

describe('header weight', () => {
  it('the header and its hook import only the lite adapter', async () => {
    const { readFileSync } = await import('node:fs');
    const { resolve } = await import('node:path');
    for (const f of ['../../components/Header.tsx', '../useGraphSeen.ts', '../graphSeen.ts']) {
      const t = readFileSync(resolve(__dirname, f), 'utf8');
      expect(t).not.toMatch(/from ['"][^'"]*\/graph['"]/);
      expect(t).not.toMatch(/graph-bundle/);
    }
  });
});
