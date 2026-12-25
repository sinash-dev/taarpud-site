import { flushSync } from 'react-dom';
import { splitLang } from '../i18n';
import { loadPage } from '../pages/registry';
import { navigate, prefersReducedMotion, routeParts } from './util';
import { scrollToTopNow } from './scroll';

type VTDocument = Document & { startViewTransition?: (update: () => void) => unknown };

/**
 * Client-side navigation with the page-to-page fade: `document.startViewTransition` (350 ms, see shell.css) when available,
 * otherwise an instant switch. Always lands at the top. Navigation that starts on the hub is left plain (the hub's own camera
 * transition has already covered the cut), and so are hash links and same-page links.
 */
export function navigateWithTransition(to: string) {
  const doc = document as VTDocument;
  const target = '/' + routeParts(to.replace(/[?#].*$/, '')).join('/');
  const here = '/' + routeParts(location.pathname).join('/');
  const plain = !doc.startViewTransition || prefersReducedMotion() || to.includes('#') || splitLang(here).page === '/' || here === target;
  if (plain) {
    navigate(to);
    if (!to.includes('#')) scrollToTopNow();
    return;
  }
  // load the next page chunk first, so the new page is in the DOM when the transition snapshots it
  void loadPage(target).then(
    () => doc.startViewTransition!(() => { flushSync(() => navigate(to)); scrollToTopNow(); }),
    () => navigate(to),
  );
}
