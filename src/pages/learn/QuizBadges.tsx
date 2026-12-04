import type { CSSProperties } from 'react';
import { Icon } from '../../components/companies/icons';
import type { IconName } from '../../components/companies/types';
import { fwColor } from '../../data/fwKind';
import { FW_LIST_BY_ID } from '../../data/fwList';
import type { FwId } from '../../data/frameworks';
import type { Quiz } from '../../data/quizzes';
import { TIER_BY_ID } from '../../data/risks';
import type { TierId } from '../../data/types';
import { passed, type QuizResult } from '../../lib/quizStore';
import { url } from '../../lib/util';
import { ProgressRing } from './ProgressRing';
import { badgeState } from './learnLogic';
import './quizBadges.css';

/** Icon of each model family on its badge. */
const FAMILY_ICON: Record<TierId, IconName> = { classical: 'table', deep: 'layers', genai: 'chat', agentic: 'route' };

/** Colour of a badge: the kind colour of the framework, or the colour of the model family. */
export function badgeColor(q: Pick<Quiz, 'id' | 'kind'>): string {
  if (q.kind === 'family') return TIER_BY_ID[q.id as TierId]?.color ?? 'var(--accent)';
  const f = FW_LIST_BY_ID[q.id as FwId];
  return f ? fwColor(f) : 'var(--accent)';
}

/** The face of a badge: the short name of the framework (its id in capitals), or the icon of the model family. */
function Face({ q }: { q: Quiz }) {
  if (q.kind === 'family') return <Icon name={FAMILY_ICON[q.id as TierId] ?? 'book'} size={30} />;
  return <span className="qb-abbr">{q.id.toUpperCase()}</span>;
}

/** One medallion per quiz: a ring that fills with the best score and is complete when the quiz is passed. The text of the old card stays. */
export function BadgeWall({ quizzes, results, label }: { quizzes: Quiz[]; results: Record<string, QuizResult>; label: string }) {
  return (
    <ul className={`qb-grid qb-grid--${quizzes.length > 4 ? 'wide' : 'four'}`} aria-label={label}>
      {quizzes.map((q) => {
        const r = results[q.id];
        const { state, fill } = badgeState(r);
        return (
          <li key={q.id}>
            <a href={url(`/quiz/${q.id}`)} className={`card card-pad lift quiz-card qb-tile qb-tile--${state}`} style={{ '--medal': badgeColor(q) } as CSSProperties}>
              <span className="qb-medal">
                <ProgressRing fill={fill} size={84} stroke={6} color="var(--medal)" dashed={state === 'new'}>
                  <span className="qb-face"><Face q={q} /></span>
                </ProgressRing>
                {state === 'passed' && <span className="qb-check" aria-hidden="true"><Icon name="check" size={14} /></span>}
              </span>
              <span className="qb-text"><b>{q.title}</b><span className="muted small">{q.questions.length} questions</span></span>
              {r ? <span className={`tag ${passed(r) ? 'explored' : ''}`}>{passed(r) ? 'Passed' : 'Best'} {r.score}/{r.total}</span> : <span className="small accent">Start<Icon name="arrow" size={16} className="ico-end" /></span>}
            </a>
          </li>
        );
      })}
    </ul>
  );
}
