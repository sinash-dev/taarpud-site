import { useEffect, useRef } from 'react';
import { ROUTES, notFoundRoute } from './data/routes';
import { splitLang } from './i18n';
import { navigateWithTransition } from './lib/pageTransition';
import { setDocumentMeta } from './lib/meta';
import { BASE, routeParts, useRoute } from './lib/util';
import { PAGES } from './pages/registry';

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
      if (routeParts(u.pathname)[0] === 'scan') return; // the scan is its own app under BASE/scan/
      e.preventDefault();
      navigateWithTransition('/' + routeParts(u.pathname).join('/') + u.search + u.hash);
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);
}

/** The prerender (src/entry-server.tsx) and the browser render the same tree, so hydration matches. */
export default function App() {
  const { path } = useRoute();
  const { lang, page } = splitLang(path);
  const View = PAGES[page] ?? PAGES['/404'];
  const meta = ROUTES.find((r) => r.path === path) ?? notFoundRoute(lang);
  const shown = useRef(path);

  useEffect(() => {
    setDocumentMeta(meta);
  }, [meta.path]);

  // after a navigation inside the site, a keyboard or screen reader user starts at the new content
  useEffect(() => {
    if (shown.current === path) return;
    shown.current = path;
    if (!location.hash) document.getElementById('main')?.focus({ preventScroll: true });
  }, [path]);

  useLinkInterception();

  return <View key={path} lang={lang} />;
}
