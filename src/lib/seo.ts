/**
 * Everything that goes into <head> per route: URLs, JSON-LD and the tag list.
 * Pure (no DOM), so scripts/postbuild.ts and the client-side route change share one source.
 */
import type { RouteMeta } from '../data/routes';
import { langPath } from '../i18n';
import { CONTACT_EMAIL, LINKEDIN_URL, PRICES, SHOW_GERMAN, SITE, isPlaceholderEmail } from '../data/site';

/** Full <title>: the approved copy writes it whole. */
export const pageTitle = (r: Pick<RouteMeta, 'title'>): string => r.title;

/** Absolute canonical URL of a route: "/crash-test" -> "https://…/crash-test/". */
export const routeUrl = (path: string) => SITE.url + (path === '/' ? '' : path.replace(/^\/+|\/+$/g, '') + '/');
export const ogImageUrl = (og: string) => `${SITE.url}og/${og}.png`;
/** The same page in each language, for hreflang. English is the default. With one language there is nothing to list. */
export function alternates(r: Pick<RouteMeta, 'page'>): [string, string][] {
  if (!SHOW_GERMAN) return [];
  const en = routeUrl(langPath(r.page, 'en'));
  return [['en', en], ['de', routeUrl(langPath(r.page, 'de'))], ['x-default', en]];
}
export const LOGO_URL = `${SITE.url}og/logo.png`;
export const ORG_ID = `${SITE.url}#org`;

/** The sprint pages and the price each one quotes (keys of PRICES, never numbers). The scan's paid offers are on request. */
const SERVICES: Record<string, keyof typeof PRICES> = {
  '/de-scoping-sprint': 'descopeFounding',
  '/deal-unblocker': 'dealPack',
  '/crash-test': 'crashFounding',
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
export function jsonLd(r: Pick<RouteMeta, 'path' | 'page' | 'title' | 'description' | 'heading'>): Record<string, unknown> {
  const graph: Record<string, unknown>[] = [organization()];
  const svc = SERVICES[r.page];
  const u = routeUrl(r.path);
  if (svc) {
    const price = PRICES[svc];
    graph.push({
      '@type': 'Service',
      '@id': `${u}#service`,
      name: r.heading,
      description: r.description,
      url: u,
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
  } else if (r.page === '/legal') {
    graph.push({ '@type': 'WebPage', '@id': `${u}#webpage`, url: u, name: pageTitle(r), description: r.description, publisher: { '@id': ORG_ID } });
  }
  return { '@context': 'https://schema.org', '@graph': graph };
}

/** JSON for a <script type="application/ld+json">: "<" is escaped so the text can never close the tag. */
export const jsonLdText = (r: Pick<RouteMeta, 'path' | 'page' | 'title' | 'description' | 'heading'>) =>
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
    ...(opts.bare
      ? []
      : [`<link rel="canonical" href="${u}" />`, ...alternates(r).map(([l, href]) => `<link rel="alternate" hreflang="${l}" href="${href}" />`)]),
    m('og:type', 'website', 'property'),
    m('og:site_name', SITE.name, 'property'),
    m('og:locale', r.lang === 'de' ? 'de_DE' : 'en_GB', 'property'),
    m('og:title', title, 'property'),
    m('og:description', r.description, 'property'),
    ...(opts.bare ? [] : [m('og:url', u, 'property')]),
    m('og:image', img, 'property'),
    m('og:image:type', 'image/png', 'property'),
    m('og:image:width', '1200', 'property'),
    m('og:image:height', '630', 'property'),
    m('og:image:alt', opts.ogAlt ?? r.title, 'property'),
    m('twitter:card', 'summary_large_image'),
    m('twitter:title', title),
    m('twitter:description', r.description),
    m('twitter:image', img),
    m('twitter:image:alt', opts.ogAlt ?? r.title),
    ...(opts.noindex ? ['<meta name="robots" content="noindex" />'] : []),
    ...(opts.bare ? [] : [`<script type="application/ld+json">${jsonLdText(r)}</script>`]),
  ];
}
