import { describe, expect, it } from 'vitest';
import { HUB_LABELS } from './hub';
import { ROUTES } from './routes';

const norm = (p: string) => '/' + p.replace(/^\/+|\/+$/g, '');

describe('routes', () => {
  const paths = new Set(ROUTES.map((r) => norm(r.path)));

  it('registers /de-scoping-sprint with its own OG card, and / with the hub copy', () => {
    const sprint = ROUTES.find((r) => r.path === '/de-scoping-sprint');
    expect(sprint?.og).toBe('de-scoping-sprint');
    expect(sprint?.title).toMatch(/De-Scoping Sprint/);
    expect(ROUTES.find((r) => r.path === '/')?.title).toBe('Taarpud — EU AI Act engineering sprints');
  });

  it('every hub label links to a registered route', () => {
    for (const l of HUB_LABELS) {
      expect(l.href.startsWith('/'), l.id).toBe(true);
      expect(l.href.includes('#'), `${l.id} has no fragment`).toBe(false);
      expect(paths.has(norm(l.href)), `${l.id} -> ${l.href}`).toBe(true);
    }
  });

  it('has unique paths', () => {
    expect(paths.size).toBe(ROUTES.length);
  });
});
