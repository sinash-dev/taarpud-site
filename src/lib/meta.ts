import { SITE } from '../data/site';
import type { RouteMeta } from '../data/routes';

/** Full <title>: "Page · Tarpud". The home page uses its own title as it is. */
export function pageTitle(r: Pick<RouteMeta, 'path' | 'title'>): string {
  return r.path === '/' ? r.title : `${r.title} · ${SITE.name}`;
}

/** Keep <title> and the meta description in step with client-side navigation. */
export function setDocumentMeta(r: RouteMeta) {
  document.title = pageTitle(r);
  document.querySelector('meta[name="description"]')?.setAttribute('content', r.description);
}
