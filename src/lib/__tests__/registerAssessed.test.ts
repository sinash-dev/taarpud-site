import { Packer } from 'docx';
import JSZip from 'jszip';
import { describe, expect, it } from 'vitest';
import { EMPTY } from '../classify';
import { actionsOf, categoryOf, confirmPreselected, deadlines, hash, missingKeys, newSystem, parseImport, preselectedKeys, withAnswers, progressOf, registerCsv, registerJson, registerMarkdown, summary, summaryLines, untouched, type RegSystem } from '../register';
import { registerDocument } from '../registerDocx';

const NOW = new Date(Date.UTC(2026, 10, 11, 12));
const fresh = (name: string): RegSystem => ({ ...newSystem(NOW), id: hash(name), name });
const credit = (): RegSystem => ({ ...fresh('Credit model'), answers: { ...EMPTY, where: ['eu'], area: 'services', service: 'credit', narrow: 'no' }, assessed: true });

describe('systems whose questions are not answered yet', () => {
  it('start as not assessed, with no category, actions or dates', () => {
    const s = fresh('New tool');
    expect(s.assessed).toBe(false);
    expect(categoryOf(s)).toBe('unassessed');
    expect(actionsOf(s)).toEqual([]);
    expect(progressOf(s)).toEqual({ done: 0, total: 0 });
    expect(deadlines([s], NOW)).toEqual([]);
  });

  it('are counted separately in the management summary, never as Minimal risk', () => {
    const m = summary([fresh('New tool'), credit()], NOW);
    expect(m.unassessed).toBe(1);
    expect(m.byCategory.map((c) => c.cat)).toEqual(['high']);
    const { facts } = summaryLines(m);
    expect(facts.join('\n')).toContain('Not yet assessed: 1.');
    expect(facts.join('\n')).not.toContain('Minimal risk');
  });

  it('show as not assessed in the Markdown, CSV and Word reports', async () => {
    const list = [fresh('New tool'), credit()];
    const md = registerMarkdown(list, 'Acme', NOW);
    expect(md).toContain('| New tool | - | Idea or procurement | Not yet assessed | 0/0 |');
    expect(md).toContain('Not yet assessed: the questions for this system are not answered');
    expect(md).not.toContain('Minimal risk');
    const csv = registerCsv(list);
    expect(csv.split('\r\n')[1]).toContain(',Not yet assessed,,0,0,');
    const zip = await JSZip.loadAsync(await Packer.toBuffer(registerDocument(list, 'Acme', NOW)));
    const xml = await zip.file('word/document.xml')!.async('string');
    expect(xml).toContain('Not yet assessed');
    expect(xml).not.toContain('Minimal risk');
  });

  it('a minimal-risk system is shown as such once its answers are confirmed', () => {
    const s = { ...fresh('Spam filter'), assessed: true };
    expect(categoryOf(s)).toBe('minimal');
    expect(actionsOf(s).length).toBeGreaterThan(0);
  });
});

describe('importing registers saved before "assessed" existed', () => {
  const legacy = (answers: object) => JSON.stringify([{ id: 'a1', name: 'Old', answers }]);

  it('treats untouched start answers as not assessed', () => {
    expect(untouched({ ...EMPTY, where: ['eu'] })).toBe(true);
    expect(parseImport(legacy({ ...EMPTY, where: ['eu'] })).systems[0].assessed).toBe(false);
  });

  it('treats changed answers as assessed', () => {
    const s = parseImport(legacy({ ...EMPTY, where: ['eu'], area: 'employment', narrow: 'no' })).systems[0];
    expect(s.assessed).toBe(true);
    expect(categoryOf(s)).toBe('high');
  });

  it('keeps an explicit assessed value', () => {
    const text = JSON.stringify([{ id: 'a1', name: 'Old', answers: { ...EMPTY, where: ['eu'] }, assessed: true }]);
    expect(parseImport(text).systems[0].assessed).toBe(true);
  });
});

describe('Trust Kit export', () => {
  const data = { org: 'Example Ltd', systems: [credit(), fresh('New tool')] };

  it('is the same text as the JSON backup', () => {
    expect(registerJson(data)).toBe(JSON.stringify({ format: 'ai-risk-explorer-register', version: 1, ...data }, null, 2));
  });

  it('round-trips through the import parser and keeps assessed', () => {
    const { systems, skipped } = parseImport(registerJson(data));
    expect(skipped).toBe(0);
    expect(systems.map((s) => s.assessed)).toEqual([true, false]);
    expect(systems.map((s) => s.answers)).toEqual(data.systems.map((s) => s.answers));
  });
});

describe('assessed only when every question is answered or confirmed', () => {
  it('an untouched new system stays not assessed', () => {
    const s = fresh('Tool');
    expect(s.assessed).toBe(false);
    expect(preselectedKeys(s).length).toBeGreaterThan(5);
    const c = confirmPreselected(s);
    expect(c.assessed).toBe(true);
  });

  it('answering one question only does not assess it', () => {
    const s = withAnswers(fresh('Tool'), { gpai: 'no' });
    expect(s.assessed).toBe(false);
    expect(s.touched).toContain('gpai');
    expect(preselectedKeys(s)).not.toContain('gpai');
    expect(categoryOf(s)).toBe('unassessed');
    expect(actionsOf(s)).toEqual([]);
  });

  it('answering every question assessed it without a confirmation', () => {
    let s = fresh('Tool');
    s = withAnswers(s, { where: ['eu'], role: 'deployer', banned: [], product: 'no', area: 'none', gpai: 'no', interact: [], personal: 'no', automated: 'no', agent: 'no' });
    expect(s.assessed).toBe(true);
    expect(categoryOf(s)).toBe('minimal');
  });

  it('confirming does not assess while the narrow-task question has no answer', () => {
    const s = withAnswers(fresh('Tool'), { area: 'employment' });
    expect(missingKeys(s)).toEqual(['narrow']);
    expect(confirmPreselected(s).assessed).toBe(false);
    const done = confirmPreselected(withAnswers(s, { narrow: 'no' }));
    expect(done.assessed).toBe(true);
    expect(categoryOf(done)).toBe('high');
  });

  it('an assessed system goes back to needing an answer when a conditional question starts to apply', () => {
    const a = confirmPreselected(fresh('Tool'));
    expect(a.assessed).toBe(true);
    const b = withAnswers(a, { area: 'employment' });
    expect(b.assessed).toBe(false);
    expect(withAnswers(b, { narrow: 'yes' }).assessed).toBe(true);
    expect(withAnswers(a, { personal: 'yes' }).assessed).toBe(true);
  });

  it('old saved data with assessed: true stays assessed, with or without the new field', () => {
    const old = parseImport(JSON.stringify([{ id: 'a1', name: 'Old', answers: { ...EMPTY, where: ['eu'] }, assessed: true }])).systems[0];
    expect(old.assessed).toBe(true);
    expect(preselectedKeys(old)).toEqual([]);
    expect(withAnswers(old, { personal: 'yes' }).assessed).toBe(true);
  });

  it('keeps touched through the backup round trip', () => {
    const s = withAnswers(fresh('Tool'), { gpai: 'no' });
    const back = parseImport(registerJson({ org: '', systems: [s] })).systems[0];
    expect(back.touched).toEqual(['gpai']);
    expect(back.assessed).toBe(false);
  });

  it('reports show nothing but "Not yet assessed" for a system with some answers only', () => {
    const s = withAnswers(fresh('Half done'), { where: ['eu', 'us'], role: 'provider' });
    const md = registerMarkdown([s], '', NOW);
    expect(md).toContain('| Half done | - | Idea or procurement | Not yet assessed | 0/0 |');
    expect(md).not.toMatch(/Minimal risk|High-risk|from \d+ \w+ \d{4}/);
    const row = registerCsv([s]).split('\r\n')[1];
    expect(row).toContain(',Idea or procurement,eu us,provider,Not yet assessed,,0,0,'); // answers given stay; nothing is concluded from them
    expect(registerCsv([fresh('Untouched')]).split('\r\n')[1]).toContain(',Idea or procurement,,,Not yet assessed,,0,0,');
    expect(summary([s], NOW).next).toEqual([]);
  });
});
