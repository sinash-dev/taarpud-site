/** Compares src/content/copy with its source, the docs/copy folder of the workbench. Used by scripts/copy-check.ts. */
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

/** local file -> source file, for both languages */
const source = (lang: string, name: string) => (name === 'guide-body.md' ? join('guide', `${lang}.md`) : join('site', lang, name));

/** One line per file that differs, is missing here or is gone from the source. Empty: in step. */
export function copyDrift(local: string, docs: string): string[] {
  const drift: string[] = [];
  for (const lang of ['en', 'de']) {
    const here = readdirSync(join(local, lang));
    const there = [...readdirSync(join(docs, 'site', lang)), 'guide-body.md'];
    for (const name of new Set([...here, ...there])) {
      const from = join(docs, source(lang, name));
      if (!here.includes(name)) drift.push(`${lang}/${name}: not taken over yet`);
      else if (!existsSync(from)) drift.push(`${lang}/${name}: no longer in the source`);
      else if (!readFileSync(join(local, lang, name)).equals(readFileSync(from))) drift.push(`${lang}/${name}: differs from ${from}`);
    }
  }
  return drift;
}
