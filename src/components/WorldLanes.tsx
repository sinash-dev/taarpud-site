/**
 * The worldwide timeline as lanes: one lane per framework, time to scale and left to right (also on right-to-left pages).
 * A picture over the list below it: every mark is a month with at least one date, and every date is in the list. A number
 * on a mark counts its dates; no mark changes size. Hidden from assistive technology; the list is the text. Below 860 px
 * the lanes scroll sideways inside a focusable region, with a cue.
 */
import { useEffect, useRef, type CSSProperties } from 'react';
import type { WorldLanes as Model } from './worldTimelineModel';
import './worldLanes.css';

const pct = (x: number) => `${(x * 100).toFixed(3)}%`;

export function WorldLanes({ model, label = 'Timeline of AI rules by framework, scrolls sideways' }: { model: Model; label?: string }) {
  const { lanes, axis, todayX } = model;
  const box = useRef<HTMLDivElement>(null);
  const has = lanes.length > 0;
  // where the figure is wider than the screen, start with today in view: the dates still to come are the news
  useEffect(() => {
    const el = box.current;
    if (el && el.scrollWidth > el.clientWidth) el.scrollLeft = Math.max(0, el.scrollWidth * todayX - el.clientWidth * 0.7);
  }, [has, todayX]);
  if (!has) return null;
  const span = axis.end - axis.start;
  const yearX = (y: number) => (Date.UTC(y, 0, 1) / 86_400_000 - axis.start) / span;
  const anyYear = lanes.some((l) => l.marks.some((m) => m.year));
  const anyOpen = lanes.some((l) => l.marks.some((m) => m.open));
  return (
    <figure className="wtl">
      <div ref={box} className="wtl-scroll" role="region" aria-label={label} tabIndex={0}>
        <div className="wtl-fig" aria-hidden="true" style={{ '--wtl-lanes': lanes.length } as CSSProperties}>
          <div className="wtl-head">
            {axis.years.map((y) => <span key={y} className="wtl-year mono" style={{ insetInlineStart: pct(yearX(y)) }}>{y}</span>)}
          </div>
          <ol className="wtl-lanes">
            {lanes.map((lane) => (
              <li key={lane.id} className="wtl-lane">
                <p className="wtl-name">{lane.short}</p>
                <div className="wtl-plot">
                  {lane.marks.map((m) => (
                    <a
                      key={m.month + m.x2}
                      href={`#wt-${m.listYear}`}
                      tabIndex={-1}
                      title={m.dates.join(', ')}
                      className={`wtl-mk${m.open ? ' wtl-mk--open' : ''}${m.year ? ' wtl-mk--year' : ''}`}
                      style={m.year ? { insetInlineStart: pct(m.x), inlineSize: pct(m.x2 - m.x) } : { insetInlineStart: pct(m.x) }}
                    >
                      {m.count > 1 && <span className="wtl-n mono">{m.count}</span>}
                    </a>
                  ))}
                </div>
              </li>
            ))}
            <li className="wtl-rules">
              <span className="wtl-grid">
                {axis.years.map((y) => <i key={y} style={{ insetInlineStart: pct(yearX(y)) }} />)}
                <b className="wtl-today" style={{ insetInlineStart: pct(todayX) }} />
              </span>
            </li>
          </ol>
        </div>
      </div>
      <figcaption className="wtl-cap">
        <ul className="wtl-key">
          <li><span className="wtl-keymk" />A month with a date</li>
          {anyOpen && <li><span className="wtl-keymk wtl-keymk--open" />Hollow: not yet passed</li>}
          {anyYear && <li><span className="wtl-keyyear" />Bracket: only the year is known</li>}
          <li><span className="wtl-keytoday" />Vertical rule: today</li>
          <li>A number counts the dates in that month</li>
        </ul>
        <p className="wtl-cue muted">Scrolls sideways</p>
      </figcaption>
    </figure>
  );
}
