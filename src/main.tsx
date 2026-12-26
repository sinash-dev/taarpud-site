import '@fontsource-variable/manrope';
import '@fontsource/ibm-plex-mono/400.css';
import '@fontsource/ibm-plex-mono/500.css';
import React from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import App from './App';
import { splitLang } from './i18n';
import { routeParts } from './lib/util';
import { loadPage } from './pages/registry';
import './styles.css';

const root = document.getElementById('root')!;
const app = (
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

// The prerendered HTML is already in #root: hydrate it. In `vite dev` #root is empty, and an unknown /de/ address gets the
// English 404.html from the host: both are rendered from scratch.
const address = '/' + routeParts(location.pathname).join('/');
const { lang } = splitLang(address);
// a page with a chunk of its own waits for it; if it does not come, the prerendered page stays as it is
void loadPage(address).then(() => {
  if (root.hasChildNodes() && document.documentElement.lang === lang) hydrateRoot(root, app);
  else createRoot(root).render(app);
});
