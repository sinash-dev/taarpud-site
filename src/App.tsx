import { Suspense, lazy, useEffect } from 'react';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { ROUTES } from './data/routes';
import { setDocumentMeta } from './lib/meta';
import { BASE, navigate, routeParts, useRoute } from './lib/util';

const Home = lazy(() => import('./pages/Home').then((m) => ({ default: m.Home })));
const DealUnblocker = lazy(() => import('./pages/DealUnblocker').then((m) => ({ default: m.DealUnblocker })));
const CrashTest = lazy(() => import('./pages/CrashTest').then((m) => ({ default: m.CrashTest })));
const ShadowAI = lazy(() => import('./pages/ShadowAI').then((m) => ({ default: m.ShadowAI })));
const Legal = lazy(() => import('./pages/Legal').then((m) => ({ default: m.Legal })));
const NotFound = lazy(() => import('./pages/NotFound').then((m) => ({ default: m.NotFound })));

function PageFor({ path }: { path: string }) {
  switch (path) {
    case '/': return <Home />;
    case '/deal-unblocker': return <DealUnblocker />;
    case '/crash-test': return <CrashTest />;
    case '/shadow-ai': return <ShadowAI />;
    case '/legal': return <Legal />;
    default: return <NotFound />;
  }
}

/** Turn clicks on internal links into client-side navigation. */
function useLinkInterception() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.('a');
      if (!a || a.target || a.hasAttribute('download')) return;
      const href = a.getAttribute('href');
      if (!href || href.startsWith('#') || href.startsWith('mailto:')) return;
      const u = new URL(a.href, location.href);
      if (u.origin !== location.origin || !u.pathname.startsWith(BASE)) return;
      if (/\.[a-z0-9]{2,5}$/i.test(u.pathname)) return; // files such as images or PDFs
      e.preventDefault();
      navigate('/' + routeParts(u.pathname).join('/') + u.search + u.hash);
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);
}

export default function App() {
  const { path, hash } = useRoute();
  const meta = ROUTES.find((r) => r.path === path);

  useEffect(() => {
    if (meta) setDocumentMeta(meta);
    else document.title = 'Page not found · Tarpud';
  }, [meta]);

  // a hash link to an element on the same page (e.g. after a back/forward step)
  useEffect(() => {
    if (!hash) return;
    document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth' });
  }, [path, hash]);

  useLinkInterception();

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <Header />
      <Suspense fallback={null}>
        <PageFor path={path} />
      </Suspense>
      <Footer />
    </>
  );
}
