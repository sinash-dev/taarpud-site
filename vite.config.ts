import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { CUSTOM_DOMAIN } from './src/data/site';
import { siteConfig } from './src/lib/siteConfig';

export default defineConfig({
  plugins: [react()],
  // GitHub Pages serves the site under /ai-risk-observatory/. With CUSTOM_DOMAIN set the base is /. BASE_PATH always wins.
  base: siteConfig(CUSTOM_DOMAIN, process.env.BASE_PATH).base,
  build: {
    // manifest lets postbuild preload each route's page and simulation chunks
    manifest: true,
    rollupOptions: {
      output: {
        manualChunks(id) {
          // Vite/Rollup helpers must not land in a lazy vendor chunk, or the entry would preload it
          if (id.includes('vite/preload-helper') || id.includes('commonjsHelpers') || id.includes('vite/modulepreload-polyfill')) return 'vendor-react';
          if (/node_modules[\/](three|@react-three|d3-geo|d3-array|topojson-client|world-atlas)[\/]/.test(id)) return 'vendor-3d';
          if (/node_modules[\/](react|react-dom|scheduler)[\/]/.test(id)) return 'vendor-react';
          if (/node_modules[\/]framer-motion[\/]/.test(id)) return 'vendor-motion';
        },
      },
    },
  },
});
