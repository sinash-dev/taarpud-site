import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { CUSTOM_DOMAIN } from './src/data/site';
import { siteConfig } from './src/lib/siteConfig';

export default defineConfig({
  plugins: [react()],
  // GitHub Pages serves the site under /taarpud-site/. With CUSTOM_DOMAIN set the base is /. BASE_PATH always wins.
  base: siteConfig(CUSTOM_DOMAIN, process.env.BASE_PATH).base,
  build: {
    // manifest lets postbuild preload each route's page chunk
    manifest: true,
    rollupOptions: {
      output: {
        manualChunks(id) {
          // Vite/Rollup helpers must not land in a lazy vendor chunk, or the entry would preload it
          if (id.includes('vite/preload-helper') || id.includes('commonjsHelpers') || id.includes('vite/modulepreload-polyfill')) return 'vendor-react';
          if (/node_modules[\/]react(-dom)?[\/]|node_modules[\/]scheduler[\/]/.test(id)) return 'vendor-react';
          if (id.includes('node_modules/three/')) return 'vendor-3d';
        },
      },
    },
  },
});
