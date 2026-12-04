import { Fragment } from 'react';
import { Entry, EntryList } from './ui/Entry';
import { Status } from './ui/Status';
import { parseDate, placeEvents, statusWords, yearNow } from '../lib/timelineDates';
import './timeline.css';

export { parseDate };
const NOW = new Date();
/** current date as a fractional year */
export const TODAY = yearNow(NOW);
/** e.g. "November 2026" */
export const TODAY_LABEL = new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric' }).format(NOW);

/** The word shown beside a date that has not passed: "this month", "this year" or "upcoming". Past dates carry none. */
export function EventMark({ date, status }: { date: string; status: 'past' | 'current' | 'upcoming' }) {
  const words = statusWords(date, status);
  if (!words) return null;
  return <Status tone={status === 'current' ? 'now' : 'next'} label={words} />;
}

/** Vertical timeline: one ruled row per event, date in the margin, a "today" line before the first date still to come. No sideways scroll. */
export function VTimeline({ events, label = 'Timeline' }: { events: { date: string; text: string }[]; label?: string }) {
  const ev = placeEvents(events, new Date());
  const firstOpen = ev.findIndex((e) => e.status !== 'past');
  return (
    <EntryList label={label} className="tl-list">
      {ev.map((e, i) => (
        <Fragment key={e.date + e.text}>
          {i === firstOpen && <li className="tl-today mono">Today · {TODAY_LABEL}</li>}
          <Entry reference={e.date} date as="p" title={e.text} status={e.status === 'past' ? undefined : <EventMark date={e.date} status={e.status} />} />
        </Fragment>
      ))}
    </EntryList>
  );
}

/** Numbered steps, in order. */
export function Roadmap({ steps }: { steps: { t: string; d: string }[] }) {
  return (
    <EntryList ordered label="Roadmap to compliance" className="tl-steps">
      {steps.map((s, i) => (
        <Entry key={s.t} reference={String(i + 1)} title={s.t} as="h4"><p>{s.d}</p></Entry>
      ))}
    </EntryList>
  );
}
