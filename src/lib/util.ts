import { useSyncExternalStore } from 'react';

/* ---------- seeded random and maths ---------- */
export function rng(seed = 1) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** True when the visitor asked the OS for less motion. */
export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/** True when three can run: it needs WebGL 2, and some browsers (e.g. Firefox on software graphics) only offer WebGL 1. */
export function hasWebGL2(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return false;
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return true;
  } catch {
    return false;
  }
}

/* ---------- path router ---------- */
/** Base path of the site, always ending in "/" (e.g. "/taarpud-site/"). */
export const BASE: string = (import.meta.env?.BASE_URL as string | undefined) ?? '/';

function subscribe(cb: () => void) {
  window.addEventListener('popstate', cb);
  window.addEventListener('routechange', cb);
  return () => {
    window.removeEventListener('popstate', cb);
    window.removeEventListener('routechange', cb);
  };
}
const snapshot = () => window.location.pathname + window.location.search + window.location.hash;

/** Location used when rendering on the server (prerender); set it before each render. */
let serverLoc = BASE;
export function setServerPath(path: string) {
  const p = path.replace(/^\/+|\/+$/g, '');
  serverLoc = BASE + (p ? p + '/' : '');
}
// On the server this is the path being rendered. In the browser it is the real location, which is also what hydration
// compares against: the prerendered HTML for a URL always belongs to that URL.
const serverSnapshot = () => (typeof window === 'undefined' ? serverLoc : snapshot());

/** Split a site path ("/crash-test/") into parts relative to BASE. */
export function routeParts(pathname: string) {
  const rel = pathname.startsWith(BASE) ? pathname.slice(BASE.length) : pathname.replace(/^\//, '');
  return rel.split('/').filter(Boolean);
}

/** Current route: path is "/" or "/crash-test" (no trailing slash); hash is the URL fragment ("" or "#faq"). */
export function useRoute() {
  const loc = useSyncExternalStore(subscribe, snapshot, serverSnapshot);
  const i = loc.search(/[?#]/);
  const pathname = i < 0 ? loc : loc.slice(0, i);
  const hi = loc.indexOf('#');
  const hash = hi < 0 ? '' : loc.slice(hi);
  return { path: '/' + routeParts(pathname).join('/'), hash };
}


/** Full URL for a site path: url('/crash-test') -> '/taarpud-site/crash-test/'; url('/') -> BASE. Keeps query and hash. */
export function url(to: string) {
  const m = to.match(/^([^?#]*)(.*)$/)!;
  const path = m[1].replace(/^\/+|\/+$/g, '');
  return BASE + (path ? path + '/' : '') + m[2];
}

export function navigate(to: string, opts: { replace?: boolean } = {}) {
  const target = url(to);
  if (opts.replace) history.replaceState(null, '', target);
  else history.pushState(null, '', target);
  window.dispatchEvent(new Event('routechange'));
  const hashIdx = target.indexOf('#');
  if (hashIdx < 0) window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  else setTimeout(() => document.getElementById(target.slice(hashIdx + 1))?.scrollIntoView({ behavior: 'smooth' }), 120);
}

/** Navigate once an exit animation has finished (or failed: the visitor still goes where they clicked). */
export function navigateAfter(done: Promise<unknown>, to: string, opts: { replace?: boolean } = {}): Promise<void> {
  const go = () => navigate(to, opts);
  return done.then(go, go);
}
