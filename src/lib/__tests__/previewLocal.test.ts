import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { PREVIEW, previewEnv } from '../../../scripts/preview-local';

describe('npm run preview:local', () => {
  it('is a script, not shell syntax that PowerShell and cmd do not have', () => {
    const { scripts } = JSON.parse(readFileSync(new URL('../../../package.json', import.meta.url), 'utf8'));
    expect(scripts['preview:local']).toBe('tsx scripts/preview-local.ts');
  });
  it('builds for the local scan under /taarpud-site/ and takes port 4173 or nothing', () => {
    expect(previewEnv({ BASE_PATH: '/', PATH: 'x' })).toEqual({ PATH: 'x', VITE_SCAN_URL: 'http://localhost:5180/' });
    expect(PREVIEW).toContain('--port 4173 --strictPort');
  });
});
