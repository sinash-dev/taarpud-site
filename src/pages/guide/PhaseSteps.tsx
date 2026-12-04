/** V-09: how far the phase-in has come. Six equal steps, the running count as text. */
import { Figure } from '../../components/companies/viz/shared';
import { Status } from '../../components/ui/Status';
import { ladderAway } from '../../components/ui/ladderLogic';
import { fmtDate } from '../../data/site';
import { deadlineGroupsLite } from '../../lib/graphLite';
import { phaseSteps } from './guideModel';
import '../../components/companies/viz/viz.css';

export function PhaseSteps({ instrumentId, today }: { instrumentId: string; today: string }) {
  const steps = phaseSteps(deadlineGroupsLite(instrumentId), today);
  if (steps.length === 0) return null;
  const review = steps.find((s) => s.reviewStatus)?.reviewStatus ?? '';
  return (
    <Figure
      title="How far the phase-in has come"
      className="g-phase"
      caption="Running total of graph entries (draft) that start to apply, date by date."
      reviewStatus={review}
      table={(
        <table className="fcv-table">
          <thead><tr><th scope="col">Date</th><th scope="col">New</th><th scope="col">Total</th></tr></thead>
          <tbody>{steps.map((s) => <tr key={s.date}><td>{fmtDate(s.date)}</td><td>{s.added}</td><td>{s.total}</td></tr>)}</tbody>
        </table>
      )}
    >
      <ol className="g-steps" aria-label="Phase-in, step by step">
        {steps.map((s) => (
          <li key={s.date} className={s.inEffect ? 'g-step g-step--now' : 'g-step'}>
            <b className="g-step-d mono">{fmtDate(s.date)}</b>
            <span className="g-step-n">{s.total}</span>
            <span className="g-step-u">graph entries (draft)</span>
            <span className="g-step-new muted">{s.added} new</span>
            {s.inEffect ? <Status tone="now" label="In effect" /> : <><Status tone="next" label="Upcoming" /><span className="g-step-away muted">{ladderAway({ from: s.date }, today)}</span></>}
          </li>
        ))}
      </ol>
    </Figure>
  );
}
