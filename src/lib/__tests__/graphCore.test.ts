import { afterEach, describe, expect, it, vi } from 'vitest';
import { buildLite, deadlineGroups, pickDeadlines, reviewLabel, supersededOn, todayUtc } from '../graphCore';
import type { GraphBundle, GraphChange, GraphInstrument, GraphObligation } from '../graphCore';
import { BUNDLE_FILE, sha256Hex, validateRelease } from '../../../scripts/lib/graphSync';

const inst = (id: string, extra: Partial<GraphInstrument> = {}): GraphInstrument => ({
  id,
  name: id,
  shortName: id.toUpperCase(),
  jurisdiction: 'XX',
  bindingness: 'binding',
  status: 'in_force',
  markets: ['XX'],
  officialUrl: 'https://example.org',
  lastVerified: '2026-01-01',
  review: { status: 'machine_draft' },
  ...extra,
});
const obl = (id: string, instrumentId: string, from: string, extra: Partial<GraphObligation> = {}): GraphObligation => ({
  id,
  instrumentId,
  kind: 'obligation',
  title: id,
  summary: '',
  provisionRefs: [],
  roles: [],
  appliesWhen: true,
  effectiveFrom: from,
  tags: [],
  sourceUrl: 'https://example.org',
  review: { status: 'machine_draft' },
  ...extra,
});
const replaced: GraphChange = {
  id: 'b.replaced',
  date: '2026-05-14',
  effectiveDate: '2027-01-01',
  instrumentId: 'b',
  kind: 'replaced',
  title: '',
  summary: '',
  sourceUrl: '',
  affects: ['b.sec.x'],
  review: { status: 'machine_draft' },
};

const bundle: GraphBundle = {
  graphVersion: 'v',
  asOf: '2026-01-01',
  schemaVersion: '1.0',
  public: true,
  instruments: [inst('a'), inst('b', { supersededBy: 'c' }), inst('c')],
  obligations: [
    obl('a1', 'a', '2027-01-01'),
    obl('a2', 'a', '2027-01-01', { review: { status: 'human_reviewed' } }),
    obl('a3', 'a', '2028-01-01', { effectiveUntil: '2028-01-01' }),
    obl('b1', 'b', '2026-06-30', { effectiveUntil: '2027-01-01' }),
    obl('b2', 'b', '2027-06-01'),
    obl('c1', 'c', '2027-01-01'),
  ],
  controls: [],
  controlMappings: [],
  changes: [{ ...replaced, instrumentId: 'c' }],
};

describe('graphCore', () => {
  it('groups by instrument and date, with the least reviewed status', () => {
    const g = deadlineGroups(bundle);
    const a = g.find((x) => x.instrumentId === 'a' && x.date === '2027-01-01');
    expect(a).toMatchObject({ count: 2, reviewStatus: 'machine_draft', obligationIds: ['a1', 'a2'] });
  });

  it('drops obligations that end on or before they start', () => {
    expect(deadlineGroups(bundle).some((x) => x.date === '2028-01-01')).toBe(false);
  });

  it('drops superseded groups on or after the supersession date', () => {
    const g = deadlineGroups(bundle).filter((x) => x.instrumentId === 'b');
    expect(g.map((x) => x.date)).toEqual(['2026-06-30']);
  });

  it('finds the supersession date: change date, effective date and fallback all differ', () => {
    const b = inst('b', { supersededBy: 'c' });
    const obls = [obl('c1', 'c', '2027-02-01'), obl('c2', 'c', '2027-09-01'), obl('b1', 'b', '2026-01-01')];
    const change: GraphChange = { ...replaced, instrumentId: 'c', date: '2026-05-14', effectiveDate: '2027-03-01', affects: ['b.sec.x', 'c.sec.y'] };
    expect(supersededOn(b, [change], obls)).toBe('2027-03-01');
    expect(supersededOn(b, [], obls)).toBe('2027-02-01');
    expect(supersededOn(b, [{ ...change, affects: ['c.sec.y'] }], obls)).toBe('2027-02-01');
    expect(supersededOn(b, [{ ...change, kind: 'amended' }], obls)).toBe('2027-02-01');
    expect(supersededOn(inst('a'), [change], obls)).toBeUndefined();
    expect(supersededOn(b, [], [])).toBeUndefined();
  });

  it('uses that date to cut deadline groups', () => {
    const obls = [
      obl('b1', 'b', '2027-02-15'),
      obl('b2', 'b', '2027-03-01'),
      obl('b3', 'b', '2027-01-10'),
      obl('c1', 'c', '2027-02-01'),
    ];
    const change: GraphChange = { ...replaced, instrumentId: 'c', date: '2026-05-14', effectiveDate: '2027-03-01', affects: ['b.sec.x'] };
    const g = deadlineGroups({ instruments: [inst('b', { supersededBy: 'c' }), inst('c')], obligations: obls, changes: [change] });
    expect(g.filter((x) => x.instrumentId === 'b').map((x) => x.date).sort()).toEqual(['2027-01-10', '2027-02-15']);
  });

  it('picks upcoming dates in order, first n, ties by short name', () => {
    const groups = deadlineGroups(bundle);
    const name = (id: string) => id.toUpperCase();
    const d = pickDeadlines(groups, name, 10, '2026-12-31');
    expect(d.map((x) => `${x.date} ${x.instrumentId}`)).toEqual(['2027-01-01 a', '2027-01-01 c']);
    expect(pickDeadlines(groups, name, 1, '2026-12-31')).toHaveLength(1);
    expect(pickDeadlines(groups, name, 10, '2027-01-01').every((x) => x.date > '2027-01-01')).toBe(true);
  });

  it('builds a lite file without markets', () => {
    const lite = buildLite(bundle);
    expect(lite.instruments.every((i) => !('markets' in i))).toBe(true);
    expect(lite.deadlines[0]).toEqual({ instrumentId: 'b', date: '2026-06-30', count: 1, reviewStatus: 'machine_draft' });
    expect(lite.graphVersion).toBe('v');
  });

  afterEach(() => vi.useRealTimers());

  it('returns the UTC date near midnight', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-01T23:30:00-05:00'));
    expect(todayUtc()).toBe('2026-12-02');
    vi.setSystemTime(new Date('2026-12-01T23:30:00Z'));
    expect(todayUtc()).toBe('2026-12-01');
  });

  it('labels drafts', () => {
    expect(reviewLabel('whatever')).toBe('Draft – not yet reviewed');
  });
});

describe('validateRelease', () => {
  const good = { schemaVersion: '1.0', public: true, graphVersion: 'x', asOf: '2026-01-01' };
  const make = (obj: unknown) => {
    const bytes = Buffer.from(JSON.stringify(obj));
    return { bytes, manifest: { files: { [BUNDLE_FILE]: { sha256: sha256Hex(bytes) } } } };
  };

  it('accepts a good release', () => {
    const { bytes, manifest } = make(good);
    expect(validateRelease(bytes, manifest)).toEqual([]);
  });

  it('rejects a hash mismatch or a missing manifest entry', () => {
    const { bytes } = make(good);
    expect(validateRelease(bytes, { files: { [BUNDLE_FILE]: { sha256: '00' } } })[0]).toMatch(/does not match/);
    expect(validateRelease(bytes, {})[0]).toMatch(/no sha256/);
  });

  it.each([
    [{ ...good, schemaVersion: '2.0' }, /schemaVersion/],
    [{ ...good, public: false }, /public/],
    [{ ...good, graphVersion: '' }, /graphVersion/],
    [{ ...good, asOf: undefined }, /asOf/],
  ])('rejects %j', (obj, re) => {
    const { bytes, manifest } = make(obj);
    expect(validateRelease(bytes, manifest).join()).toMatch(re);
  });

  it('rejects text that is not JSON', () => {
    const bytes = Buffer.from('nope');
    expect(validateRelease(bytes, { files: { [BUNDLE_FILE]: { sha256: sha256Hex(bytes) } } })).toEqual([
      'bundle is not a JSON object',
    ]);
  });
});
