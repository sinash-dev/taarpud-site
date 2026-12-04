/** Pure validation for a downloaded graph release. Used by scripts/sync-graph.ts and tests. */
import { createHash } from 'node:crypto';

export interface ReleaseManifest { files?: Record<string, { sha256?: string } | undefined> }

export const BUNDLE_FILE = 'graph-bundle.public.json';

export function sha256Hex(bytes: Uint8Array | string): string {
  return createHash('sha256').update(bytes).digest('hex');
}

/** Returns a list of problems. An empty list means the release is safe to copy. */
export function validateRelease(bundleBytes: Uint8Array, manifest: ReleaseManifest): string[] {
  const problems: string[] = [];
  const want = manifest.files?.[BUNDLE_FILE]?.sha256;
  if (!want) problems.push(`manifest has no sha256 for ${BUNDLE_FILE}`);
  else if (sha256Hex(bundleBytes).toLowerCase() !== want.toLowerCase()) {
    problems.push(`sha256 of ${BUNDLE_FILE} does not match the manifest`);
  }
  let b: Record<string, unknown> | null = null;
  try {
    const parsed: unknown = JSON.parse(Buffer.from(bundleBytes).toString('utf8'));
    if (parsed && typeof parsed === 'object') b = parsed as Record<string, unknown>;
  } catch {
    /* reported below */
  }
  if (!b) {
    problems.push('bundle is not a JSON object');
    return problems;
  }
  if (b.schemaVersion !== '1.0') problems.push(`schemaVersion is ${JSON.stringify(b.schemaVersion)}, expected "1.0"`);
  if (b.public !== true) problems.push('public is not true');
  if (typeof b.graphVersion !== 'string' || !b.graphVersion) problems.push('graphVersion is missing');
  if (typeof b.asOf !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(b.asOf)) problems.push('asOf is missing or not an ISO date');
  return problems;
}
