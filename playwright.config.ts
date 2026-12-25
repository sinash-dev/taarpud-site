/**
 * End-to-end and accessibility checks against the built site (`vite preview`).
 * The build must exist first: `npm run build` (it also prerenders), or run `npm run qa` which does both.
 */
import { defineConfig, devices } from '@playwright/test';

const PORT = Number(process.env.E2E_PORT ?? 4173);

export default defineConfig({
  testDir: 'e2e',
  retries: process.env.CI ? 1 : 0,
  timeout: 60_000,
  reporter: 'list',
  use: {
    ...devices['Desktop Chrome'],
    baseURL: `http://127.0.0.1:${PORT}/taarpud-site/`,
    viewport: { width: 1440, height: 900 },
    trace: 'off',
  },
  webServer: {
    command: `npx vite preview --host 127.0.0.1 --port ${PORT} --strictPort`,
    url: `http://127.0.0.1:${PORT}/taarpud-site/`,
    // never test somebody else's server
    reuseExistingServer: false,
    timeout: 60_000,
  },
});
