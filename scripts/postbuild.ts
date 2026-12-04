/**
 * Runs after `vite build`.
 * - writes dist/<route>/index.html for every route (root for "/"), with route title, description, canonical and Open Graph tags
 * - writes 404.html, sitemap.xml, robots.txt, and renders Open Graph images to dist/og/*.png
 * - preloads the page chunk of each route (never the three.js chunk)
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { ROUTES, type RouteMeta } from '../src/data/routes';
import { CUSTOM_DOMAIN, SITE } from '../src/data/site';
import { pageTitle } from '../src/lib/meta';
import { legacyRedirectScript, siteConfig } from '../src/lib/siteConfig';
import { renderOgImages } from './og';

const DIST = 'dist';
const CONFIG = siteConfig(CUSTOM_DOMAIN, process.env.BASE_PATH);
const SITE_URL = CONFIG.origin; // ends with '/'
const TODAY = new Date().toISOString().slice(0, 10);
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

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
const PAGE_FILE: Record<string, string> = { '': 'Home', 'deal-unblocker': 'DealUnblocker', 'crash-test': 'CrashTest', 'shadow-ai': 'ShadowAI', legal: 'Legal' };
const entryChunks = new Set<string>(Object.values(manifest).filter((e) => e.isEntry).flatMap((e) => [e.file, ...(e.imports ?? []).map((k) => manifest[k]?.file)]));
function chunksFor(src: string, out = new Set<string>()) {
  const e = manifest[src];
  if (!e || out.has(e.file)) return out;
  out.add(e.file);
  for (const k of e.imports ?? []) chunksFor(k, out);
  return out;
}
function preloadsFor(path: string) {
  const seg = path.replace(/^\//, '');
  const pf = PAGE_FILE[seg];
  if (!pf) return [];
  const files = chunksFor(`src/pages/${pf}.tsx`);
  return [...files].filter((f) => f.endsWith('.js') && !entryChunks.has(f) && !/vendor-3d/.test(f)).map((f) => `<link rel="modulepreload" crossorigin href="${base}${f}" />`);
}

const routeUrl = (p: string) => SITE_URL + (p === '/' ? '' : p.replace(/^\//, '') + '/');

function page(r: RouteMeta, opts: { noindex?: boolean; title?: string } = {}) {
  const title = opts.title ?? pageTitle(r);
  const u = routeUrl(r.path);
  const img = `${SITE_URL}og/${r.og}.png`;
  const head = [
    `<link rel="canonical" href="${u}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${SITE.name}" />`,
    `<meta property="og:title" content="${esc(title)}" />`,
    `<meta property="og:description" content="${esc(r.description)}" />`,
    `<meta property="og:url" content="${u}" />`,
    `<meta property="og:image" content="${img}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    manrope ? `<link rel="preload" href="${base}assets/${manrope}" as="font" type="font/woff2" crossorigin />` : '',
    serif ? `<link rel="preload" href="${base}assets/${serif}" as="font" type="font/woff2" crossorigin />` : '',
    opts.noindex ? `<meta name="robots" content="noindex" />` : '',
    ...preloadsFor(r.path),
  ].filter(Boolean).join('\n    ');
  return template
    .replace(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`)
    .replace(/<meta name="description" content="[^"]*" \/>/, `<meta name="description" content="${esc(r.description)}" />`)
    .replace('</head>', `    ${head}\n  </head>`)
    // a static first paint (brand, title); React replaces it when it starts
    .replace('<div id="root"></div>', `<div id="root"><div class="shell"><div class="header"><div class="wrap header-in"><span class="brand">Tarpud</span></div></div><div class="wrap shell-main"><h1>${esc(r.title)}</h1></div></div></div>\n    <noscript><p style="padding:16px">This site needs JavaScript to show its pages.</p></noscript>`);
}

for (const r of ROUTES) {
  if (r.path === '/') continue;
  const file = join(DIST, r.path.slice(1), 'index.html');
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, page(r));
}
// the home page overwrites the template last, so the template is read before this point
writeFileSync(join(DIST, 'index.html'), page(ROUTES[0]));

// With a custom domain, old github.io links arrive as /tarpud-site/<path>; 404.html sends them to /<path>.
const notFound = page({ path: '/404', title: 'Page not found', description: 'This page does not exist. Start again from the home page.', og: 'default' }, { noindex: true, title: 'Page not found · Tarpud' });
writeFileSync(join(DIST, '404.html'), CONFIG.cname ? notFound.replace('<head>', `<head>
    <script>${legacyRedirectScript()}</script>`) : notFound);
if (CONFIG.cname) writeFileSync(join(DIST, 'CNAME'), CONFIG.cname + '\n');

writeFileSync(join(DIST, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${ROUTES.map((r) => `  <url><loc>${routeUrl(r.path)}</loc><lastmod>${TODAY}</lastmod></url>`).join('\n')}
</urlset>
`);
writeFileSync(join(DIST, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${SITE_URL}sitemap.xml\n`);

const n = await renderOgImages(ROUTES, join(DIST, 'og'));
rmSync(join(DIST, '.vite'), { recursive: true, force: true }); // build manifest is not published
console.log(`postbuild: ${ROUTES.length} route pages, 404, sitemap, robots, ${n} OG images`);
