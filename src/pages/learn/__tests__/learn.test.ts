import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { EU_TIERS } from '../../../data/euTiers';
import { SLIDES } from '../../../data/workshop';
import { AGENDA, badgeState, missedLessons, splitLead, stepMarks, stepsDone, trackMinutes } from '../learnLogic';
import { POINTS_IN_SIDE, SlideSide } from '../workshopVisuals';
import { QUIZZES } from '../../../data/quizzes';
import { TRACKS } from '../../../data/tracks';

const html = (el: Parameters<typeof renderToStaticMarkup>[0]) => renderToStaticMarkup(el);
const text = (s: string) => s.replace(/<[^>]*>/g, '').replace(/&#x27;/g, "'").replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();

describe('splitLead', () => {
  it('splits a short lead-in and keeps the sentence whole', () => {
    const s = splitLead('Proxies: inputs such as postcode that stand in for protected characteristics.')!;
    expect(s.lead).toBe('Proxies:');
    expect(s.lead + s.rest).toBe('Proxies: inputs such as postcode that stand in for protected characteristics.');
  });
  it('ignores a late colon and a colon after a full stop', () => {
    expect(splitLead('Take ten seconds and decide: yes, no, or it depends.')).toBeNull();
    expect(splitLead('Keep it short. Then: go.')).toBeNull();
    expect(splitLead('No colon here at all.')).toBeNull();
  });
});

describe('workshop slides', () => {
  it('has a picture for every slide, with one icon per point where the picture draws points', () => {
    for (const s of SLIDES) {
      expect(s.visual, s.id).toBeDefined();
      if (s.visual && POINTS_IN_SIDE.has(s.visual)) expect(s.icons?.length ?? s.tiers?.length, s.id).toBe(s.visual === 'bias' ? s.points!.length - 1 : s.points!.length);
    }
  });
  it('maps the points of the EU slide to real levels, one each', () => {
    const s = SLIDES.find((x) => x.id === 'eu-tiers')!;
    expect(s.tiers).toHaveLength(s.points!.length);
    expect(new Set(s.tiers).size).toBe(s.tiers!.length);
    for (const k of s.tiers!) expect(EU_TIERS.some((t) => t.key === k)).toBe(true);
  });
  it('agenda activities each point at a slide', () => {
    for (const a of AGENDA) expect(SLIDES.some((s) => s.id === a.slide)).toBe(true);
  });
  it('draws every point of the cards, tiers and bias slides as text, in order, with the sentence unchanged', () => {
    for (const s of SLIDES.filter((x) => x.visual && POINTS_IN_SIDE.has(x.visual))) {
      const out = text(html(h(SlideSide, { s })));
      let at = 0;
      for (const p of s.points!) {
        const i = out.indexOf(p.replace(/&/g, '&'), at);
        expect(i, `${s.id}: ${p}`).toBeGreaterThanOrEqual(at);
        at = i + p.length;
      }
    }
  });
  it('keeps the link of a task slide as one link with its label', () => {
    for (const s of SLIDES.filter((x) => x.link)) {
      const out = html(h(SlideSide, { s }));
      expect(out.match(/<a /g)?.length, s.id).toBe(1);
      expect(text(out)).toContain(s.link!.label);
    }
  });
  it('hides the figures that repeat the slide text from assistive technology', () => {
    for (const id of ['title', 'warmup', 'predict', 'framework', 'takeaway']) {
      const s = SLIDES.find((x) => x.id === id)!;
      expect(html(h(SlideSide, { s })), id).toContain('aria-hidden="true"');
    }
  });
});

describe('quiz badge state', () => {
  it('is new without a result, best below 80% and passed from 80%', () => {
    expect(badgeState(undefined)).toEqual({ state: 'new', fill: 0 });
    expect(badgeState({ score: 3, total: 5, at: 0 })).toEqual({ state: 'best', fill: 0.6 });
    expect(badgeState({ score: 4, total: 5, at: 0 })).toEqual({ state: 'passed', fill: 0.8 });
    expect(badgeState({ score: 5, total: 5, at: 0 }).fill).toBe(1);
  });
  it('survives an empty total', () => {
    expect(badgeState({ score: 0, total: 0, at: 0 }).fill).toBe(0);
  });
});

describe('quiz markers and missed lessons', () => {
  it('marks answered questions right or wrong and the rest open', () => {
    expect(stepMarks(5, [true, false])).toEqual(['right', 'wrong', 'open', 'open', 'open']);
    expect(stepMarks(3, [])).toEqual(['open', 'open', 'open']);
  });
  it('lists the missed questions with their lesson link', () => {
    const quiz = QUIZZES[0];
    const miss = missedLessons(quiz, [true, false, true, false, true]);
    expect(miss.map((m) => m.n)).toEqual([2, 4]);
    expect(miss[0].stem).toBe(quiz.questions[1].q);
    expect(miss[0].link).toBe(quiz.questions[1].link);
    expect(missedLessons(quiz, [true, true, true, true, true])).toEqual([]);
  });
  it('every question of every quiz has a lesson link', () => {
    for (const q of QUIZZES) for (const x of q.questions) expect(x.link.startsWith('/'), `${q.id}: ${x.q}`).toBe(true);
  });
});

describe('tracks', () => {
  it('counts only steps that exist', () => {
    const t = TRACKS[0];
    expect(stepsDone(t, [0, 1, 1, 99, -1])).toBe(2);
    expect(stepsDone(t, undefined)).toBe(0);
  });
  it('adds the minutes of the steps', () => {
    expect(trackMinutes(TRACKS[0])).toBe(TRACKS[0].steps.reduce((a, s) => a + s.min, 0));
  });
});
