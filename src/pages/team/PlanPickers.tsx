import type { CSSProperties } from 'react';
import { Icon } from '../../components/companies/icons';
import type { IconName } from '../../components/companies/types';
import { QUIZZES, type Quiz } from '../../data/quizzes';
import { TRACKS } from '../../data/tracks';
import type { TierId } from '../../data/types';
import { badgeColor } from '../learn/QuizBadges';
import { count, planSummary, trackMinutes } from './teamLogic';
import './team.css';

/** Icon of each model family on its medal (the same as the quiz badges). */
const FAMILY_ICON: Record<TierId, IconName> = { classical: 'table', deep: 'layers', genai: 'chat', agentic: 'route' };

/**
 * The seven tracks as cards. Each card is the label of a real checkbox, so the form works as before: the checkbox is the
 * control, the card is what you tap, and the selected state is told by the tick as well as by the border.
 */
export function TrackTiles({ picked, toggle }: { picked: string[]; toggle: (id: string) => void }) {
  return (
    <div className="opts team-opts team-tiles">
      {TRACKS.map((t) => (
        <label key={t.id} className={`opt team-tile ${picked.includes(t.id) ? 'on' : ''}`}>
          <input type="checkbox" checked={picked.includes(t.id)} onChange={() => toggle(t.id)} />
          <span className="team-ico" aria-hidden="true"><Icon name={t.icon ?? 'route'} size={22} /></span>
          <span className="team-tile-body"><b>{t.title}</b><span className="muted small" style={{ display: 'block' }}>{t.who} About {trackMinutes(t.id)} minutes.</span></span>
        </label>
      ))}
    </div>
  );
}

/** The face of a quiz medal: the framework's short name, or the icon of the model family. */
function Face({ q }: { q: Quiz }) {
  if (q.kind === 'family') return <Icon name={FAMILY_ICON[q.id as TierId] ?? 'book'} size={20} />;
  return <span className="team-abbr">{q.id.toUpperCase()}</span>;
}

/** The fourteen quizzes as tiles with the same medal colours as the quiz badges. */
export function QuizTiles({ picked, toggle }: { picked: string[]; toggle: (id: string) => void }) {
  return (
    <div className="team-quiz-grid team-qtiles">
      {QUIZZES.map((q) => (
        <label key={q.id} className={`team-qtile ${picked.includes(q.id) ? 'on-q' : ''}`} style={{ '--medal': badgeColor(q) } as CSSProperties}>
          <input type="checkbox" checked={picked.includes(q.id)} onChange={() => toggle(q.id)} />
          <span className="team-medal" aria-hidden="true"><Face q={q} /></span>
          <span className="team-qtitle">{q.title}</span>
        </label>
      ))}
    </div>
  );
}

/** What is picked so far, kept in view while you choose. The minutes are the page's own estimate, the same number as in the link box. */
export function PlanSummary({ tracks, quizzes }: { tracks: string[]; quizzes: string[] }) {
  const s = planSummary({ tracks, quizzes });
  return (
    <div className={`team-sum ${s.tracks + s.quizzes > 0 ? 'team-sum--live' : ''}`} role="status" aria-label="Your selection">
      <span className="team-sum-n"><b>{count(s.tracks, 'track', 'tracks')}</b></span>
      <span className="team-sum-n"><b>{count(s.quizzes, 'quiz', 'quizzes')}</b></span>
      {s.tracks + s.quizzes > 0 && <span className="team-sum-t">Total: about {s.minutes} minutes</span>}
    </div>
  );
}
