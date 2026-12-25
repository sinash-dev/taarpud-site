/**
 * npm run preview:local: a local look at the site with its scan buttons pointed at the local scan app.
 * A script because `VAR=value command` does not work in PowerShell or cmd. This build is never published.
 */
import { execSync } from 'node:child_process';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const PREVIEW = 'npx vite preview --port 4173 --strictPort';

/** The caller's environment with the local scan address and the site's own base. */
export function previewEnv(env: Record<string, string | undefined>): Record<string, string | undefined> {
  const out: Record<string, string | undefined> = { ...env, VITE_SCAN_URL: 'http://localhost:5180/' };
  delete out.BASE_PATH; // the address promised above is under /taarpud-site/
  return out;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const options = { stdio: 'inherit' as const, env: previewEnv(process.env) as NodeJS.ProcessEnv };
  execSync('npm run build', options);
  execSync(PREVIEW, options);
}
