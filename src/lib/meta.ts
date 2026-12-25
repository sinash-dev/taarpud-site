import { SITE } from '../data/site';
import type { RouteMeta } from '../data/routes';
import { alternates, jsonLdText, ogImageUrl, pageTitle, routeUrl } from './seo';

export { pageTitle };

const setContent = (sel: string, v: string) => document.querySelector(sel)?.setAttribute('content', v);

/** Keep <title> and the head tags in step with client-side navigation (the prerendered head is the first route's). */
export function setDocumentMeta(r: RouteMeta) {
  const title = pageTitle(r);
  const u = routeUrl(r.path);
  document.title = title;
  document.documentElement.lang = r.lang;
  for (const [hreflang, href] of alternates(r)) document.querySelector(`link[rel="alternate"][hreflang="${hreflang}"]`)?.setAttribute('href', href);
  setContent('meta[name="description"]', r.description);
  document.querySelector('link[rel="canonical"]')?.setAttribute('href', u);
  setContent('meta[property="og:title"]', title);
  setContent('meta[property="og:description"]', r.description);
  setContent('meta[property="og:url"]', u);
  setContent('meta[property="og:image"]', ogImageUrl(r.og));
  setContent('meta[property="og:image:alt"]', r.title);
  setContent('meta[name="twitter:title"]', title);
  setContent('meta[name="twitter:description"]', r.description);
  setContent('meta[name="twitter:image"]', ogImageUrl(r.og));
  setContent('meta[name="twitter:image:alt"]', r.title);
  const ld = document.querySelector('script[type="application/ld+json"]');
  if (ld) ld.textContent = jsonLdText(r);
}
