import { describe, expect, it } from 'vitest';
import { HUB_LABELS } from './hub';
import { ROUTES } from './routes';

const norm = (p: string) => '/' + p.replace(/^\/+|\/+$/g, '');

describe('routes', () => {
  const paths = new Set(ROUTES.map((r) => norm(r.path)));

  it('keeps every existing route, adds the guide, and gives each a German twin', () => {
    for (const p of ['/', '/de-scoping-sprint', '/deal-unblocker', '/crash-test', '/shadow-ai', '/legal', '/guide']) {
      expect(paths.has(p), p).toBe(true);
      expect(paths.has(p === '/' ? '/de' : `/de${p}`), `de ${p}`).toBe(true);
    }
  });

  it('every label of the hub leads to a route', () => {
    for (const l of HUB_LABELS) expect(paths.has(norm(l.page)), l.page).toBe(true);
  });

  it('has unique paths, titles and Open Graph cards', () => {
    expect(paths.size).toBe(ROUTES.length);
    expect(new Set(ROUTES.map((r) => r.og)).size).toBe(ROUTES.length);
    for (const r of ROUTES) expect(r.title && r.description && r.heading, r.path).toBeTruthy();
  });
});
