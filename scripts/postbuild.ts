/**
 * Runs after `vite build && vite build --ssr` (npm "postbuild" hook).
 * - prerenders every route with the SSR bundle (dist-ssr/entry-server.js) into dist/<route>/index.html (root for "/"),
 *   with the route's title, description, canonical, Open Graph, Twitter and JSON-LD tags
 * - writes 404.html (prerendered not-found page, noindex), sitemap.xml, robots.txt, CNAME (custom domain only)
 * - renders the Open Graph cards, logo and apple-touch-icon with resvg
 * - preloads the latin Manrope font
 * - removes dist-ssr and the build manifest
 * - fails a public build that links to scan/ without public/scan (the scan app, served as it is, never prerendered)
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import type { RouteMeta } from '../src/data/routes';
import { CUSTOM_DOMAIN } from '../src/data/site';
import { escAttr, pageTitle, routeUrl } from '../src/lib/seo';
import { checkScanFolder, checkScanUrl } from '../src/lib/scanUrl';
import { legacyRedirectScript, siteConfig } from '../src/lib/siteConfig';
import { renderOgImages } from './og';

const DIST = process.env.OUT_DIR || 'dist';
const SSR = 'dist-ssr';
const CONFIG = siteConfig(CUSTOM_DOMAIN, process.env.BASE_PATH);
const SITE_URL = CONFIG.origin; // ends with '/'
const TODAY = new Date().toISOString().slice(0, 10);

const ssrEntry = join(SSR, 'entry-server.js');
if (!existsSync(ssrEntry)) throw new Error(`${ssrEntry} is missing: run "npm run build" (it builds the SSR bundle first)`);
// routes and their texts come from the SSR bundle, which is where the copy files are readable
const { render, ROUTES, notFoundRoute, headTags } = (await import(pathToFileURL(resolve(ssrEntry)).href)) as typeof import('../src/entry-server');

// these two fail the build (and so the deploy) before anything is published
checkScanUrl(process.env.VITE_SCAN_URL ?? '', process.env); // the default, BASE/scan/, is this site itself
const hasScan = existsSync(join(DIST, 'scan', 'index.html'));

const template = readFileSync(join(DIST, 'index.html'), 'utf8');
const assets = readdirSync(join(DIST, 'assets'));
const font = assets.find((f) => /^manrope-latin-wght-normal-.*\.woff2$/.test(f));
if (!font) throw new Error('the Manrope font is missing from the build');
const base = template.match(/src="([^"]*)assets\//)?.[1] ?? CONFIG.base;

function page(r: RouteMeta, opts: { noindex?: boolean; title?: string; bare?: boolean } = {}) {
  const head = [
    `<link rel="apple-touch-icon" href="${base}apple-touch-icon.png" />`,
    font ? `<link rel="preload" href="${base}assets/${font}" as="font" type="font/woff2" crossorigin />` : '',
    ...headTags(r, { noindex: opts.noindex, title: opts.title, bare: opts.bare }),
  ].filter(Boolean).join('\n    ');
  const fullTitle = opts.title ?? pageTitle(r);
  const html = render(r.path);
  const out = template
    .replace('<html lang="en">', `<html lang="${r.lang}">`)
    .replace(/<title>[^<]*<\/title>/, `<title>${escAttr(fullTitle)}</title>`)
    .replace(/<meta name="description" content="[^"]*" \/>/, `<meta name="description" content="${escAttr(r.description)}" />`)
    .replace('  </head>', () => `  ${head}\n  </head>`)
    .replace('<div id="root"></div>', () => `<div id="root">${html}</div>`);
  if (!out.includes('<div id="root"><')) throw new Error(`prerender of ${r.path} produced no HTML`);
  return out;
}

checkScanFolder(page(ROUTES[0]), base, process.env, hasScan);

// The template is read before this loop, so writing the home page last-or-first is safe.
for (const r of ROUTES) {
  const file = r.path === '/' ? join(DIST, 'index.html') : join(DIST, r.path.slice(1), 'index.html');
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, page(r));
}

// 404.html: prerendered not-found page. With a custom domain, old github.io links arrive as /taarpud-site/<path>;
// the inline script sends them to /<path>. It only exists when CNAME is set, and does nothing for other URLs.
const notFound = page(notFoundRoute('en'), { noindex: true, bare: true });
writeFileSync(join(DIST, '404.html'), CONFIG.cname ? notFound.replace('<head>', `<head>\n    <script>${legacyRedirectScript()}</script>`) : notFound);
if (CONFIG.cname) writeFileSync(join(DIST, 'CNAME'), CONFIG.cname + '\n');

writeFileSync(join(DIST, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[...ROUTES.map((r) => routeUrl(r.path)), `${SITE_URL}workbench/`, ...(hasScan ? [`${SITE_URL}scan/`] : [])].map((loc) => `  <url><loc>${loc}</loc><lastmod>${TODAY}</lastmod></url>`).join('\n')}
</urlset>
`);
writeFileSync(join(DIST, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${SITE_URL}sitemap.xml\n`);

const n = await renderOgImages(ROUTES, join(DIST, 'og'));
rmSync(join(DIST, '.vite'), { recursive: true, force: true }); // build manifest is not published
rmSync(SSR, { recursive: true, force: true });
console.log(`postbuild: ${ROUTES.length} prerendered routes, 404, sitemap, robots, ${n} images`);
