import type { DemoDeadline } from '../../../lib/companiesDemo';
import { DateLadder, marksFromGraph } from '../../ui/Ladder';
import { LADDER_MAX } from '../../ui/ladderLogic';
import { Figure } from './shared';
import { fmt } from './labels';

export interface DeadlineTimelineProps {
  deadlines: DemoDeadline[];
  /** ISO date drawn as the "Today" rule. */
  today: string;
  /** Most dates to draw (never more than four); the rest are named in the table. */
  max?: number;
  isPlaceholder?: boolean;
  /** Not drawn once on the figure: each date carries its own review label. Kept so callers need no change. */
  reviewStatus?: string;
  caption?: string;
}

const keyOf = (d: DemoDeadline) => `${d.kind}-${d.instrumentId}-${d.date}`;

/** The next dates for the fictional profile as the shared date ladder, with the table as its text alternative. */
export function DeadlineTimeline({ deadlines, today, max = LADDER_MAX, isPlaceholder, caption }: DeadlineTimelineProps) {
  const text = caption ?? 'Dates still to come for the fictional profile, counted from today. A date where duties end is marked as well as one where they start.';
  const empty = isPlaceholder || deadlines.length === 0;
  return (
    <Figure
      title="Next deadlines"
      caption={text}
      className="fcv-dl"
      placeholder={isPlaceholder}
      table={!empty ? (
        <table className="fcv-table">
          <thead><tr><th scope="col">Date</th><th scope="col">What happens</th><th scope="col">Law</th><th scope="col">Duties</th><th scope="col">Days from today</th></tr></thead>
          <tbody>
            {deadlines.map((d) => (
              <tr key={keyOf(d)}>
                <td>{fmt(d.date)}</td><td>{d.kind === 'starts' ? 'Duties start' : 'Duties end'}</td><td>{d.shortName}</td><td>{d.count}</td><td>{d.daysAway}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : undefined}
    >
      {empty ? (
        <p className="fcv-empty">{isPlaceholder ? 'Sample deadlines appear here with live data.' : 'No dates ahead for this profile.'}</p>
      ) : (
        <DateLadder marks={marksFromGraph(deadlines)} today={today} max={max} moreIn="in the table" />
      )}
    </Figure>
  );
}
