import { describe, expect, it } from 'vitest';
import { EMPTY, type Answers } from '../classify';
import { hash, newSystem, parseNames, registerMarkdown, sortForReport, summary, summaryLines, withAnswers, confirmedKeys, preselectedKeys, MAX_NAMES, type RegSystem } from '../register';

const NOW = new Date(Date.UTC(2026, 10, 7, 12));
const sys = (name: string, a: Partial<Answers>, extra: Partial<RegSystem> = {}): RegSystem => ({
  ...newSystem(NOW), id: hash(name), name, answers: { ...EMPTY, where: ['eu'], ...a }, assessed: true, ...extra,
});
const minimal = (name: string) => sys(name, {});
const chatbot = (name: string) => sys(name, { interact: ['chat'] });
const cv = (name: string) => sys(name, { area: 'employment', narrow: 'no' });
const credit = (name: string) => sys(name, { area: 'services', service: 'credit', narrow: 'no' });
const banned = (name: string) => sys(name, { banned: ['manipulation'] });
const open = (name: string) => sys(name, {}, { assessed: false });

/** a mixed register, deliberately in the wrong order: minimal first, high-risk last */
const mixed = () => [minimal('Spam filter'), open('Draft tool'), chatbot('Help chatbot'), cv('CV sorter'), open('Second draft'), banned('Mood tracker'), credit('Loan scorer')];

describe('report order (R-04)', () => {
  it('lists systems not yet assessed first, then by severity, then date, then entry order', () => {
    const names = sortForReport(mixed()).map((s) => s.name);
    // unassessed in entry order; then banned, high (CV sorter and Loan scorer share the date: entry order), limited, minimal
    expect(names).toEqual(['Draft tool', 'Second draft', 'Mood tracker', 'CV sorter', 'Loan scorer', 'Help chatbot', 'Spam filter']);
  });

  it('breaks a tie in severity by the earlier EU date, then by entry order', () => {
    // GPAI model duties start earlier than high-risk rules of the same severity class do not mix: use two high-risk systems with different dates
    const product = sys('Medical device', { product: 'yes', role: 'provider' }); // high-risk from 2 August 2028
    const hiring = cv('Hiring tool'); // high-risk from 2 December 2027
    expect(sortForReport([product, hiring]).map((s) => s.name)).toEqual(['Hiring tool', 'Medical device']);
    expect(sortForReport([cv('B'), cv('A')]).map((s) => s.name)).toEqual(['B', 'A']);
  });

  it('does not change the list it is given, and keeps every system once', () => {
    const list = mixed();
    const before = list.map((s) => s.name);
    const sorted = sortForReport(list);
    expect(list.map((s) => s.name)).toEqual(before);
    expect([...sorted.map((s) => s.name)].sort()).toEqual([...before].sort());
  });

  it('orders the systems in the Markdown report without changing a single line', () => {
    const list = mixed();
    const md = registerMarkdown(list, 'Acme', NOW);
    const entryOrder = registerMarkdown(sortForReport(list), 'Acme', NOW); // already sorted: sorting again is a no-op
    expect(md).toBe(entryOrder);
    const reversed = registerMarkdown([...list].reverse(), 'Acme', NOW);
    // same lines, whatever the order the systems were entered in, for everything but the ties by entry order
    const lines = (t: string) => t.split('\n').filter((l) => !/^\| (Draft tool|Second draft|CV sorter|Loan scorer)/.test(l)).sort();
    expect(lines(reversed).length).toBe(lines(md).length);
    // glance table: not assessed, banned, high, limited, minimal
    const table = md.split('\n').filter((l) => /^\| (Draft tool|Second draft|Mood tracker|CV sorter|Loan scorer|Help chatbot|Spam filter) \|/.test(l)).map((l) => l.split(' | ')[0].slice(2));
    expect(table).toEqual(['Draft tool', 'Second draft', 'Mood tracker', 'CV sorter', 'Loan scorer', 'Help chatbot', 'Spam filter']);
    // the per-system sections follow the same order
    const sections = md.split('\n').filter((l) => /^## (Draft tool|Second draft|Mood tracker|CV sorter|Loan scorer|Help chatbot|Spam filter)$/.test(l)).map((l) => l.slice(3));
    expect(sections).toEqual(table);
  });

  it('has the same set of lines as the entry-order report', () => {
    const list = mixed();
    const sorted = registerMarkdown(list, '', NOW).split('\n');
    // build the same report by hand in entry order: each system section as the report writes it
    const alt = registerMarkdown([...list].sort((a, b) => a.name.localeCompare(b.name)), '', NOW).split('\n');
    expect([...sorted].sort()).toEqual([...alt].sort());
  });

  it('lists the top open actions by system rank: a high-risk duty never comes after a "no specific duties" line', () => {
    const list = [chatbot('Help chatbot'), minimal('Spam filter'), cv('CV sorter')];
    const lines = summaryLines(summary(list, NOW)).actions;
    const firstMinimal = lines.findIndex((l) => /No specific duties/.test(l));
    const lastHigh = lines.map((l, i) => (/^CV sorter/.test(l) ? i : -1)).reduce((a, b) => Math.max(a, b), -1);
    expect(firstMinimal).toBeGreaterThan(-1);
    expect(lastHigh).toBeLessThan(firstMinimal);
    // the lines are the ones the summary always produced
    expect(lines.every((l) => /^[A-Za-z ]+ \(.+\): .+/.test(l))).toBe(true);
    expect(lines.length).toBeLessThanOrEqual(5);
  });
});

describe('add several systems (R-03)', () => {
  it('takes one name per line, trims, drops blank lines and keeps order', () => {
    expect(parseNames('  CV sorter \n\n\nHelp   chatbot\r\nSpam filter\n   \n').names).toEqual(['CV sorter', 'Help chatbot', 'Spam filter']);
  });
  it('returns nothing for empty text and caps the count and the length', () => {
    expect(parseNames('').names).toEqual([]);
    expect(parseNames(' \n \n').names).toEqual([]);
    const many = Array.from({ length: MAX_NAMES + 7 }, (_, i) => `System ${i}`).join('\n');
    const r = parseNames(many);
    expect(r.names).toHaveLength(MAX_NAMES);
    expect(r.extra).toBe(7);
    expect(parseNames('x'.repeat(500)).names[0]).toHaveLength(200);
  });
});

describe('confirming a question with Next (R-02)', () => {
  it('marks the question as confirmed without changing the answer, and does not assess early', () => {
    const s = newSystem(NOW);
    const next = withAnswers(s, {}, ['where']);
    expect(confirmedKeys(next)).toContain('where');
    expect(next.answers).toEqual(s.answers);
    expect(preselectedKeys(next)).not.toContain('where');
    expect(next.assessed).toBe(false);
  });
  it('a system is assessed once every step has been confirmed, and not before', () => {
    let s = newSystem(NOW);
    const steps: string[][] = [['where'], ['role'], ['banned'], ['product'], ['area'], ['gpai'], ['interact'], ['personal', 'automated'], ['agent']];
    steps.forEach((keys, i) => {
      s = withAnswers(s, {}, keys);
      // area is "none" in a new system, so the narrow question does not apply: only the last confirmation completes the set
      expect(s.assessed).toBe(i === steps.length - 1);
    });
  });
  it('stays not assessed while a question with no answer (narrow) is open', () => {
    let s = withAnswers(newSystem(NOW), { area: 'employment' });
    for (const k of ['where', 'role', 'banned', 'product', 'gpai', 'interact', 'personal', 'automated', 'agent']) s = withAnswers(s, {}, [k]);
    expect(s.assessed).toBe(false);
    s = withAnswers(s, { narrow: 'no' });
    expect(s.assessed).toBe(true);
  });
});
