import { DateRail, type RailMark } from '../../components/stage';
import { longDate, type Deadline } from '../../lib/register';
import { groupDeadlines, type DateGroup } from './dateGroups';
import './comingUp.css';

/**
 * One mark per date (not per system), so systems that share a date stand together. The words are the old list's words:
 * the date as written, the days away, then each system with its sentence. `kind` stays `event`: the sentence already
 * says "from", and no "Starts:" word is added.
 */
export function deadlineMarks(groups: DateGroup[]): RailMark[] {
  return groups.map((g) => ({
    key: g.iso,
    from: g.iso,
    dateText: g.long,
    title: (
      <span className="cu-what">
        <span className="cu-away">{g.away}</span>
        <span className="cu-sys">
          {g.entries.map((e, i) => <span key={i} className="cu-e"><b>{e.system}</b><span className="small muted cu-label">{e.label}</span></span>)}
        </span>
      </span>
    ),
  }));
}

/**
 * The dates still ahead (V-05), as dated marks on an axis with a Today rule. The same dates are written out below the axis
 * in date order (`DateRail` always does that): date, days away, then each system with its sentence. On narrow screens
 * the axis is left out and the list stays.
 */
export function ComingUp({ items, today = new Date() }: { items: Deadline[]; today?: Date }) {
  const iso = today.toISOString().slice(0, 10);
  const groups = groupDeadlines(items, iso);
  if (groups.length === 0) return <p className="small muted">No upcoming dates for these systems.</p>;
  return (
    <div className="cu">
      <p className="cu-today mono">Today, {longDate(iso)}</p>
      <DateRail className="cu-rail" marks={deadlineMarks(groups)} today={iso} label="Upcoming dates" />
    </div>
  );
}
