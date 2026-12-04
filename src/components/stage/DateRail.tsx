import type { CSSProperties, ReactNode } from 'react';
import { fmtDate } from '../../data/site';
import { assignRows, railPositions, railSpan, yearTicks } from './logic';
import './date-rail.css';

export interface RailMark {
  key: string;
  /** ISO first day of the date (of the month or year for a bracket) */
  from: string;
  /** ISO last day of a month or year bracket */
  to?: string;
  title: ReactNode;
  detail?: ReactNode;
  /** `starts` and `ends` are written out in the list; an `event` is just dated. */
  kind?: 'starts' | 'ends' | 'event';
  /** The date as written when it is not `fmtDate(from)` (for example "Dec 2026"). */
  dateText?: string;
}

const ROW_PX = 26;

/**
 * Dated marks on an axis, any number of them, past and future. Time runs left to right, also in right-to-left pages (the
 * axis is `dir="ltr"`; say so in `caption`). Marks that would overlap stack in rows. The axis is a picture: every mark is
 * also written out, in date order, in the numbered list below it, with its date as written. Pass `today` to draw a rule.
 * (`DateLadder` in ui/Ladder.tsx stays the figure for the next four dates counted from today.)
 */
export function DateRail({ marks, today, start, end, label = 'Dates', caption, className }: {
  marks: RailMark[];
  today?: string;
  start?: string;
  end?: string;
  /** Accessible name of the list. */
  label?: string;
  caption?: ReactNode;
  className?: string;
}) {
  if (marks.length === 0) return null;
  const sorted = [...marks].sort((a, b) => (a.from < b.from ? -1 : a.from > b.from ? 1 : 0));
  const span = start && end ? { start, end } : railSpan(sorted, today);
  const pos = railPositions(sorted, span.start, span.end);
  const rows = assignRows(pos.map((p) => p.at));
  const top = Math.max(...rows);
  const todayAt = today && today >= span.start && today <= span.end ? railPositions([{ from: today }], span.start, span.end)[0].at : null;
  const ticks = yearTicks(span.start, span.end);
  const axisStyle = { '--rail-rows': top + 1, '--rail-row': `${ROW_PX}px` } as CSSProperties;
  return (
    <div className={['rail', className].filter(Boolean).join(' ')}>
      <div className="rail-axis" dir="ltr" aria-hidden="true" style={axisStyle}>
        <div className="rail-line" />
        {ticks.map((t) => <span key={t.year} className="rail-tick mono" style={{ left: `${t.at}%` }}>{t.year}</span>)}
        {todayAt !== null && <span className="rail-today mono" style={{ left: `${todayAt}%` }}>Today</span>}
        {sorted.map((m, i) => (
          <span key={m.key}>
            {pos[i].until !== undefined && pos[i].until! > pos[i].at && <span className="rail-bracket" style={{ left: `${pos[i].at}%`, width: `${pos[i].until! - pos[i].at}%` }} />}
            <span className={`rail-mk rail-mk--${m.kind ?? 'event'}`} style={{ left: `${pos[i].at}%`, '--row': rows[i] } as CSSProperties}><span>{i + 1}</span></span>
          </span>
        ))}
      </div>
      <ol className="rail-list" aria-label={label}>
        {sorted.map((m, i) => (
          <li key={m.key} className="rail-li">
            <span className="rail-n" aria-hidden="true">{i + 1}</span>
            <span className="rail-row">
              <b className="rail-date mono">{m.dateText ?? fmtDate(m.from)}</b>
              <span className="rail-what">{m.kind && m.kind !== 'event' && <b>{m.kind === 'starts' ? 'Starts' : 'Ends'}: </b>}{m.title}{m.detail ? <>, {m.detail}</> : null}</span>
            </span>
          </li>
        ))}
      </ol>
      {caption != null && <p className="rail-caption">{caption}</p>}
    </div>
  );
}
