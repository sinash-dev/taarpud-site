import '@fontsource-variable/manrope';
import '@fontsource/ibm-plex-mono/400.css';
import '@fontsource/ibm-plex-mono/500.css';
import React from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import App from './App';
import { splitLang } from './i18n';
import { routeParts } from './lib/util';
import './styles.css';

const root = document.getElementById('root')!;
const app = (
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

// The prerendered HTML is already in #root: hydrate it. In `vite dev` #root is empty, and an unknown /de/ address gets the
// English 404.html from the host: both are rendered from scratch.
const { lang } = splitLang('/' + routeParts(location.pathname).join('/'));
if (root.hasChildNodes() && document.documentElement.lang === lang) hydrateRoot(root, app);
else createRoot(root).render(app);
