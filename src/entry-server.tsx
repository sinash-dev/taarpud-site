/** Server entry for the prerender (scripts/postbuild.ts). */
import { renderToString } from 'react-dom/server';
import App from './App';
import { setServerPath } from './lib/util';
import { Guide } from './pages/Guide';
import { provideGuide } from './pages/registry';

provideGuide(Guide);

export { ROUTES, notFoundRoute } from './data/routes';
/** from the bundle, not the source: only the bundle knows the build's switches (SHOW_GERMAN) */
export { headTags } from './lib/seo';

/** HTML for the inside of <div id="root"> at a route path ("/", "/de/crash-test", "/404"). */
export function render(path: string): string {
  setServerPath(path);
  return renderToString(<App />);
}
