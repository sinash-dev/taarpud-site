import type { ReactNode } from 'react';
import { ReviewBadge } from '../ReviewBadge';
import { fmtDate } from '../../data/site';
import { dutiesText } from '../../lib/graphText';
import { LADDER_MAX, ladderAway, ladderNudges, ladderPositions, pickMarks, type LadderDate } from './ladderLogic';
import './ladder.css';

/* ------------------------------------------------------------------ the glyph */

/**
 * The small ladder other pages reuse to say "this level of this many": `rungs` bars of equal width, one filled.
 * Equal widths on purpose: a shape that narrows would suggest shares that do not exist. Decoration only; the caller
 * puts the words in `aria-label` on a wrapper or beside it.
 */
export function LadderGlyph({ rungs, at, className }: { rungs: number; at: number | null; className?: string }) {
  const h = 8, gap = 4, w = 40;
  const H = rungs * h + (rungs - 1) * gap;
  return (
    <svg viewBox={`0 0 ${w} ${H}`} className={['ldr-glyph', className].filter(Boolean).join(' ')} aria-hidden="true" focusable="false">
      {Array.from({ length: rungs }, (_, i) => (
        <rect key={i} x={0} y={i * (h + gap)} width={w} height={h} rx={2} className={i === at ? 'ldr-rung ldr-rung--on' : 'ldr-rung'} />
      ))}
    </svg>
  );
}

/* ------------------------------------------------------------------ the date ladder */

export interface LadderMark extends LadderDate {
  key: string;
  /** the date as written */
  dateText: string;
  title: ReactNode;
  /** a short line after the title: the duties that start, or the event text */
  detail?: ReactNode;
  /** Obligation Graph review status; the "Draft – not yet reviewed" label is drawn whenever it applies */
  review?: string;
  /** a date where duties end is drawn as a diamond */
  kind?: 'starts' | 'ends';
}

/** Marks from graph deadline groups. `link` turns the name into a link. */
export function marksFromGraph(
  rows: { date: string; instrumentId: string; shortName: string; count: number; reviewStatus: string; kind?: 'starts' | 'ends' }[],
  link?: (instrumentId: string) => string | undefined,
): LadderMark[] {
  return rows.map((d) => {
    const href = link?.(d.instrumentId);
    return {
      key: `${d.kind ?? 'starts'}-${d.instrumentId}-${d.date}`,
      from: d.date,
      dateText: fmtDate(d.date),
      title: href ? <a href={href}>{d.shortName}</a> : <span>{d.shortName}</span>,
      detail: d.kind === 'ends' ? `${d.count === 1 ? '1 duty ends' : `${d.count} duties end`}` : dutiesText(d.count),
      review: d.reviewStatus,
      kind: d.kind,
    };
  });
}

export interface DateLadderProps {
  marks: LadderMark[];
  /** ISO date drawn as the "Today" rule */
  today: string;
  /** Most marks drawn; never more than four. */
  max?: number;
  /** Accessible name of the list. */
  label?: string;
  /** Hook for pages and tests (the guide keeps `g-dates`). */
  listClassName?: string;
  /** Where the dates left out are, for example "in the table". */
  moreIn?: string;
}

/**
 * Time drawn as it runs. A "Today" rule, then the next dates (at most four) on a line whose length is linear in days;
 * every date is also written out in the list below it: the date as written, the days away, the name and the review
 * label. Below about 480 px of width the line is not drawn and the list is all there is. Month-only dates are brackets.
 */
export function DateLadder({ marks, today, max = LADDER_MAX, label = 'The next dates', listClassName, moreIn }: DateLadderProps) {
  const { shown, more } = pickMarks(marks, max);
  if (shown.length === 0) return null;
  const pos = ladderPositions(shown, today);
  const nudge = ladderNudges(pos.map((p) => p.at));
  const hasEnd = shown.some((m) => m.kind === 'ends');
  return (
    <div className="ldr">
      <p className="ldr-today mono">Today, {fmtDate(today)}</p>
      <div className="ldr-axis" aria-hidden="true">
        <div className="ldr-track">
          <span className="ldr-now" />
          {shown.map((m, i) => (
            <span key={m.key}>
              {pos[i].until !== undefined && pos[i].until! > pos[i].at && (
                <span className="ldr-bracket" style={{ insetInlineStart: `${pos[i].at}%`, inlineSize: `${pos[i].until! - pos[i].at}%` }} />
              )}
              <span className={`ldr-mk${m.kind === 'ends' ? ' ldr-mk--end' : ''}`} style={{ insetInlineStart: `${pos[i].at}%`, '--n': nudge[i] } as React.CSSProperties}><span>{i + 1}</span></span>
            </span>
          ))}
        </div>
      </div>
      <ol className={['ldr-list', listClassName].filter(Boolean).join(' ')} aria-label={label}>
        {shown.map((m, i) => (
          <li key={m.key} className={m.kind === 'ends' ? 'ldr-li ldr-li--end' : 'ldr-li'}>
            <span className="ldr-n" aria-hidden="true">{i + 1}</span>
            <span className="ldr-row">
              <b className="ldr-date mono ticker-d">{m.dateText}</b>
              <span className="ldr-away">{ladderAway(m, today)}</span>
              <span className="ldr-what">{m.kind && <b>{m.kind === 'starts' ? 'Starts' : 'Ends'}: </b>}{m.title}{m.detail ? <>, {m.detail}</> : null}</span>
              {m.review ? <ReviewBadge status={m.review} /> : null}
            </span>
          </li>
        ))}
      </ol>
      {more > 0 && <p className="ldr-more">and {more} more {more === 1 ? 'date' : 'dates'}{moreIn ? ` ${moreIn}` : ''}</p>}
      {hasEnd && (
        <ul className="ldr-key" aria-label="Legend">
          <li><span className="ldr-keymk" aria-hidden="true" /> Duties start</li>
          <li><span className="ldr-keymk ldr-keymk--end" aria-hidden="true" /> Duties end</li>
        </ul>
      )}
    </div>
  );
}
