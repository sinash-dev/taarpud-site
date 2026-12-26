/** The dashboard shows the one sample and nothing else: every figure follows from the list the blocks are drawn from. */
import { describe, expect, it } from 'vitest';
import { SAMPLE_APPS, countSample } from '../../data/sample';
import { render } from '../../entry-server';
import { DIRECTORY_NAMES, ROWS, figures, rowsOf, worklist } from './data';
import { bpoOf, canContact, emailOf, evidenceOf, isVerified, registerLine, useText } from './records';
import { home } from '../../content/pages';
import * as text from './text';

const page = () => render('/').replace(/<!-- -->/g, '');
const by = (name: string) => ROWS.find((r) => r.name === name)!;

describe('one sample', () => {
  it('describes every application of the list, and none that is not on it', () => {
    expect([...DIRECTORY_NAMES].sort()).toEqual(SAMPLE_APPS.map((a) => a.name).sort());
    const withAi = ROWS.filter((r) => r.cls !== 'none').map((r) => r.name).sort();
    expect(Object.keys(text.APPS).sort()).toEqual(withAi.filter((n) => by(n).cls !== 'unassessed'));
  });
  it('counts what the block scene counts', () => {
    const scene = countSample();
    const f = figures(ROWS);
    expect([f.screened, f.uses, f.prohibited + f.high]).toEqual([scene.scanned, scene.ai, scene.flag]);
    expect([f.screened, f.uses, f.prohibited, f.high]).toEqual([42, 11, 1, 1]);
    expect(f.assessed).toBe(SAMPLE_APPS.filter((a) => a.state !== 'unchecked').length);
    expect(f.share).toBe(Math.round((100 * f.registered) / f.uses));
  });
  it('counts from the list it is given, so a typed number would show up', () => {
    const fewer = figures(rowsOf(SAMPLE_APPS.filter((a) => a.state !== 'flag')));
    expect([fewer.screened, fewer.uses, fewer.prohibited, fewer.high]).toEqual([40, 9, 0, 0]);
  });
  it('has AI that was not declared in both origins, about a third of it built in-house', () => {
    const f = figures(ROWS);
    expect(f.undeclaredInHouse / f.undeclared).toBeGreaterThan(0.25);
    expect(f.undeclaredInHouse / f.undeclared).toBeLessThan(0.45);
  });
});

describe('what a row carries', () => {
  it('rests bought software on vendor sources and in-house tools on answers, each with a date', () => {
    for (const r of ROWS) {
      for (const e of evidenceOf(r).filter((x) => x.source !== text.ATTESTED_EVIDENCE.source)) {
        expect(e.date, r.name).toMatch(/^\d\d [A-Z][a-z]{2} \d{4}$/);
        if (r.origin === 'inhouse') expect(e.source, r.name).toBe(text.OWNER_ANSWER.source);
        // invented, and unable to resolve to anyone
        else expect(e.source, r.name).toMatch(/^[a-z]+\.example\//);
      }
    }
  });
  it('lists an attested use with its attestation, and no application awaiting facts with a source', () => {
    for (const r of ROWS) {
      if (r.attestation === 'attested') expect(evidenceOf(r).at(-1)!.by, r.name).toBe(text.DETAIL.answered(bpoOf(r)));
      if (r.cls === 'unassessed') expect(evidenceOf(r), r.name).toEqual([]);
    }
  });
  it('writes an email that an email program can take, to the role, about this application', () => {
    for (const r of ROWS.filter(canContact)) {
      const m = emailOf(r);
      expect(m.to, r.name).toMatch(/^bpo\.[a-z-]+@yourcompany\.example$/);
      expect(m.subject).toContain(r.name);
      expect(m.body).toContain(`${r.name} (${r.id})`);
      // the limit the scan itself keeps for mailto addresses
      expect(m.href.length, r.name).toBeLessThan(1800);
      expect(decodeURIComponent(m.href.split('&body=')[1]).replace(/\r\n/g, '\n')).toBe(m.body);
    }
  });
  it('asks an in-house team what learns from data, and a vendor tool’s BPO what it influences', () => {
    expect(emailOf(by('Route planner')).body).toContain('a script or a model can count as AI');
    expect(emailOf(by('Fleet portal')).body).toContain('not settled yet');
  });
  it('names application, AI use and status, why it asks and the link, and no numbered questions', () => {
    for (const r of ROWS.filter(canContact)) {
      const { body } = emailOf(r);
      for (const part of [r.name, useText(r), text.CLASSES[r.cls], 'AI register', text.EMAIL.link]) expect(body, r.name).toContain(part);
      expect(body, r.name).not.toMatch(/^\d\./m);
    }
  });
  it('has the in-house origin of the two cases, and the credit limit module waits without a red flag', () => {
    expect([by('Procurement chat').origin, by('Credit limit module').origin]).toEqual(['inhouse', 'inhouse']);
    expect(by('Credit limit module')).toMatchObject({ cls: 'open', ai: false });
  });
  it('writes the update file’s two columns: the inventory id and the classification with its date', () => {
    for (const r of ROWS.filter((x) => x.ai)) {
      const line = registerLine(r);
      expect(line).toHaveLength(text.REGISTER.columns.length);
      expect(line[0]).toBe(r.id);
      expect(line[1], r.name).toMatch(/subject to counsel \(Taarpud, (as of )?2026-12-21\)$/);
      // a tool built in-house was in no vendor's sources
      if (r.origin === 'inhouse') expect(line[1], r.name).not.toContain('found in vendor sources');
    }
    expect(new Set(ROWS.map((r) => r.id)).size).toBe(ROWS.length);
  });
});

describe('worklist', () => {
  it('starts with the red flags and leaves out applications without AI until asked', () => {
    const list = worklist(ROWS, null, false, 'risk');
    expect(list.slice(0, 2).map((r) => r.cls)).toEqual(['prohibited', 'high']);
    expect(list).toHaveLength(figures(ROWS).attention);
    expect(worklist(ROWS, null, true, 'risk')).toHaveLength(42);
  });
  it('filters by class, area and origin over the whole inventory', () => {
    expect(worklist(ROWS, { by: 'cls', value: 'none' }, false, 'risk')).toHaveLength(ROWS.filter((r) => r.cls === 'none').length);
    const hr = worklist(ROWS, { by: 'area', value: 'hr' }, false, 'name');
    expect(hr.map((r) => r.area)).toEqual(hr.map(() => 'hr'));
    const own = worklist(ROWS, null, true, 'risk', 'inhouse');
    expect(own.length).toBeGreaterThan(0);
    expect(own.length + worklist(ROWS, null, true, 'risk', 'vendor').length).toBe(42);
  });
});

describe('needs action', () => {
  it('leaves out what is attested and in the register, and the count follows', () => {
    const done = ROWS.filter((r) => r.attestation === 'attested' && r.inRegister);
    expect(done.length).toBeGreaterThan(0);
    const list = worklist(ROWS, null, false, 'risk');
    expect(list.filter((r) => done.includes(r))).toEqual([]);
    expect(figures(ROWS).attention).toBe(ROWS.filter((r) => r.cls !== 'none').length - done.length);
    // only one of the two is not enough
    const half = ROWS.map((r) => (r.name === done[0].name ? { ...r, inRegister: false } : r));
    expect(worklist(half, null, false, 'risk').map((r) => r.name)).toContain(done[0].name);
  });
});

describe('words that must agree with each other', () => {
  it('calls an open point not checked, never an unverified finding', () => {
    for (const r of ROWS.filter((x) => x.cls === 'open')) expect(text.STATUS.evidence(evidenceOf(r).length, isVerified(r))).toBe('Not checked yet');
    expect(JSON.stringify(text)).not.toMatch(/unverified/i);
    expect(text.CLASSES.other).toBe('Other AI use');
  });
});

describe('the prerendered page', () => {
  it('shows the start state with its figures, without a control that needs scripts', () => {
    const html = page();
    const dash = html.slice(html.indexOf('id="dashboard"'), html.indexOf('id="stages"'));
    const f = figures(ROWS);
    for (const [key, value] of [['screened', f.screened], ['uses', f.uses], ['undeclared', f.undeclared], ['attested', f.attested], ['register', `${f.share}%`]] as const) {
      expect(dash).toMatch(new RegExp(`data-kpi="${key}"><span>[^<]+</span><b>${value}</b>`));
    }
    expect(dash).toContain(home('en').dashboard.sample);
    expect(dash).toContain(home('en').dashboard.signOff);
    expect(dash).toContain('Meetivar meeting analytics');
    expect(dash).not.toMatch(/<button|<select/);
  });
  it('names no deadline: the only dates are those of the sample’s own evidence and history', () => {
    // every text, the source of every function that writes one, and every email as it is written
    const all = (v: unknown): string => (v && typeof v === 'object' ? Object.values(v).map(all).join(' ') : String(v));
    const mails = ROWS.filter(canContact).map((r) => emailOf(r).body).join(' ');
    const words = `${all(Object.values(text))} ${mails}`;
    expect(words).toContain(text.EMAIL.link);
    expect(words).toContain('a script or a model can count as AI');
    expect(words).not.toMatch(/20\d\d|deadline|applies from|due by/i);
  });
});
