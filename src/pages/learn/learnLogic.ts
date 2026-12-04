/** Pure helpers of the Learn pages (workshop slides, quiz badges and result strip, tracks). No DOM: the node test environment runs them. */
import type { Quiz } from '../../data/quizzes';
import type { Track } from '../../data/tracks';
import { passed, type QuizResult } from '../../lib/quizStore';

/** The same agenda the workshop page shows as a bar: the timed activities, to scale. */
export const AGENDA = [
  { from: 0, to: 10, label: 'Warm-up', slide: 'warmup' },
  { from: 10, to: 25, label: 'Break and fix', slide: 'credit' },
  { from: 25, to: 40, label: 'One framework', slide: 'framework' },
  { from: 40, to: 50, label: 'Compare', slide: 'compare' },
  { from: 50, to: 55, label: 'Hard case', slide: 'hard' },
  { from: 55, to: 60, label: 'Take away', slide: 'takeaway' },
];

/**
 * A point that starts with a short lead-in and a colon ("Proxies: inputs such as ...") splits into the lead (colon
 * included) and the rest (leading space included), so `lead + rest` is always the original sentence. A colon that comes
 * late, or after a full stop, is not a lead-in.
 */
export function splitLead(text: string, max = 24): { lead: string; rest: string } | null {
  const i = text.indexOf(':');
  if (i < 1 || i + 1 > max) return null;
  if (text.slice(0, i).includes('.')) return null;
  return { lead: text.slice(0, i + 1), rest: text.slice(i + 1) };
}

/* ------------------------------------------------------------------ quiz badge wall */

export type BadgeState = 'passed' | 'best' | 'new';

/** The state of one medallion and how much of its ring is filled (0 to 1): full when passed, the best score otherwise. */
export function badgeState(r: QuizResult | undefined): { state: BadgeState; fill: number } {
  if (!r) return { state: 'new', fill: 0 };
  const fill = r.total ? Math.min(1, Math.max(0, r.score / r.total)) : 0;
  return { state: passed(r) ? 'passed' : 'best', fill };
}

/* ------------------------------------------------------------------ quiz run and result */

export type Mark = 'right' | 'wrong' | 'open';

/** One marker per question: right, wrong, or still open. `answers[i]` is true when question i was answered correctly. */
export function stepMarks(total: number, answers: readonly boolean[]): Mark[] {
  return Array.from({ length: total }, (_, i) => (i >= answers.length ? 'open' : answers[i] ? 'right' : 'wrong'));
}

export interface MissedLesson { n: number; stem: string; link: string }

/** The questions answered wrongly, with the lesson each one links to (every question of the quiz data carries one). */
export function missedLessons(quiz: Pick<Quiz, 'questions'>, answers: readonly boolean[]): MissedLesson[] {
  return quiz.questions.flatMap((q, i) => (answers[i] === false ? [{ n: i + 1, stem: q.q, link: q.link }] : []));
}

/* ------------------------------------------------------------------ tracks */

/** Steps of a track that are ticked, counted only inside the range of the track (a stale index in storage is ignored). */
export function stepsDone(track: Pick<Track, 'steps'>, ticked: readonly number[] | undefined): number {
  return new Set((ticked ?? []).filter((i) => Number.isInteger(i) && i >= 0 && i < track.steps.length)).size;
}

export const trackMinutes = (track: Pick<Track, 'steps'>) => track.steps.reduce((a, s) => a + s.min, 0);
