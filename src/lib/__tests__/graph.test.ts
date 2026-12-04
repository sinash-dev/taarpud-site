import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { FRAMEWORKS } from '../../data/frameworks';
import {
  FW_INSTRUMENTS,
  NOT_IN_GRAPH,
  REVIEWED,
  byId,
  changes,
  controls,
  graphMeta,
  instruments,
  mappingsFor,
  nextDeadlines,
  obligationsFor,
  reviewLabel,
} from '../graph';
import { buildLite, deadlineGroups } from '../graphCore';
import type { GraphBundle } from '../graphCore';
import { instrumentLite, instrumentsLite, liteMeta, nextDeadlinesLite } from '../graphLite';

const dir = resolve(__dirname, '../../data/graph');
const bundlePath = resolve(dir, 'graph-bundle.json');
const litePath = resolve(dir, 'graph-lite.json');
const manifestPath = resolve(dir, 'graph-manifest.json');
const ISO = /^\d{4}-\d{2}-\d{2}$/;

const bundle = JSON.parse(readFileSync(bundlePath, 'utf8')) as GraphBundle;

describe('graph snapshot integrity', () => {
  it('has the snapshot files', () => {
    expect(existsSync(bundlePath), 'graph-bundle.json is missing; run npm run graph:sync <tag>').toBe(true);
    expect(existsSync(litePath), 'graph-lite.json is missing; run npm run graph:sync <tag>').toBe(true);
    expect(existsSync(manifestPath), 'graph-manifest.json is missing; run npm run graph:sync <tag>').toBe(true);
  });

  it('keeps the bundle byte for byte as released', () => {
    const m = JSON.parse(readFileSync(manifestPath, 'utf8')) as { tag: string; graphVersion: string; sha256: string };
    const sha = createHash('sha256').update(readFileSync(bundlePath)).digest('hex');
    expect(sha, 'graph-bundle.json differs from the release: run npm run graph:sync <tag>').toBe(m.sha256);
    expect(m.graphVersion).toBe(bundle.graphVersion);
    expect(m.tag).toBeTruthy();
  });

  it('uses schema 1.0 and is public', () => {
    expect(bundle.schemaVersion).toBe('1.0');
    expect(bundle.public).toBe(true);
    expect(bundle.graphVersion).toBeTruthy();
    expect(bundle.asOf).toMatch(ISO);
  });

  it('uses ISO dates and unique ids', () => {
    const bad: string[] = [];
    const chk = (what: string, v: string | undefined, optional = false) => {
      if (v === undefined && optional) return;
      if (typeof v !== 'string' || !ISO.test(v)) bad.push(`${what}=${String(v)}`);
    };
    for (const o of bundle.obligations) {
      chk(`${o.id}.effectiveFrom`, o.effectiveFrom);
      chk(`${o.id}.effectiveUntil`, o.effectiveUntil, true);
    }
    for (const c of bundle.changes) {
      chk(`${c.id}.date`, c.date);
      chk(`${c.id}.effectiveDate`, c.effectiveDate, true);
    }
    expect(bad).toEqual([]);
    const all = [...bundle.instruments, ...bundle.obligations, ...bundle.controls, ...bundle.changes].map((x) => x.id);
    const dup = all.filter((id, i) => all.indexOf(id) !== i);
    expect(dup, `duplicate ids: ${dup.join(', ')}`).toEqual([]);
  });

  const ids = new Set(bundle.instruments.map((i) => i.id));

  it('maps every framework to the graph or lists it as not in the graph', () => {
    for (const f of FRAMEWORKS) {
      const mapped = (FW_INSTRUMENTS[f.id] ?? []).length > 0;
      const listed = NOT_IN_GRAPH.includes(f.id);
      expect(mapped || listed, `framework ${f.id} is neither mapped nor in NOT_IN_GRAPH`).toBe(true);
      expect(mapped && listed, `framework ${f.id} is both mapped and in NOT_IN_GRAPH`).toBe(false);
    }
  });

  it('maps only instruments that exist in the bundle', () => {
    for (const [fw, list] of Object.entries(FW_INSTRUMENTS)) {
      for (const id of list) expect(ids.has(id), `${fw} maps missing instrument ${id}`).toBe(true);
    }
  });

  it('has no dangling references', () => {
    const obl = new Set(bundle.obligations.map((o) => o.id));
    const ctl = new Set(bundle.controls.map((c) => c.id));
    expect(bundle.obligations.filter((o) => !ids.has(o.instrumentId)).map((o) => o.id)).toEqual([]);
    expect(
      bundle.controlMappings.filter((m) => !obl.has(m.obligationId) || !ctl.has(m.controlId)),
    ).toEqual([]);
    expect(bundle.changes.filter((c) => !ids.has(c.instrumentId)).map((c) => c.id)).toEqual([]);
    const dangling = bundle.changes.flatMap((c) =>
      c.affects.filter((a) => !obl.has(a)).map((a) => `${c.id} -> ${a}`),
    );
    expect(dangling, `change.affects has dangling ids: ${dangling.join(', ')}`).toEqual([]);
    expect(bundle.instruments.filter((i) => i.supersededBy && !ids.has(i.supersededBy)).map((i) => i.id)).toEqual([]);
  });

  it('keeps graph-lite.json in step with the bundle', () => {
    const lite: unknown = JSON.parse(readFileSync(litePath, 'utf8'));
    expect(lite, 'graph-lite.json is out of date: run npm run graph:sync <tag>').toEqual(buildLite(bundle));
  });
});

describe('adapter', () => {
  it('reports the graph version', () => {
    expect(graphMeta()).toEqual({ graphVersion: bundle.graphVersion, asOf: bundle.asOf });
    expect(liteMeta()).toEqual(graphMeta());
  });

  it('lists obligations, controls and mappings', () => {
    expect(instruments()).toHaveLength(bundle.instruments.length);
    const first = bundle.instruments[0].id;
    expect(obligationsFor(first)).toEqual(bundle.obligations.filter((o) => o.instrumentId === first));
    expect(obligationsFor('nope')).toEqual([]);
    const c = controls()[0];
    for (const m of mappingsFor(c.id)) expect(m.controlId).toBe(c.id);
  });

  it('sorts changes newest first', () => {
    const dates = changes().map((c) => c.date);
    expect(dates).toEqual([...dates].sort().reverse());
  });

  it('finds each type by id', () => {
    const i = instruments()[0];
    const o = obligationsFor(i.id)[0];
    const c = controls()[0];
    const ch = changes()[0];
    expect(byId(i.id)).toEqual({ type: 'instrument', item: i });
    expect(byId(o.id)).toEqual({ type: 'obligation', item: o });
    expect(byId(c.id)).toEqual({ type: 'control', item: c });
    expect(byId(ch.id)).toEqual({ type: 'change', item: ch });
    expect(byId('missing')).toBeUndefined();
  });

  it('labels drafts and not reviewed content', () => {
    expect(reviewLabel('machine_draft')).toBe('Draft – not yet reviewed');
    expect(reviewLabel('human_reviewed')).toBeNull();
    expect(reviewLabel('expert_verified')).toBeNull();
    expect(REVIEWED).toEqual(['human_reviewed', 'expert_verified']);
  });
});

describe('deadlines', () => {
  it('starts with the earliest upcoming group in the data', () => {
    const today = '2026-11-28';
    const upcoming = deadlineGroups(bundle).filter((g) => g.date > today);
    const first = [...new Set(upcoming.map((g) => g.date))].sort()[0];
    const d = nextDeadlines(4, today);
    expect(d.length).toBe(Math.min(4, upcoming.length));
    expect(d[0].date).toBe(first);
    expect(d[0].count).toBe(d[0].obligationIds.length);
  });

  it.runIf(graphMeta().graphVersion === '2026.11.0')('graph 2026.11.0: EU AI Act is first on 2026-12-02', () => {
    const d = nextDeadlines(4, '2026-11-28');
    expect(d[0].instrumentId).toBe('eu-ai-act');
    expect(d[0].date).toBe('2026-12-02');
  });

  it('only returns dates after today and sorts them', () => {
    const d = nextDeadlines(50, '2026-11-28');
    expect(d.every((x) => x.date > '2026-11-28')).toBe(true);
    expect(d.map((x) => x.date)).toEqual(d.map((x) => x.date).sort());
    expect(nextDeadlines(0, '2026-11-28')).toEqual([]);
  });

  it('drops groups of a superseded instrument on or after its supersession', () => {
    const all = deadlineGroups(bundle);
    for (const i of bundle.instruments.filter((x) => x.supersededBy)) {
      const starts = all.filter((g) => g.instrumentId === i.supersededBy).map((g) => g.date).sort();
      const mine = all.filter((g) => g.instrumentId === i.id).map((g) => g.date);
      if (starts.length) expect(mine.every((d) => d < starts[starts.length - 1])).toBe(true);
    }
  });

  it.each(['2025-01-01', '2026-11-28', '2027-06-01', '2030-01-01'])(
    'lite matches full on %s',
    (today) => {
      const full = nextDeadlines(1000, today).map(({ obligationIds: _ids, ...rest }) => rest);
      expect(nextDeadlinesLite(1000, today)).toEqual(full);
      expect(nextDeadlinesLite(3, today)).toEqual(full.slice(0, 3));
    },
  );

  it('lite adapter exposes instruments without markets', () => {
    expect(instrumentsLite()).toHaveLength(bundle.instruments.length);
    const src = bundle.instruments[0];
    const i = instrumentLite(src.id);
    expect(i?.shortName).toBe(src.shortName);
    expect(i).not.toHaveProperty('markets');
    expect(instrumentLite('nope')).toBeUndefined();
  });
});

describe('import guard', () => {
  const src = resolve(__dirname, '../..');
  const files = (readdirSync(src, { recursive: true }) as string[])
    .filter((f) => /\.(ts|tsx|js|jsx|mjs)$/.test(f) && !/(^|[\\/])__tests__[\\/]/.test(f))
    .map((f) => join(src, f));
  const rel = (f: string) => relative(src, f).replace(/\\/g, '/');

  it('lets only lib/graph.ts load the full bundle', () => {
    const offenders = files
      .filter((f) => rel(f) !== 'lib/graph.ts')
      .filter((f) => {
        const t = readFileSync(f, 'utf8');
        return /graph-bundle/.test(t) || /import\.meta\.glob[^;]*graph\//.test(t);
      })
      .map(rel);
    expect(offenders).toEqual([]);
    expect(readFileSync(join(src, 'lib/graph.ts'), 'utf8')).toMatch(/graph-bundle\.json/);
  });

  it('keeps the lite modules free of the full adapter', () => {
    for (const name of ['lib/graphLite.ts', 'lib/graphCore.ts', 'lib/graphMap.ts']) {
      const t = readFileSync(join(src, name), 'utf8');
      expect(t, name).not.toMatch(/from\s+['"]\.\/graph['"]/);
      expect(t, name).not.toMatch(/graph-bundle/);
    }
  });

  it('loads the classifier section only through a dynamic import', () => {
    const classify = readFileSync(join(src, 'pages/Classify.tsx'), 'utf8');
    expect(classify).not.toMatch(/^\s*import[^;]*from\s+['"][^'"]*components\/GraphObligations['"]/m);
    expect(classify).not.toMatch(/^\s*import[^;]*from\s+['"][^'"]*lib\/graph['"]/m);
    expect(classify).toMatch(/import\(\s*['"]\.\.\/components\/GraphObligations['"]\s*\)/);
    const statics = files.filter((f) => rel(f) !== 'components/GraphObligations.tsx').filter((f) => /^\s*import[^;]*from\s+['"][^'"]*GraphObligations['"]/m.test(readFileSync(f, 'utf8')));
    expect(statics.map(rel)).toEqual([]);
  });

  it('keeps graphApplicability.ts free of the full adapter', () => {
    const t = readFileSync(join(src, 'lib/graphApplicability.ts'), 'utf8');
    expect(t).not.toMatch(/from\s+['"]\.\/graph['"]/);
    expect(t).not.toMatch(/graph-bundle/);
  });
});
