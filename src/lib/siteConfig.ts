/**
 * Where the site lives. Pure, so vite.config.ts, scripts/postbuild.ts and the app share one rule.
 * - No custom domain: GitHub Pages. Base path /ai-risk-observatory/, no CNAME file.
 * - Custom domain: base path /, origin https://<domain>/, and a CNAME file in the build.
 * BASE_PATH (basePathEnv) always wins over the base path chosen here.
 */
export const GH_PAGES_BASE = '/ai-risk-observatory/';
export const GH_PAGES_ORIGIN = 'https://sinash-dev.github.io/ai-risk-observatory/';

export interface SiteConfig {
  /** Vite base: always starts and ends with "/" */
  base: string;
  /** canonical origin including the base on GitHub Pages, ends with "/" */
  origin: string;
  /** contents of the CNAME file, or null when there is no custom domain */
  cname: string | null;
}

/** "https://Example.com/" -> "example.com"; returns "" when nothing usable is left. */
export function cleanDomain(domain: string): string {
  return domain.trim().replace(/^[a-z]+:\/\//i, '').replace(/[/?#].*$/, '').toLowerCase();
}

export function siteConfig(domain: string, basePathEnv?: string): SiteConfig {
  const d = cleanDomain(domain);
  const env = basePathEnv === undefined ? undefined : '/' + basePathEnv.replace(/^\/+|\/+$/g, '') + '/';
  const base = env === undefined ? (d ? '/' : GH_PAGES_BASE) : env === '//' ? '/' : env;
  return d ? { base, origin: `https://${d}/`, cname: d } : { base, origin: GH_PAGES_ORIGIN, cname: null };
}

/**
 * Inline script for 404.html. After the move, GitHub Pages sends old github.io links to the
 * custom domain and keeps the /ai-risk-observatory/ prefix. This drops the prefix and keeps query and hash.
 */
export function legacyRedirectScript(prefix = GH_PAGES_BASE): string {
  const p = JSON.stringify(prefix);
  // String.raw keeps the backslashes of the regular expression. Leading slashes and backslashes are dropped, so the result cannot become //host.
  return String.raw`(function(){var p=${p},l=location;if(l.pathname.indexOf(p)===0){l.replace('/'+l.pathname.slice(p.length).replace(/^[\/\\]+/,'')+l.search+l.hash);}})();`;
}
