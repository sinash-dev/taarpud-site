import type { ComponentType } from 'react';

/** Page chunks, loaded on demand. Keys are route paths; "/404" is the not-found page. */
const LOADERS: Record<string, () => Promise<ComponentType>> = {
  '/': () => import('./Home').then((m) => m.Home),
  '/de-scoping-sprint': () => import('./DeScopingSprint').then((m) => m.DeScopingSprint),
  '/deal-unblocker': () => import('./DealUnblocker').then((m) => m.DealUnblocker),
  '/crash-test': () => import('./CrashTest').then((m) => m.CrashTest),
  '/shadow-ai': () => import('./ShadowAI').then((m) => m.ShadowAI),
  '/legal': () => import('./Legal').then((m) => m.Legal),
  '/404': () => import('./NotFound').then((m) => m.NotFound),
};

/** Pages whose chunk has finished loading: rendered directly, with no Suspense step. */
export const loaded = new Map<string, ComponentType>();
const pending = new Map<string, Promise<ComponentType>>();

/** Registry key for a route path; unknown paths use the not-found page. */
export const pageKey = (path: string) => (path in LOADERS ? path : '/404');

export function loadPage(path: string): Promise<ComponentType> {
  const key = pageKey(path);
  const hit = loaded.get(key);
  if (hit) return Promise.resolve(hit);
  let p = pending.get(key);
  if (!p) {
    p = LOADERS[key]().then((c) => {
      loaded.set(key, c);
      return c;
    });
    pending.set(key, p);
  }
  return p;
}
