import { cpSync, mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, describe, expect, it } from 'vitest';
import { copyDrift } from '../copyCheck';

const local = fileURLToPath(new URL('../../content/copy', import.meta.url));
const docs = mkdtempSync(join(tmpdir(), 'copy-check-'));
for (const lang of ['en', 'de']) {
  mkdirSync(join(docs, 'site', lang), { recursive: true });
  mkdirSync(join(docs, 'guide'), { recursive: true });
  for (const name of readdirSync(join(local, lang))) {
    cpSync(join(local, lang, name), name === 'guide-body.md' ? join(docs, 'guide', `${lang}.md`) : join(docs, 'site', lang, name));
  }
}
afterAll(() => rmSync(docs, { recursive: true, force: true }));

describe('copy:check', () => {
  it('passes on equal files and names every way the source can move on', () => {
    expect(copyDrift(local, docs)).toEqual([]);
    writeFileSync(join(docs, 'site', 'de', 'home.md'), 'changed');
    writeFileSync(join(docs, 'site', 'en', 'new-page.md'), 'new');
    rmSync(join(docs, 'site', 'en', 'footer.md'));
    writeFileSync(join(docs, 'guide', 'en.md'), 'changed');
    expect(copyDrift(local, docs).map((l) => l.split(' from ')[0]).sort()).toEqual([
      'de/home.md: differs',
      'en/footer.md: no longer in the source',
      'en/guide-body.md: differs',
      'en/new-page.md: not taken over yet',
    ]);
  });
});
