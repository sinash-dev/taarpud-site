import '@fontsource-variable/manrope';
// headings (Latin, Latin extended and others load only when the text needs them)
import '@fontsource-variable/source-serif-4';
import '@fontsource/ibm-plex-mono/400.css';
import '@fontsource/ibm-plex-mono/500.css';
import React from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import App from './App';
import { loadPage } from './pages/registry';
import { routeParts } from './lib/util';
import './styles.css';

const root = document.getElementById('root')!;
const app = (
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

function start() {
  // The prerendered HTML is already in #root: hydrate it. In `vite dev` #root is empty: render from scratch.
  if (root.hasChildNodes()) hydrateRoot(root, app);
  else createRoot(root).render(app);
}

// Load this route's page chunk first, so the first client render matches the prerendered HTML (no empty frame).
loadPage('/' + routeParts(location.pathname).join('/')).then(start, start);
