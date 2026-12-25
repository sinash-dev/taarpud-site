import { defineConfig } from 'vitest/config';

export default defineConfig({
  // German is checked here although it is hidden on the site; src/lib/__tests__/german.test.ts covers the hidden state
  esbuild: { jsx: 'automatic' },
  test: { include: ['src/**/*.test.ts'], environment: 'node', passWithNoTests: true, env: { VITE_SHOW_GERMAN: '1' } },
});
