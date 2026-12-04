import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { QUIZZES } from '../../../data/quizzes';
import { TRACKS } from '../../../data/tracks';
import type { LearnerRecord, TeamPlan } from '../../../lib/team';
import { GhostGrid, HeatGrid } from '../HeatGrid';
import { ProgressRings } from '../LearnerParts';
import { PlanSummary, QuizTiles, TrackTiles } from '../PlanPickers';
import { count, groupByPlan, heatCell, heatColumns, planMinutes, planSummary, trackMinutes } from '../teamLogic';

const html = (el: Parameters<typeof renderToStaticMarkup>[0]) => renderToStaticMarkup(el);
const text = (s: string) => s.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();

const plan: TeamPlan = { org: 'Acme', team: 'Claims', tracks: ['exec'], quizzes: ['eu', 'gdpr', 'genai'], due: '', note: '' };
const rec = (name: string, p: TeamPlan, planId: string, over: Partial<LearnerRecord> = {}): LearnerRecord => ({
  format: 'ai-risk-explorer-learning-record', version: 1, planId, plan: p, name, role: '', reflection: '', exported: '2026-11-30T10:00:00.000Z',
  tracks: [{ id: 'exec', done: 2, total: 5 }],
  quizzes: [
    { id: 'eu', score: 5, total: 5, passed: true, at: '2026-11-29T10:00:00.000Z' },
    { id: 'gdpr', score: 3, total: 5, passed: false, at: '2026-11-29T10:00:00.000Z' },
    { id: 'genai', score: 0, total: 5, passed: false, at: '' },
  ],
  ...over,
});

describe('plan summary', () => {
  it('sums the minutes of the tracks the cards show, plus 4 per quiz as the link box says', () => {
    expect(trackMinutes('exec')).toBe(15);
    expect(planMinutes({ tracks: ['exec', 'legal'], quizzes: [] })).toBe(15 + 44);
    expect(planMinutes({ tracks: ['exec'], quizzes: ['eu', 'gdpr'] })).toBe(15 + 8);
    expect(planSummary({ tracks: ['exec'], quizzes: ['eu'] })).toEqual({ tracks: 1, quizzes: 1, minutes: 19 });
  });
  it('says one and many plainly', () => {
    expect(count(1, 'track', 'tracks')).toBe('1 track');
    expect(count(0, 'quiz', 'quizzes')).toBe('0 quizzes');
    expect(text(html(h(PlanSummary, { tracks: ['exec'], quizzes: ['eu', 'gdpr'] })))).toBe('1 track 2 quizzes Total: about 23 minutes');
  });
  it('shows no total until something is picked', () => {
    expect(text(html(h(PlanSummary, { tracks: [], quizzes: [] })))).toBe('0 tracks 0 quizzes');
  });
});

describe('plan pickers', () => {
  it('every track and every quiz is a real checkbox inside its label, with the words of the old form', () => {
    const t = html(h(TrackTiles, { picked: ['exec'], toggle: () => {} }));
    expect((t.match(/<label /g) ?? []).length).toBe(TRACKS.length);
    expect((t.match(/<input type="checkbox"/g) ?? []).length).toBe(TRACKS.length);
    expect(t).toContain('About 15 minutes.');
    expect(t).toContain('class="opt team-tile on"');
    const q = html(h(QuizTiles, { picked: [], toggle: () => {} }));
    expect((q.match(/<input type="checkbox"/g) ?? []).length).toBe(QUIZZES.length);
    expect(text(q)).toContain('EU AI Act');
    expect(q).not.toContain('<a ');
  });
  it('keeps the class hooks the form had', () => {
    expect(html(h(TrackTiles, { picked: [], toggle: () => {} }))).toContain('team-opts');
    expect(html(h(QuizTiles, { picked: [], toggle: () => {} }))).toContain('team-quiz-grid');
  });
});

describe('completion grid', () => {
  const cols = heatColumns(plan);
  it('has the tracks then the quizzes of the plan', () => {
    expect(cols.map((c) => `${c.kind}:${c.id}`)).toEqual(['track:exec', 'quiz:eu', 'quiz:gdpr', 'quiz:genai']);
  });
  it('words every cell from the record alone', () => {
    const r = rec('Ana', plan, 'p1');
    expect(cols.map((c) => heatCell(r, c))).toEqual([
      { state: 'part', text: '2/5' }, { state: 'full', text: 'Passed' }, { state: 'part', text: 'Best 3/5' }, { state: 'zero', text: 'Not taken' },
    ]);
    expect(heatCell(rec('B', plan, 'p1', { tracks: [{ id: 'exec', done: 5, total: 5 }] }), cols[0])).toEqual({ state: 'full', text: '5/5' });
    expect(heatCell(rec('B', plan, 'p1', { tracks: [{ id: 'exec', done: 0, total: 5 }] }), cols[0])).toEqual({ state: 'zero', text: '0/5' });
    expect(heatCell(rec('B', plan, 'p1', { tracks: [] }), cols[0])).toEqual({ state: 'none', text: '-' });
  });
  it('gives records of different plans a grid each', () => {
    const other: TeamPlan = { ...plan, team: 'Intake', tracks: ['legal'], quizzes: [] };
    const g = groupByPlan([rec('A', plan, 'p1'), rec('B', other, 'p2'), rec('C', plan, 'p1')]);
    expect(g.map((x) => [x.planId, x.records.length])).toEqual([['p1', 2], ['p2', 1]]);
  });
  it('is not a table, every cell carries words and a mark, and nothing is totalled', () => {
    const m = html(h(HeatGrid, { records: [rec('Ana', plan, 'p1'), rec('Ben', plan, 'p1')] }));
    expect(m).not.toContain('<table');
    expect(m).not.toContain('<tbody');
    expect(m).toContain('role="table"');
    expect((m.match(/role="cell"/g) ?? []).length).toBe(8);
    for (const w of ['2/5', 'Passed', 'Best 3/5', 'Not taken']) expect(m).toContain(w);
    expect(m).toContain('tabindex="0"');
    expect(text(m)).not.toMatch(/%|\bof \d+ complete/);
  });
  it('the ghost grid is decoration', () => {
    expect(html(h(GhostGrid))).toContain('aria-hidden="true"');
    expect(text(html(h(GhostGrid)))).toBe('');
  });
});

describe('learner progress header', () => {
  it('shows a ring and the words for each of steps and quizzes', () => {
    const m = html(h(ProgressRings, { steps: 1, stepsTotal: 5, passed: 0, quizzes: 2 }));
    expect(text(m)).toContain('1 of 5 steps done');
    expect(text(m)).toContain('0 of 2 quizzes passed');
    expect((m.match(/<svg/g) ?? []).length).toBe(2);
  });
  it('leaves out a ring with nothing behind it', () => {
    expect(html(h(ProgressRings, { steps: 0, stepsTotal: 0, passed: 0, quizzes: 0 }))).toBe('');
    expect(text(html(h(ProgressRings, { steps: 0, stepsTotal: 0, passed: 1, quizzes: 3 })))).not.toContain('steps done');
  });
});
