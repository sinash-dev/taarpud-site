/**
 * npm run e2e:de: the whole browser suite on a build that shows German. It builds into dist-de/, so dist/, which is what
 * gets published, never holds German by accident. Arguments go to Playwright.
 */
import { execSync } from 'node:child_process';

const env = { ...process.env, VITE_SHOW_GERMAN: '1', OUT_DIR: 'dist-de', E2E_PORT: process.env.E2E_PORT ?? '4176' };
const run = (command: string) => execSync(command, { stdio: 'inherit', env });
run('npm run build');
run(['npx playwright test --output=test-results-de', ...process.argv.slice(2)].join(' '));
