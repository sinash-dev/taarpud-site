import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: 'e2e',
  testIgnore: process.env.SHOTS ? [] : ['**/_shot*.spec.ts'],
  retries: 1,
  timeout: 45_000,
  reporter: [['list']],
  use: { baseURL: 'http://localhost:4173', trace: 'off', reducedMotion: 'reduce' },
  webServer: { command: 'npm run preview -- --port 4173 --strictPort', port: 4173, reuseExistingServer: true, timeout: 60_000 },
  projects: [
    { name: 'mobile', testIgnore: ['**/pixels3d.spec.ts'], use: { ...devices['Desktop Chrome'], viewport: { width: 390, height: 844 } } },
    { name: 'desktop', testIgnore: ['**/pixels3d.spec.ts'], use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
    // software GL and motion allowed: the only project that looks at 3D pixels
    {
      name: 'desktop-gl',
      testMatch: ['**/pixels3d.spec.ts'],
      use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 }, reducedMotion: 'no-preference', launchOptions: { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] } },
    },
  ],
});
