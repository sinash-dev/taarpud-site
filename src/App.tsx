import { Suspense, lazy, useEffect, type ComponentType, type ReactNode } from 'react';
import { ROUTES } from './data/routes';
import { setDocumentMeta } from './lib/meta';
import { loadPage, loaded, pageKey } from './pages/registry';
import { navigateWithTransition } from './lib/pageTransition';
import { scrollToId, startSmoothScroll } from './lib/scroll';
import { BASE, routeParts, useRoute } from './lib/util';

const lazies = new Map<string, ComponentType>();
/** A page chunk that is loaded already renders directly; otherwise it is loaded behind Suspense. */
function pageFor(path: string): ComponentType {
  const key = pageKey(path);
  // once a lazy wrapper exists it stays in use, so the page is not remounted when its chunk arrives
  let c = lazies.get(key);
  if (c) return c;
  const hit = loaded.get(key);
  if (hit) return hit;
  c = lazy(() => loadPage(key).then((component) => ({ default: component })));
  lazies.set(key, c);
  return c;
}

/** Turn clicks on internal links into client-side navigation. */
function useLinkInterception() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.('a');
      if (!a || a.target || a.hasAttribute('download') || a.hasAttribute('data-full-page')) return;
      const href = a.getAttribute('href');
      if (!href || href.startsWith('#') || href.startsWith('mailto:')) return;
      const u = new URL(a.href, location.href);
      if (u.origin !== location.origin || !u.pathname.startsWith(BASE)) return;
      if (/\.[a-z0-9]{2,5}$/i.test(u.pathname)) return; // files such as images or PDFs
      e.preventDefault();
      navigateWithTransition('/' + routeParts(u.pathname).join('/') + u.search + u.hash);
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);
}

/** Page frame. The prerender (src/entry-server.tsx) and the browser render the same tree, so hydration matches. */
export function Layout({ children }: { children: ReactNode }) {
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      {/* no global header or footer: the hub has its own corners; sales pages and SimplePage bring PageNav + ContactFooter */}
      <Suspense fallback={null}>{children}</Suspense>
    </>
  );
}

export default function App() {
  const { path, hash } = useRoute();
  const meta = ROUTES.find((r) => r.path === path);
  const Page = pageFor(path);

  useEffect(() => {
    if (meta) setDocumentMeta(meta);
    else document.title = 'Page not found · Taarpud';
  }, [meta]);

  // a hash link to an element on the same page (e.g. after a back/forward step)
  useEffect(() => {
    if (!hash) return;
    scrollToId(hash.slice(1));
  }, [path, hash]);

  // Lenis smooth scrolling on sub-pages only (never the hub); a no-op under reduced motion and on touch devices
  const hub = path === '/';
  useEffect(() => (hub ? undefined : startSmoothScroll()), [hub]);

  useLinkInterception();

  return (
    <Layout>
      <Page />
    </Layout>
  );
}
