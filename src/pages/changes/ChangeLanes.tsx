/** V-04: one lane per law. Mark at publication, line to the effective date, mark shape by kind. */
import type { CSSProperties } from 'react';
import { Figure, Scroll } from '../../components/companies/viz/shared';
import { ReviewBadge } from '../../components/ReviewBadge';
import { SHOW_DRAFT_LABELS } from '../../lib/draftLabels';
import { fmtDate } from '../../data/site';
import { kindLabel } from '../../lib/changeText';
import type { GraphChange } from '../../lib/graphCore';
import { axisRange, buildLanes, parseSpan, type PlacedMark } from './lanesLogic';
import '../../components/companies/viz/viz.css';
import './lanes.css';
import { Icon } from '../../components/companies/icons';

/** "6 Nov 2026", or "Mar 2025" when only the month is known. */
export function dateText(s: string | undefined): string {
  if (!s) return '';
  return parseSpan(s)?.month ? new Date(`${s}-15T12:00:00Z`).toLocaleDateString('en-GB', { month: 'short', year: 'numeric', timeZone: 'UTC' }) : fmtDate(s);
}

type ShapeId = 'circle' | 'square' | 'diamond' | 'up' | 'down' | 'plus' | 'hex';
const SHAPE: Record<string, ShapeId> = {
  entered_into_force: 'circle', adopted: 'square', amended: 'diamond', delayed: 'up', replaced: 'down', enforcement_update: 'plus', standard_cited: 'hex',
};
const shapeOf = (kind: string): ShapeId => SHAPE[kind] ?? 'circle';

const PATH: Record<ShapeId, string> = {
  circle: 'M8 2.5a5.5 5.5 0 100 11 5.5 5.5 0 000-11z',
  square: 'M3 3h10v10H3z',
  diamond: 'M8 1.5L14.5 8 8 14.5 1.5 8z',
  up: 'M8 2L14.5 13.5h-13z',
  down: 'M8 14L1.5 2.5h13z',
  plus: 'M6 2h4v4h4v4h-4v4H6v-4H2V6h4z',
  hex: 'M4.6 2.5h6.8L14.5 8l-3.1 5.5H4.6L1.5 8z',
};

export function Shape({ kind, hollow }: { kind: string; hollow?: boolean }) {
  return (
    <svg className={hollow ? 'chl-shape chl-shape--hollow' : 'chl-shape'} width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      <path d={PATH[shapeOf(kind)]} />
    </svg>
  );
}

const pct = (x: number) => `${(x * 100).toFixed(3)}%`;
export const ROW_PX = 56;

export interface ChangeLanesProps {
  /** the changes to draw (after the page's filter) */
  items: GraphChange[];
  /** every change, so the axis does not move when the filter changes */
  all: GraphChange[];
  shortName: (instrumentId: string) => string;
  today: string;
}

export function ChangeLanes({ items, all, shortName, today }: ChangeLanesProps) {
  const axis = axisRange(all.flatMap((c) => [c.date, c.effectiveDate]), today);
  const lanes = buildLanes(items, axis);
  const byId = new Map(items.map((c) => [c.id, c]));
  const todayX = (Date.parse(`${today}T00:00:00Z`) / 86_400_000 - axis.start) / (axis.end - axis.start);
  const rowsTotal = lanes.reduce((n, l) => n + l.rows, 0);
  const kinds = [...new Set(items.map((c) => c.kind))];
  const anyHollow = items.some((c) => !c.effectiveDate);
  const anyMonth = items.some((c) => parseSpan(c.date)?.month || parseSpan(c.effectiveDate)?.month);
  const anyLine = lanes.some((l) => l.marks.some((m) => m.lineTo !== undefined));
  const anySame = lanes.some((l) => l.marks.some((m) => m.sameDay));
  const review = items.some((c) => c.review.status === 'machine_draft') ? 'machine_draft' : (items[0]?.review.status ?? '');
  const status = (m: PlacedMark) => byId.get(m.id)!.review.status;

  return (
    <div className="chl-wrap">
      <Figure
        title="Changes by law, on a time line"
        className="chl-fig"
        caption={`One lane for each law. A mark is placed on the day a change was published; a line runs from it to the day it takes effect. Time is drawn to scale, from ${fmtDate(new Date(axis.start * 86_400_000).toISOString().slice(0, 10))} to ${fmtDate(new Date(axis.end * 86_400_000).toISOString().slice(0, 10))}.`}
        reviewStatus={review}
        table={(
          <table className="fcv-table">
            <thead><tr><th scope="col">Published</th><th scope="col">Takes effect</th><th scope="col">Kind</th><th scope="col">Law</th><th scope="col">Change</th>{SHOW_DRAFT_LABELS && <th scope="col">Review</th>}</tr></thead>
            <tbody>
              {items.map((c) => (
                <tr key={c.id}>
                  <td>{dateText(c.date) || 'Not stated'}</td>
                  <td>{c.effectiveDate ? dateText(c.effectiveDate) : 'Not stated'}</td>
                  <td>{kindLabel(c.kind)}</td>
                  <td>{shortName(c.instrumentId)}</td>
                  <th scope="row"><a href={`#${c.id}`}>{c.title}</a></th>
                  {SHOW_DRAFT_LABELS && <td><ReviewBadge status={c.review.status} /></td>}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      >
        <Scroll label="Changes by law, on a time line">
          <div className="chl" style={{ '--chl-rows': rowsTotal || 1 } as CSSProperties}>
            <div className="chl-head" aria-hidden="true">
              <div className="chl-today-label mono" style={{ insetInlineEnd: `calc(${pct(1 - todayX)} + 6px)` }}>Today, {fmtDate(today)}</div>
              {axis.years.map((y) => {
                const x = (Date.UTC(y, 0, 1) / 86_400_000 - axis.start) / (axis.end - axis.start);
                return <span key={y} className={`chl-year mono${x > 0.9 ? ' chl-year--end' : ''}`} style={{ insetInlineStart: pct(x) }}>{y}</span>;
              })}
            </div>
            <ol className="chl-lanes" aria-label="Laws, with their changes">
              {lanes.map((lane) => (
                <li key={lane.instrumentId} className="chl-lane" style={{ blockSize: lane.rows * ROW_PX }}>
                  <p className="chl-name">{shortName(lane.instrumentId)}</p>
                  <div className="chl-plot">
                    {lane.marks.map((m) => {
                      const c = byId.get(m.id)!;
                      const top = m.row * ROW_PX;
                      const eff = c.effectiveDate ? dateText(c.effectiveDate) : 'not stated';
                      return (
                        <span key={m.id}>
                          {m.placed && m.lineTo !== undefined && (
                            <span className="chl-line" style={{ insetInlineStart: pct(m.x), inlineSize: pct(m.lineTo - m.x), insetBlockStart: top + 7 }} />
                          )}
                          {m.placed && m.effBracket && (
                            <span className="chl-bracket" style={{ insetInlineStart: pct(m.effBracket[0]), inlineSize: pct(m.effBracket[1] - m.effBracket[0]), insetBlockStart: top + 1 }} />
                          )}
                          {m.placed && m.x2 !== undefined && (
                            <span className="chl-bracket" style={{ insetInlineStart: pct(m.x), inlineSize: pct(m.x2 - m.x), insetBlockStart: top + 1 }} />
                          )}
                          <a
                            href={`#${c.id}`}
                            className={`chl-mk${m.flip ? ' chl-mk--flip' : ''}${m.placed ? '' : ' chl-mk--free'}`}
                            style={m.placed ? (m.flip ? { insetInlineEnd: pct(1 - m.x), insetBlockStart: top } : { insetInlineStart: pct(m.x), insetBlockStart: top }) : { insetInlineStart: 0, insetBlockStart: top }}
                          >
                            <Shape kind={m.kind} hollow={m.hollow} />
                            <span className="chl-lab">
                              <span className="chl-d mono">{c.date ? dateText(c.date) : 'Date not stated'}</span>
                              {!m.sameDay && <span className="chl-e mono"><Icon name="arrow" size={12} className="ico-start" />{m.hollow ? 'not stated' : eff}</span>}
                              <span className="sr-only">. {c.title}. {kindLabel(c.kind)}; takes effect {eff}{SHOW_DRAFT_LABELS && status(m) === 'machine_draft' ? '. Draft – not yet reviewed' : ''}</span>
                            </span>
                          </a>
                        </span>
                      );
                    })}
                  </div>
                </li>
              ))}
              <li className="chl-rules" aria-hidden="true">
                <span className="chl-grid">
                  {axis.years.map((y) => <i key={y} style={{ insetInlineStart: pct((Date.UTC(y, 0, 1) / 86_400_000 - axis.start) / (axis.end - axis.start)) }} />)}
                  <b className="chl-today" style={{ insetInlineStart: pct(todayX) }} />
                </span>
              </li>
            </ol>
          </div>
        </Scroll>
        <ul className="chl-key" aria-label="How to read the figure">
          {kinds.map((k) => <li key={k}><Shape kind={k} /> {kindLabel(k)}</li>)}
          {anyHollow && <li><Shape kind="circle" hollow /> Hollow mark: no effective date stated</li>}
          {anyLine && <li><span className="chl-keyline" aria-hidden="true" /> Line: from publication to the day it takes effect</li>}
          {anySame && <li>No line: it takes effect on the day it is published</li>}
          {anyMonth && <li><span className="chl-keybr" aria-hidden="true" /> Bracket: only the month is known</li>}
          <li><span className="chl-keytoday" aria-hidden="true" /> Vertical rule: today</li>
        </ul>
      </Figure>
    </div>
  );
}
