/**
 * End-to-end and accessibility checks against the built site (`vite preview`).
 * The build must exist first: `npm run build` (it also prerenders), or run `npm run qa` which does both.
 */
import { defineConfig, devices } from '@playwright/test';

const chrome = devices['Desktop Chrome'];

export default defineConfig({
  testDir: 'e2e',
  retries: process.env.CI ? 1 : 0,
  timeout: 60_000,
  reporter: 'list',
  use: {
    baseURL: 'http://localhost:4173/taarpud-site/',
    trace: 'off',
  },
  webServer: {
    command: 'npx vite preview --port 4173 --strictPort',
    port: 4173,
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
  projects: [
    {
      name: 'desktop',
      testIgnore: ['**/webgl.spec.ts'],
      use: { ...chrome, viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' },
    },
    {
      // touch-less Desktop Chrome at a phone width: exercises the responsive CSS without mobile emulation
      name: 'mobile',
      testIgnore: ['**/webgl.spec.ts'],
      use: { ...chrome, viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' },
    },
    {
      // software GL and motion allowed: the only project that boots the three.js engine
      name: 'desktop-gl',
      testMatch: ['**/webgl.spec.ts', '**/no-webgl2.spec.ts'],
      use: {
        ...chrome,
        viewport: { width: 1440, height: 900 },
        reducedMotion: 'no-preference',
        launchOptions: { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] },
      },
    },
  ],
});
