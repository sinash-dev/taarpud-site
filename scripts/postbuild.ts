/**
 * Runs after `vite build && vite build --ssr` (npm "postbuild" hook).
 * - prerenders every route with the SSR bundle (dist-ssr/entry-server.js) into dist/<route>/index.html (root for "/"),
 *   with the route's title, description, canonical, Open Graph, Twitter and JSON-LD tags
 * - writes 404.html (prerendered not-found page, noindex), sitemap.xml, robots.txt, CNAME (custom domain only)
 * - renders the Open Graph cards, logo and apple-touch-icon with resvg
 * - preloads the page chunk of each route (never the three.js chunk)
 * - removes dist-ssr and the build manifest
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { ROUTES, type RouteMeta } from '../src/data/routes';
import { CUSTOM_DOMAIN } from '../src/data/site';
import { escAttr, headTags, routeUrl, THEME_COLORS } from '../src/lib/seo';
import { legacyRedirectScript, siteConfig } from '../src/lib/siteConfig';
import { renderOgImages } from './og';

const DIST = 'dist';
const SSR = 'dist-ssr';
const CONFIG = siteConfig(CUSTOM_DOMAIN, process.env.BASE_PATH);
const SITE_URL = CONFIG.origin; // ends with '/'
const TODAY = new Date().toISOString().slice(0, 10);

const ssrEntry = join(SSR, 'entry-server.js');
if (!existsSync(ssrEntry)) throw new Error(`${ssrEntry} is missing: run "npm run build" (it builds the SSR bundle first)`);
const { render } = (await import(pathToFileURL(resolve(ssrEntry)).href)) as { render: (path: string) => string };

const template = readFileSync(join(DIST, 'index.html'), 'utf8');
const assets = readdirSync(join(DIST, 'assets'));
const manrope = assets.find((f) => /^manrope-latin-wght-normal-.*\.woff2$/.test(f));
const serif = assets.find((f) => /^source-serif-4-latin-wght-normal-.*\.woff2$/.test(f));
const base = template.match(/src="([^"]*)assets\//)?.[1] ?? CONFIG.base;

/* ---- per-route modulepreload of the page chunk ---- */
type ManifestEntry = { file: string; imports?: string[]; isEntry?: boolean };
const manifestPath = join(DIST, '.vite', 'manifest.json');
const manifest: Record<string, ManifestEntry> = existsSync(manifestPath) ? JSON.parse(readFileSync(manifestPath, 'utf8')) : {};
/** route segment -> page source file (keys of the manifest are source paths) */
const PAGE_FILE: Record<string, string> = { '': 'Home', 'deal-unblocker': 'DealUnblocker', 'crash-test': 'CrashTest', 'shadow-ai': 'ShadowAI', legal: 'Legal', '404': 'NotFound' };
const entryChunks = new Set<string>(Object.values(manifest).filter((e) => e.isEntry).flatMap((e) => [e.file, ...(e.imports ?? []).map((k) => manifest[k]?.file)]));
function chunksFor(src: string, out = new Set<string>()) {
  const e = manifest[src];
  if (!e || out.has(e.file)) return out;
  out.add(e.file);
  for (const k of e.imports ?? []) chunksFor(k, out);
  return out;
}
function preloadsFor(path: string) {
  const pf = PAGE_FILE[path.replace(/^\//, '')];
  if (!pf) return [];
  const files = chunksFor(`src/pages/${pf}.tsx`);
  return [...files].filter((f) => f.endsWith('.js') && !entryChunks.has(f) && !/vendor-3d/.test(f)).map((f) => `<link rel="modulepreload" crossorigin href="${base}${f}" />`);
}

function page(r: RouteMeta, opts: { noindex?: boolean; title?: string; bare?: boolean } = {}) {
  const title = opts.title ?? undefined;
  const head = [
    `<link rel="apple-touch-icon" href="${base}apple-touch-icon.png" />`,
    manrope ? `<link rel="preload" href="${base}assets/${manrope}" as="font" type="font/woff2" crossorigin />` : '',
    serif ? `<link rel="preload" href="${base}assets/${serif}" as="font" type="font/woff2" crossorigin />` : '',
    ...headTags(r, { noindex: opts.noindex, title, bare: opts.bare }),
    ...preloadsFor(r.path),
  ].filter(Boolean).join('\n    ');
  const themeColors = `<meta name="theme-color" content="${THEME_COLORS.light}" media="(prefers-color-scheme: light)" />\n    <meta name="theme-color" content="${THEME_COLORS.dark}" media="(prefers-color-scheme: dark)" />`;
  const fullTitle = title ?? (r.path === '/' ? r.title : `${r.title} · Tarpud`);
  const out = template
    .replace(/<title>[^<]*<\/title>/, `<title>${escAttr(fullTitle)}</title>`)
    .replace(/<meta name="description" content="[^"]*" \/>/, `<meta name="description" content="${escAttr(r.description)}" />`)
    .replace(/<meta name="theme-color" content="[^"]*" \/>/, themeColors)
    .replace('  </head>', () => `  ${head}\n  </head>`)
    .replace('<div id="root"></div>', () => `<div id="root">${render(r.path)}</div>`);
  if (!out.includes('<div id="root"><')) throw new Error(`prerender of ${r.path} produced no HTML`);
  return out;
}

// The template is read before this loop, so writing the home page last-or-first is safe.
for (const r of ROUTES) {
  const file = r.path === '/' ? join(DIST, 'index.html') : join(DIST, r.path.slice(1), 'index.html');
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, page(r));
}

// 404.html: prerendered not-found page. With a custom domain, old github.io links arrive as /tarpud-site/<path>;
// the inline script sends them to /<path>. It only exists when CNAME is set, and does nothing for other URLs.
const NOT_FOUND: RouteMeta = { path: '/404', title: 'Page not found', description: 'This page does not exist. Start again from the home page.', og: 'default', cta: 'Free scope check' };
const notFound = page(NOT_FOUND, { noindex: true, bare: true, title: 'Page not found · Tarpud' });
writeFileSync(join(DIST, '404.html'), CONFIG.cname ? notFound.replace('<head>', `<head>\n    <script>${legacyRedirectScript()}</script>`) : notFound);
if (CONFIG.cname) writeFileSync(join(DIST, 'CNAME'), CONFIG.cname + '\n');

writeFileSync(join(DIST, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${ROUTES.map((r) => `  <url><loc>${routeUrl(r.path)}</loc><lastmod>${TODAY}</lastmod></url>`).join('\n')}
</urlset>
`);
writeFileSync(join(DIST, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${SITE_URL}sitemap.xml\n`);

const n = await renderOgImages(ROUTES, join(DIST, 'og'));
rmSync(join(DIST, '.vite'), { recursive: true, force: true }); // build manifest is not published
rmSync(SSR, { recursive: true, force: true });
console.log(`postbuild: ${ROUTES.length} prerendered routes, 404, sitemap, robots, ${n} images`);
