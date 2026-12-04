/**
 * Runs after `vite build`.
 * - writes dist/<route>/index.html for every route, with route-specific <title>, description, canonical and Open Graph tags
 * - writes 404.html, sitemap.xml, robots.txt, route-manifest.json and updates.xml (RSS)
 * - renders Open Graph images to dist/og/*.png
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { HOME_H1, HOME_LEAD, allRoutes, type RouteMeta } from '../src/data/routes';
import { CUSTOM_DOMAIN, SITE } from '../src/data/site';
import { legacyRedirectScript, siteConfig } from '../src/lib/siteConfig';
import { LOCALES, localePrefix, type LocaleInfo } from '../src/i18n/locales';
import { renderOgImages } from './og';
import { feedItems, jsonFeed, rssFeed } from '../src/lib/changeFeed';
import { changes } from '../src/lib/graph';

const DIST = 'dist';
const CONFIG = siteConfig(CUSTOM_DOMAIN, process.env.BASE_PATH);
const SITE_URL = CONFIG.origin; // ends with '/'
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const template = readFileSync(join(DIST, 'index.html'), 'utf8');
const assets = readdirSync(join(DIST, 'assets'));
const manrope = assets.find((f) => /^manrope-latin-wght-normal-.*\.woff2$/.test(f));
const serif = assets.find((f) => /^source-serif-4-latin-wght-normal-.*\.woff2$/.test(f));
const base = template.match(/src="([^"]*)assets\//)?.[1] ?? CONFIG.base;

/* ---- per-route modulepreload of the page chunk (and the model's simulation chunk) ---- */
type ManifestEntry = { file: string; imports?: string[]; isDynamicEntry?: boolean };
const manifestPath = join(DIST, '.vite', 'manifest.json');
const manifest: Record<string, ManifestEntry> = existsSync(manifestPath) ? JSON.parse(readFileSync(manifestPath, 'utf8')) : {};
const vizSrc = readFileSync(join('src', 'labs', 'viz.ts'), 'utf8');
const VIZ_FILE: Record<string, string> = {};
for (const m of vizSrc.matchAll(/'([\w-]+)':\s*lazy\(\(\) => import\('\.\/(\w+)'\)/g)) VIZ_FILE[m[1]] = `src/labs/${m[2]}.tsx`;
const PAGE_FILE: Record<string, string> = { '': 'Home', model: 'Model', rules: 'Frameworks', compare: 'Compare', basics: 'Basics', glossary: 'Glossary', changes: 'Changes', updates: 'Updates', about: 'About', cases: 'Cases', classify: 'Classify', crosswalk: 'Crosswalk', toolkit: 'Toolkit', tracks: 'Tracks', quiz: 'Quiz', certificate: 'Certificate', start: 'Start', register: 'Register', sectors: 'Sectors', team: 'Team', workshop: 'Workshop', 'for-companies': 'company/Hub', 'trust-kit': 'company/TrustKit', api: 'company/Api', pricing: 'company/Pricing' };
/** Two-segment pages: the first segment is a dispatcher, so preload the page itself. */
const PAGE_FILE_FULL: Record<string, string> = { 'services/assessment': 'company/Assessment' };
const entryChunks = new Set<string>(Object.values(manifest).filter((e) => (e as { isEntry?: boolean }).isEntry).flatMap((e) => [e.file, ...(e.imports ?? []).map((k) => manifest[k]?.file)]));
function chunksFor(src: string, out = new Set<string>()) {
  const e = manifest[src];
  if (!e || out.has(e.file)) return out;
  out.add(e.file);
  for (const k of e.imports ?? []) chunksFor(k, out);
  return out;
}
function preloadsFor(path: string) {
  const [page, param] = path.replace(/^\//, '').split('/');
  const files = new Set<string>();
  const pf = PAGE_FILE_FULL[path.replace(/^\//, '')] ?? PAGE_FILE[page ?? ''];
  if (pf) chunksFor(`src/pages/${pf}.tsx`, files);
  if (page === 'services') chunksFor('src/pages/company/Services.tsx', files);
  if (page === 'model' && param && VIZ_FILE[param]) chunksFor(VIZ_FILE[param], files);
  return [...files].filter((f) => f.endsWith('.js') && !entryChunks.has(f) && !/vendor-3d/.test(f)).map((f) => `<link rel="modulepreload" crossorigin href="${base}${f}" />`);
}

/* ---- languages: pages are built for published languages only (ALL_LOCALES=1 builds every language, for testing) ---- */
const PUB: LocaleInfo[] = LOCALES.filter((l) => l.published || process.env.ALL_LOCALES === '1');
const EN = LOCALES[0];

/** must match the home headline in src/pages/Home.tsx (checked by e2e/journey.spec.ts) */

const fullTitle = (r: RouteMeta) => (r.path === '/' ? r.title : `${r.title} · ${SITE.name}`);
const routeUrl = (p: string, l: LocaleInfo = EN) => SITE_URL + localePrefix(l.code) + (p === '/' ? '' : p.replace(/^\//, '') + '/');

function page(r: RouteMeta, opts: { noindex?: boolean } = {}, l: LocaleInfo = EN) {
  const title = fullTitle(r);
  const u = routeUrl(r.path, l);
  // links between the language versions of this page (only once a second language is published)
  const alternates = PUB.length > 1 && !opts.noindex ? [...PUB.map((x) => `<link rel="alternate" hreflang="${x.tag}" href="${routeUrl(r.path, x)}" />`), `<link rel="alternate" hreflang="x-default" href="${routeUrl(r.path)}" />`] : [];
  const img = `${SITE_URL}og/${r.og}.png`;
  const head = [
    `<link rel="canonical" href="${u}" />`,
    ...alternates,
    `<meta property="og:locale" content="${l.tag.replace('-', '_')}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${SITE.name}" />`,
    `<meta property="og:title" content="${esc(title)}" />`,
    `<meta property="og:description" content="${esc(r.description)}" />`,
    `<meta property="og:url" content="${u}" />`,
    `<meta property="og:image" content="${img}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="theme-color" content="#0f1216" />`,
    `<link rel="alternate" type="application/rss+xml" title="${SITE.name}: updates" href="${base}updates.xml" />`,
    `<link rel="alternate" type="application/rss+xml" title="${SITE.name}: what changed" href="${base}changes.xml" />`,
    `<link rel="alternate" type="application/feed+json" title="${SITE.name}: what changed" href="${base}changes.json" />`,
    manrope ? `<link rel="preload" href="${base}assets/${manrope}" as="font" type="font/woff2" crossorigin />` : '',
    serif ? `<link rel="preload" href="${base}assets/${serif}" as="font" type="font/woff2" crossorigin />` : '',
    opts.noindex ? `<meta name="robots" content="noindex" />` : '',
    ...preloadsFor(r.path),
  ].filter(Boolean).join('\n    ');
  return template
    .replace('<html lang="en">', `<html lang="${l.tag}" dir="${l.dir}">`)
    .replace(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`)
    .replace(/<meta name="description" content="[^"]*" \/>/, `<meta name="description" content="${esc(r.description)}" />`)
    .replace('</head>', `    ${head}\n  </head>`)
    // a static first paint (header, title, description); React replaces it when it starts
    .replace('<div id="root"></div>', `<div id="root"><div class="shell"><div class="header"><div class="wrap header-in"><span class="brand">AI Risk Explorer</span></div></div><div class="wrap shell-main"><h1>${esc(r.path === '/' ? HOME_H1 : r.title)}</h1><p class="lead">${esc(r.path === '/' ? HOME_LEAD : r.description)}</p></div></div></div>\n    <noscript><p style="padding:16px">This site needs JavaScript for its simulations.</p></noscript>`);
}

const routes = allRoutes();
for (const l of PUB) {
  for (const r of routes) {
    const rel = localePrefix(l.code) + (r.path === '/' ? '' : r.path.slice(1) + '/');
    const file = join(DIST, rel, 'index.html');
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, page(r, {}, l));
  }
}
// With a custom domain, old github.io links arrive as /ai-risk-observatory/<path>; 404.html sends them to /<path>.
const notFound = page({ path: '/404', title: 'Page not found', description: 'This page does not exist. Search the site or start from the overview.', og: 'default' }, { noindex: true });
writeFileSync(join(DIST, '404.html'), CONFIG.cname ? notFound.replace('<head>', `<head>
    <script>${legacyRedirectScript()}</script>`) : notFound);
if (CONFIG.cname) writeFileSync(join(DIST, 'CNAME'), CONFIG.cname + '\n');

writeFileSync(join(DIST, 'route-manifest.json'), JSON.stringify(routes.map((r) => ({ path: r.path === '/' ? '/' : r.path + '/', title: fullTitle(r) })), null, 2));

writeFileSync(join(DIST, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"${PUB.length > 1 ? ' xmlns:xhtml="http://www.w3.org/1999/xhtml"' : ''}>
${PUB.flatMap((l) => routes.map((r) => `  <url><loc>${routeUrl(r.path, l)}</loc><lastmod>${SITE.reviewed}</lastmod>${PUB.length > 1 ? PUB.map((x) => `<xhtml:link rel="alternate" hreflang="${x.tag}" href="${routeUrl(r.path, x)}" />`).join('') : ''}</url>`)).join('\n')}
</urlset>
`);
writeFileSync(join(DIST, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${SITE_URL}sitemap.xml\n`);

// RSS feed of content updates (added in WS9; skipped if the module does not exist yet)
const updatesPath = join('src', 'data', 'updates.ts');
if (existsSync(updatesPath)) {
  const { UPDATES } = await import('../src/data/updates');
  const items = UPDATES.map((u) => `    <item><title>${esc(u.title)}</title><link>${SITE_URL}updates/</link><guid isPermaLink="false">${esc(u.date + ' ' + u.title)}</guid><pubDate>${new Date(u.date + 'T12:00:00Z').toUTCString()}</pubDate><description>${esc(u.body)}</description></item>`).join('\n');
  writeFileSync(join(DIST, 'updates.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>${SITE.name}: updates</title>
    <link>${SITE_URL}</link>
    <description>Content and legal updates to ${SITE.name}.</description>
${items}
  </channel>
</rss>
`);
}

// Feeds of Obligation Graph change events (RSS 2.0 and JSON Feed 1.1)
{
  const items = feedItems(changes(), SITE_URL);
  const base = { title: `${SITE.name}: what changed`, description: `Changes to AI rules, from the Obligation Graph used by ${SITE.name}. Drafts are labelled.` };
  writeFileSync(join(DIST, 'changes.xml'), rssFeed(items, { ...base, siteUrl: SITE_URL, feedUrl: `${SITE_URL}changes.xml` }));
  writeFileSync(join(DIST, 'changes.json'), JSON.stringify(jsonFeed(items, { ...base, siteUrl: SITE_URL, feedUrl: `${SITE_URL}changes.json` }), null, 2) + '\n');
}

const n = await renderOgImages(routes, join(DIST, 'og'));
rmSync(join(DIST, '.vite'), { recursive: true, force: true }); // build manifest is not published
console.log(`postbuild: ${routes.length} route pages x ${PUB.length} language${PUB.length === 1 ? "" : "s"} (${PUB.map((l) => l.code).join(", ")}), 404, sitemap, robots, manifest, ${n} OG images`);
