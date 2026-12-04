import { Icon } from '../../components/companies/icons';
import type { Quiz } from '../../data/quizzes';
import { url } from '../../lib/util';
import { missedLessons, stepMarks, type Mark } from './learnLogic';

const MARK_WORD: Record<Mark, string> = { right: 'Correct', wrong: 'Not quite', open: '' };

function MarkIcon({ mark, n }: { mark: Mark; n: number }) {
  if (mark === 'right') return <Icon name="check" size={16} />;
  if (mark === 'wrong') return <Icon name="cross" size={16} />;
  return <span className="qm-n">{n}</span>;
}

/**
 * One marker per question in place of the thin bar: the question you are on is ringed, answered ones show a tick or a
 * cross. The text "Question 1 of 5" stays beside it and the answer result is read out by the explanation, so the markers
 * are decoration.
 */
export function StepMarkers({ total, marks, at }: { total: number; marks: readonly boolean[]; at: number }) {
  const m = stepMarks(total, marks);
  return (
    <ol className="qm" aria-hidden="true">
      {m.map((x, i) => <li key={i} className={`qm-${x}${i === at ? ' qm-now' : ''}`}><MarkIcon mark={x} n={i + 1} /></li>)}
    </ol>
  );
}

/**
 * The result, question by question: a strip of ticks and crosses, then the question stems with the word Correct or
 * Not quite and, for a missed one, the link to the lesson that teaches it. The list is the text alternative of the strip.
 */
export function ResultStrip({ quiz, marks }: { quiz: Pick<Quiz, 'questions'>; marks: readonly boolean[] }) {
  const m = stepMarks(quiz.questions.length, marks);
  const missed = new Map(missedLessons(quiz, marks).map((x) => [x.n, x]));
  return (
    <div className="qr">
      <ol className="qm qm--result" aria-hidden="true">
        {m.map((x, i) => <li key={i} className={`qm-${x}`}><MarkIcon mark={x} n={i + 1} /></li>)}
      </ol>
      <ol className="qr-list" aria-label="Your answers, question by question">
        {quiz.questions.map((q, i) => {
          const lesson = missed.get(i + 1);
          return (
            <li key={q.q} className={`qr-${m[i]}`}>
              <span className="qr-mk" aria-hidden="true"><MarkIcon mark={m[i]} n={i + 1} /></span>
              <span className="qr-body">
                <span className="qr-stem">{q.q}</span>
                <span className="qr-meta">
                  <b className="qr-word">{MARK_WORD[m[i]]}</b>
                  {lesson && <a href={url(lesson.link)}>Learn more<Icon name="arrow" size={16} className="ico-end" /><span className="sr-only">: {q.q}</span></a>}
                </span>
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
