import type { ReactNode } from 'react';
import { Path, pathStates, type PathNode } from '../../components/stage';
import type { Track } from '../../data/tracks';
import { url } from '../../lib/util';
import { ProgressRing } from '../learn/ProgressRing';
import '../learn/tracks.css';
import './team.css';

/**
 * The steps of one track of the plan as a path. Each step keeps its checkbox, its link (which opens in a new tab) and its
 * minutes; the path adds done, next and to do. Same markup as the Learning tracks page, with the wording of this page.
 */
export function TeamTrackPath({ tr, ticked, toggle }: { tr: Track; ticked: number[]; toggle: (i: number) => void }) {
  const ids = tr.steps.map((_, i) => String(i));
  const states = pathStates(ids, ticked.filter((i) => i >= 0 && i < tr.steps.length).map(String));
  const nodes: PathNode[] = tr.steps.map((s, i) => ({
    id: ids[i],
    state: states[i],
    meta: <>{s.min} min · opens in a new tab</>,
    label: (
      <span className="tk-step">
        <label className="step-check tk-check">
          <input type="checkbox" checked={ticked.includes(i)} onChange={() => toggle(i)} />
          <span className="sr-only">Mark step {i + 1} of {tr.title} as done</span>
        </label>
        <a href={url(s.to)} target="_blank" rel="noopener"><b>{i + 1}. {s.t}</b></a>
      </span>
    ),
  }));
  return <Path nodes={nodes} label={`Steps: ${tr.title}`} className="tk-path team-path" />;
}

/** One ring and the words it stands for. The ring is decoration: the sentence beside it says the same. */
function Count({ n, of, children }: { n: number; of: number; children: ReactNode }) {
  return (
    <div className="tb-count">
      <ProgressRing fill={of ? n / of : 0} size={64} stroke={6} dashed={n === 0}><span className="tp-count">{n}/{of}</span></ProgressRing>
      <p className="small">{children}</p>
    </div>
  );
}

/** The progress header of the learner view: a ring for steps and a ring for quizzes, each only when the plan has any. */
export function ProgressRings({ steps, stepsTotal, passed, quizzes }: { steps: number; stepsTotal: number; passed: number; quizzes: number }) {
  if (stepsTotal <= 0 && quizzes <= 0) return null;
  return (
    <div className="tb-counts">
      {stepsTotal > 0 && <Count n={steps} of={stepsTotal}><b>{steps} of {stepsTotal}</b> steps done</Count>}
      {quizzes > 0 && <Count n={passed} of={quizzes}><b>{passed} of {quizzes}</b> quizzes passed</Count>}
    </div>
  );
}
