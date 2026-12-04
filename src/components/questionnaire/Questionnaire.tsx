/**
 * One question per screen with progress and a summary of the answers so far. Shared by /classify/ (the page) and the
 * questions tab of /register/ (inline). It is controlled: the page owns the answers, the position and what "Next"
 * does (Classify marks answers as chosen and keeps the URL; the register confirms the question on the system).
 * Hooks kept for the specs: .wiz, .wiz-step, .wiz-q, .wiz-nav, .wiz-hint, .wiz-side.
 */
import { AnimatePresence, motion } from 'framer-motion';
import type { ReactNode, Ref } from 'react';
import type { Answers } from '../../lib/classify';
import { countLabel, progressShare, stepLabel, type Step } from './steps';
import './questionnaire.css';

export interface QuestionnaireProps {
  /** the questions that apply to the current answers */
  steps: Step[];
  /** how many questions there can be at most ("of up to N") */
  max: number;
  answers: Answers;
  set: (p: Partial<Answers>) => void;
  index: number;
  /** direction of the last move, for the slide */
  dir: number;
  /** the question shows an answer nobody has chosen or confirmed */
  preselected: boolean;
  onBack: () => void;
  /** the form was submitted on an enabled "Next" or on the last button */
  onNext: () => void;
  /** a question in the summary was chosen */
  onJump: (k: number) => void;
  /** callback ref for the question heading: focus moves there after each move */
  headRef: Ref<HTMLHeadingElement>;
  nextLabel?: string;
  finishLabel: string;
  /** shown instead of the question once every question is behind (the result) */
  done?: ReactNode;
  /** beside the summary on wide screens (page), or under the question (inline) */
  variant?: 'page' | 'inline';
  /** radio-name prefix */
  ns?: string;
  /** a control at the end of the progress line (the register puts "Show all questions" there) */
  countExtra?: ReactNode;
  className?: string;
}

export function Questionnaire({ steps, max, answers: a, set, index: i, dir, preselected, onBack, onNext, onJump, headRef, nextLabel = 'Next', finishLabel, done, variant = 'page', ns, countExtra, className }: QuestionnaireProps) {
  const finished = i >= steps.length;
  const step = steps[Math.min(i, steps.length - 1)];
  const canNext = !step.ok || step.ok(a);
  const hintId = `${ns ?? ''}wiz-hint`;
  return (
    <div className={['wiz', 'q', `q--${variant}`, className].filter(Boolean).join(' ')}>
      <div className="wiz-main">
        {!finished && (
          <>
            <div className="wiz-progress no-print" aria-hidden><motion.div animate={{ width: `${progressShare(i, steps.length) * 100}%` }} /></div>
            <div className="q-count-row no-print">
              <p className="small muted q-count">{countLabel(i, steps.length, max)}</p>
              {countExtra}
            </div>
          </>
        )}
        <AnimatePresence mode="wait" custom={dir}>
          {!finished ? (
            <motion.form key={step.id} className="q-form" onSubmit={(e) => { e.preventDefault(); if (canNext) onNext(); }} initial={{ opacity: 0, x: 30 * dir }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 * dir }} transition={{ duration: 0.22 }}>
              <fieldset className="wiz-step">
                <legend><h2 ref={headRef} tabIndex={-1} className="wiz-q">{step.legend}</h2></legend>
                {step.hint && <p className="muted small">{step.hint}</p>}
                {preselected && <p className="small"><span className="tag">Pre-selected, please check</span></p>}
                {step.body(a, set, ns)}
                {step.help && <p className="small muted q-help">{step.help}</p>}
              </fieldset>
              <p id={hintId} role="status" className="small wiz-hint">{canNext ? '' : 'Please choose an answer to continue.'}</p>
              <div className="wiz-nav q-nav">
                <button type="button" className="btn" disabled={i === 0} onClick={onBack}>Back</button>
                <button type="submit" className="btn btn-primary" disabled={!canNext} aria-describedby={hintId}>{i === steps.length - 1 ? finishLabel : nextLabel}</button>
              </div>
            </motion.form>
          ) : done}
        </AnimatePresence>
      </div>
      <aside className="wiz-side card card-pad no-print" aria-label="Your answers">
        <div className="label">Your answers</div>
        <ol>
          {steps.map((s, k) => (
            <li key={s.id} className={k === i ? 'on' : k < i ? 'done' : ''}>
              <button type="button" onClick={() => onJump(k)} disabled={k > i}>{stepLabel(s.legend)}</button>
              {k < i && <span className="small muted">{s.summary(a)}</span>}
            </li>
          ))}
        </ol>
      </aside>
    </div>
  );
}
