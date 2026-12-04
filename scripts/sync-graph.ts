/**
 * Usage: npm run graph:sync <tag>
 * Downloads the public bundle and manifest of a graph release with the gh CLI, validates
 * them, then writes graph-bundle.json (byte for byte), graph-lite.json and graph-manifest.json
 * into src/data/graph. Nothing is written unless everything validates and builds.
 * Repo: $GRAPH_REPO, else "<your gh login>/ai-obligation-graph".
 */
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildLite } from '../src/lib/graphCore';
import type { GraphBundle } from '../src/lib/graphCore';
import { BUNDLE_FILE, sha256Hex, validateRelease } from './lib/graphSync';
import type { ReleaseManifest } from './lib/graphSync';

const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'data', 'graph');

function gh(args: string[]): string {
  return execFileSync('gh', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] });
}

function main(): void {
  const tag = process.argv[2];
  if (!tag || tag.startsWith('-') || !/^[\w.-]+$/.test(tag)) {
    console.error('Usage: npm run graph:sync <tag>   (tag: letters, digits, ".", "_" and "-", not starting with "-")');
    process.exitCode = 1;
    return;
  }
  const repo = process.env.GRAPH_REPO || `${gh(['api', 'user', '-q', '.login']).trim()}/ai-obligation-graph`;
  const dir = mkdtempSync(join(tmpdir(), 'graph-sync-'));
  const tmp: string[] = [];
  try {
    console.log(`Downloading ${tag} from ${repo}`);
    gh(['release', 'download', tag, '-R', repo, '-p', BUNDLE_FILE, '-p', 'manifest.json', '-D', dir]);
    const bytes = readFileSync(join(dir, BUNDLE_FILE));
    const manifest = JSON.parse(readFileSync(join(dir, 'manifest.json'), 'utf8')) as ReleaseManifest;
    const problems = validateRelease(bytes, manifest);
    if (problems.length) {
      console.error('Release rejected, nothing written:\n- ' + problems.join('\n- '));
      process.exitCode = 1;
      return;
    }
    const bundle = JSON.parse(bytes.toString('utf8')) as GraphBundle;
    // Build everything in memory first, so a bad bundle leaves the committed files alone.
    const lite = JSON.stringify(buildLite(bundle)) + '\n';
    const meta =
      JSON.stringify({ tag, graphVersion: bundle.graphVersion, sha256: sha256Hex(bytes) }) + '\n';
    const files: [string, Uint8Array | string][] = [
      ['graph-bundle.json', bytes],
      ['graph-lite.json', lite],
      ['graph-manifest.json', meta],
    ];
    for (const [name, data] of files) {
      const t = join(OUT, `${name}.tmp-${process.pid}`);
      tmp.push(t);
      writeFileSync(t, data);
    }
    files.forEach(([name], i) => renameSync(tmp[i], join(OUT, name)));
    tmp.length = 0;
    console.log(`Synced graph ${bundle.graphVersion} (as of ${bundle.asOf}).`);
  } finally {
    for (const t of tmp) rmSync(t, { force: true });
    rmSync(dir, { recursive: true, force: true });
  }
}

main();
