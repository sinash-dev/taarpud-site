/**
 * Everything that goes into <head> per route: URLs, JSON-LD and the tag list.
 * Pure (no DOM), so scripts/postbuild.ts and the client-side route change share one source.
 */
import type { RouteMeta } from '../data/routes';
import { CONTACT_EMAIL, LINKEDIN_URL, PRICES, SITE, isPlaceholderEmail } from '../data/site';

/** Full <title>: "Page · Tarpud". The home page uses its own title as it is. */
export function pageTitle(r: Pick<RouteMeta, 'path' | 'title'>): string {
  return r.path === '/' ? r.title : `${r.title} · ${SITE.name}`;
}

/** Absolute canonical URL of a route: "/crash-test" -> "https://…/crash-test/". */
export const routeUrl = (path: string) => SITE.url + (path === '/' ? '' : path.replace(/^\/+|\/+$/g, '') + '/');
export const ogImageUrl = (og: string) => `${SITE.url}og/${og}.png`;
export const LOGO_URL = `${SITE.url}og/logo.png`;
export const ORG_ID = `${SITE.url}#org`;

export const THEME_COLORS = { light: '#f5f4f0', dark: '#0f1216' } as const;

/** The four sales pages and the price each one quotes (keys of PRICES, never numbers). */
const SERVICES: Record<string, { name: string; serviceType: string; price: keyof typeof PRICES }> = {
  '/': { name: '1-Week EU AI Act High-Risk De-Scoping Sprint', serviceType: 'EU AI Act de-scoping', price: 'descopeFounding' },
  '/deal-unblocker': { name: '5-Day Enterprise AI Deal Unblocker', serviceType: 'AI compliance questionnaire response', price: 'dealPack' },
  '/crash-test': { name: '1-Week AI Agent & GenAI Crash-Test', serviceType: 'AI security testing', price: 'crashFounding' },
  '/shadow-ai': { name: '1-Week Shadow AI & LeanIX Register Discovery', serviceType: 'AI application discovery', price: 'shadowUpTo500' },
};

function organization() {
  const org: Record<string, unknown> = {
    '@type': 'Organization',
    '@id': ORG_ID,
    name: SITE.name,
    url: SITE.url,
    logo: LOGO_URL,
  };
  if (CONTACT_EMAIL && !isPlaceholderEmail(CONTACT_EMAIL)) org.email = CONTACT_EMAIL;
  if (LINKEDIN_URL) org.sameAs = [LINKEDIN_URL];
  return org;
}

/** JSON-LD document for a route. */
export function jsonLd(r: Pick<RouteMeta, 'path' | 'title' | 'description'>): Record<string, unknown> {
  const graph: Record<string, unknown>[] = [organization()];
  const svc = SERVICES[r.path];
  const u = routeUrl(r.path);
  if (svc) {
    const price = PRICES[svc.price];
    graph.push({
      '@type': 'Service',
      '@id': `${u}#service`,
      name: svc.name,
      description: r.description,
      url: u,
      serviceType: svc.serviceType,
      areaServed: 'EU',
      provider: { '@id': ORG_ID },
      offers: {
        '@type': 'Offer',
        price,
        priceCurrency: 'EUR',
        url: u,
        priceSpecification: { '@type': 'PriceSpecification', price, priceCurrency: 'EUR', valueAddedTaxIncluded: false },
      },
    });
  } else if (r.path === '/legal') {
    graph.push({ '@type': 'WebPage', '@id': `${u}#webpage`, url: u, name: pageTitle(r), description: r.description, publisher: { '@id': ORG_ID } });
  }
  return { '@context': 'https://schema.org', '@graph': graph };
}

/** JSON for a <script type="application/ld+json">: "<" is escaped so the text can never close the tag. */
export const jsonLdText = (r: Pick<RouteMeta, 'path' | 'title' | 'description'>) =>
  JSON.stringify(jsonLd(r)).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');

export const escAttr = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export interface HeadOptions {
  noindex?: boolean;
  /** full <title>, when it is not pageTitle(route) */
  title?: string;
  /** no canonical, og:url or structured data (the 404 page) */
  bare?: boolean;
  ogAlt?: string;
}

/** The per-route tags that follow the shared ones in index.html (lines, without indentation). */
export function headTags(r: RouteMeta, opts: HeadOptions = {}): string[] {
  const title = opts.title ?? pageTitle(r);
  const u = routeUrl(r.path);
  const img = ogImageUrl(r.og);
  const m = (k: string, v: string, attr = 'name') => `<meta ${attr}="${k}" content="${escAttr(v)}" />`;
  return [
    ...(opts.bare ? [] : [`<link rel="canonical" href="${u}" />`]),
    m('og:type', 'website', 'property'),
    m('og:site_name', SITE.name, 'property'),
    m('og:locale', 'en_GB', 'property'),
    m('og:title', title, 'property'),
    m('og:description', r.description, 'property'),
    ...(opts.bare ? [] : [m('og:url', u, 'property')]),
    m('og:image', img, 'property'),
    m('og:image:type', 'image/png', 'property'),
    m('og:image:width', '1200', 'property'),
    m('og:image:height', '630', 'property'),
    m('og:image:alt', opts.ogAlt ?? `${SITE.name}: ${r.title}`, 'property'),
    m('twitter:card', 'summary_large_image'),
    m('twitter:title', title),
    m('twitter:description', r.description),
    m('twitter:image', img),
    m('twitter:image:alt', opts.ogAlt ?? `${SITE.name}: ${r.title}`),
    ...(opts.noindex ? ['<meta name="robots" content="noindex" />'] : []),
    ...(opts.bare ? [] : [`<script type="application/ld+json">${jsonLdText(r)}</script>`]),
  ];
}
