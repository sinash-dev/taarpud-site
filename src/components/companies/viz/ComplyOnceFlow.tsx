import { useId, useState } from 'react';
import type { ComplyOnce, DemoObligation } from '../../../lib/companiesDemo';
import { Figure } from './shared';
import { clip, plural } from './labels';

export interface ComplyOnceFlowProps {
  complyOnce: ComplyOnce;
  /** The obligations the control set was built for. */
  obligations: DemoObligation[];
  /** Controls drawn; the rest are counted in the table. Default 8. */
  maxControls?: number;
  isPlaceholder?: boolean;
  reviewStatus?: string;
  caption?: string;
}

export interface LawSummary {
  instrumentId: string;
  shortName: string;
  total: number;
  full: number;
  partial: number;
  unmapped: number;
  /** Obligation ids with their coverage, in id order. */
  cells: { id: string; state: 'full' | 'partial' | 'unmapped' }[];
}

/** Per law: how many of its obligations the whole control set covers fully, partly or not at all. */
export function lawSummaries(co: ComplyOnce, obligations: readonly DemoObligation[]): LawSummary[] {
  const best = new Map<string, 'full' | 'partial'>();
  for (const l of co.links) {
    if (l.coverage === 'full' || !best.has(l.obligationId)) best.set(l.obligationId, l.coverage);
  }
  const out = new Map<string, LawSummary>();
  for (const o of [...obligations].sort((a, b) => (a.id < b.id ? -1 : 1))) {
    let s = out.get(o.instrumentId);
    if (!s) out.set(o.instrumentId, (s = { instrumentId: o.instrumentId, shortName: o.instrumentShortName, total: 0, full: 0, partial: 0, unmapped: 0, cells: [] }));
    const state = best.get(o.id) ?? 'unmapped';
    s.total++;
    s[state]++;
    s.cells.push({ id: o.id, state });
  }
  return [...out.values()];
}

export interface FlowLink { controlId: string; instrumentId: string; count: number }

/** How many obligations of each law each drawn control covers. */
export function flowLinks(co: ComplyOnce, obligations: readonly DemoObligation[], drawn: readonly string[]): FlowLink[] {
  const inst = new Map(obligations.map((o) => [o.id, o.instrumentId]));
  const want = new Set(drawn);
  const m = new Map<string, FlowLink>();
  for (const l of co.links) {
    if (!want.has(l.controlId)) continue;
    const instrumentId = inst.get(l.obligationId);
    if (!instrumentId) continue;
    const key = `${l.controlId}|${instrumentId}`;
    const cur = m.get(key) ?? { controlId: l.controlId, instrumentId, count: 0 };
    cur.count++;
    m.set(key, cur);
  }
  return [...m.values()];
}

/** Which control ids stay lit when `active` is focused: itself, and the laws it reaches. */
export function litSet(links: readonly FlowLink[], active: string | null): { controls: Set<string>; laws: Set<string> } {
  if (!active) return { controls: new Set(links.map((l) => l.controlId)), laws: new Set(links.map((l) => l.instrumentId)) };
  const mine = links.filter((l) => l.controlId === active);
  return { controls: new Set([active]), laws: new Set(mine.map((l) => l.instrumentId)) };
}

const W = 760;
const CTRL_W = 300;
const CTRL_H = 44;
const CTRL_GAP = 8;
const LAW_X = 470;
const LAW_W = W - LAW_X;
const TICK = 10;
const TICK_GAP = 3;
const PER_ROW = Math.floor((LAW_W - 24) / (TICK + TICK_GAP));

interface LawBox { law: LawSummary; y: number; h: number }

/** Break a label into at most two lines on word edges; the second line is clipped. */
export function wrap(text: string, max: number): string[] {
  if (text.length <= max) return [text];
  const cut = text.lastIndexOf(' ', max);
  if (cut < 8) return [clip(text, max)];
  return [text.slice(0, cut), clip(text.slice(cut + 1), max)];
}

export function layoutLaws(laws: readonly LawSummary[]): LawBox[] {
  let y = 0;
  return laws.map((law) => {
    const rows = Math.ceil(law.total / PER_ROW);
    const h = 46 + rows * (TICK + TICK_GAP) + 10;
    const box = { law, y, h };
    y += h + 14;
    return box;
  });
}

export function ComplyOnceFlow({ complyOnce: co, obligations, maxControls = 8, isPlaceholder, reviewStatus, caption }: ComplyOnceFlowProps) {
  const uid = useId().replace(/:/g, '');
  const [active, setActive] = useState<string | null>(null);
  const drawn = co.controls.slice(0, maxControls);
  const hidden = co.controls.slice(maxControls);
  const laws = lawSummaries(co, obligations);
  const boxes = layoutLaws(laws);
  const links = flowLinks(co, obligations, drawn.map((c) => c.id));
  const lit = litSet(links, active);
  const ctrlH = drawn.length * (CTRL_H + CTRL_GAP) - CTRL_GAP;
  const lawsH = boxes.length ? boxes[boxes.length - 1].y + boxes[boxes.length - 1].h : 0;
  const H = Math.max(ctrlH, lawsH) + 4;
  const ctrlY = (i: number) => i * (CTRL_H + CTRL_GAP) + (H - ctrlH) / 2;
  // each law gets its links stacked down its left edge
  const used = new Map<string, number>();
  const maxCount = Math.max(1, ...links.map((l) => l.count));
  const text = caption ?? 'One control can serve several duties in several laws. The lines join each of the largest controls to the laws it helps with; thicker means more duties.';

  const table = (
    <>
      <table className="fcv-table">
        <caption className="fcv-tcap">Controls, largest first</caption>
        <thead><tr><th scope="col">Control</th><th scope="col">Duties covered</th><th scope="col">Fully</th><th scope="col">Partly</th><th scope="col">Laws</th></tr></thead>
        <tbody>
          {drawn.map((c) => {
            const mine = links.filter((l) => l.controlId === c.id);
            return (
              <tr key={c.id}>
                <th scope="row">{c.name}</th><td>{c.obligationIds.length}</td><td>{c.full}</td><td>{c.partial}</td>
                <td>{mine.map((l) => `${laws.find((x) => x.instrumentId === l.instrumentId)?.shortName ?? l.instrumentId} (${l.count})`).join(', ')}</td>
              </tr>
            );
          })}
          {hidden.length > 0 && (
            <tr><th scope="row">and {hidden.length} more {hidden.length === 1 ? 'control' : 'controls'}</th><td colSpan={4}>Not drawn. Together they cover {new Set(hidden.flatMap((c) => c.obligationIds)).size} duties.</td></tr>
          )}
        </tbody>
      </table>
      <table className="fcv-table">
        <caption className="fcv-tcap">Duties by law, for the whole control set</caption>
        <thead><tr><th scope="col">Law</th><th scope="col">Duties</th><th scope="col">Fully covered</th><th scope="col">Partly covered</th><th scope="col">No mapped control</th></tr></thead>
        <tbody>
          {laws.map((l) => <tr key={l.instrumentId}><th scope="row">{l.shortName}</th><td>{l.total}</td><td>{l.full}</td><td>{l.partial}</td><td>{l.unmapped}</td></tr>)}
        </tbody>
      </table>
    </>
  );

  return (
    <Figure title="Comply once, cover many" caption={text} className="fcv-flow" reviewStatus={reviewStatus} placeholder={isPlaceholder} table={table} tableLabel="Comply once, as tables">
      <svg width="0" height="0" className="fcv-defs" aria-hidden="true" focusable="false">
        <defs>
          <pattern id={`${uid}-hatch`} width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width="5" height="5" className="fcv-hatch-bg" />
            <line x1="0" y1="0" x2="0" y2="5" className="fcv-hatch-line" />
          </pattern>
        </defs>
      </svg>
      <p className="fcv-headline">{co.headline}</p>
      <p className="fcv-sub">{co.honesty}</p>
      <svg className="fcv-flow-svg" viewBox={`0 0 ${W} ${H}`} role="group" aria-label={`${co.headline}. ${co.honesty} The tables below list every control.`}>
        {links.map((l) => {
          const ci = drawn.findIndex((c) => c.id === l.controlId);
          const box = boxes.find((b) => b.law.instrumentId === l.instrumentId);
          if (ci < 0 || !box) return null;
          const k = used.get(l.instrumentId) ?? 0;
          used.set(l.instrumentId, k + 1);
          const x1 = CTRL_W;
          const y1 = ctrlY(ci) + CTRL_H / 2;
          const x2 = LAW_X;
          const y2 = box.y + 14 + Math.min(k, 6) * 5 + 6;
          const mid = (x1 + x2) / 2;
          const on = !active || l.controlId === active;
          return (
            <path
              key={`${l.controlId}-${l.instrumentId}`}
              d={`M${x1},${y1} C${mid},${y1} ${mid},${y2} ${x2},${y2}`}
              className={`fcv-link${on ? ' fcv-on' : ' fcv-off'}`}
              strokeWidth={1.5 + (l.count / maxCount) * 5}
            />
          );
        })}
        {drawn.map((c, i) => {
          const y = ctrlY(i);
          const on = lit.controls.has(c.id);
          return (
            <g
              key={c.id}
              className={`fcv-ctrl${on ? '' : ' fcv-dim'}${active === c.id ? ' fcv-active' : ''}`}
              tabIndex={0}
              role="img"
              aria-label={`${c.name}: covers ${plural(c.obligationIds.length, 'duty', 'duties')}`}
              onMouseEnter={() => setActive(c.id)}
              onMouseLeave={() => setActive(null)}
              onFocus={() => setActive(c.id)}
              onBlur={() => setActive(null)}
            >
              <rect x={0} y={y} width={CTRL_W} height={CTRL_H} rx={8} className="fcv-node" />
              {wrap(c.name, 31).map((ln, k, all) => <text key={k} x={12} y={y + CTRL_H / 2 + 4.5 + (k - (all.length - 1) / 2) * 15} className="fcv-svgt">{ln}</text>)}
              <rect x={CTRL_W - 44} y={y + 6} width={36} height={CTRL_H - 12} rx={6} className="fcv-badge-bg" />
              <text x={CTRL_W - 26} y={y + CTRL_H / 2 + 4.5} textAnchor="middle" className="fcv-svgt fcv-b">{c.obligationIds.length}</text>
            </g>
          );
        })}
        {boxes.map(({ law, y, h }) => (
          <g key={law.instrumentId} className={lit.laws.has(law.instrumentId) ? '' : 'fcv-dim'}>
            <rect x={LAW_X} y={y} width={LAW_W} height={h} rx={10} className="fcv-node fcv-law" />
            <text x={LAW_X + 12} y={y + 20} className="fcv-svgt fcv-b">{clip(law.shortName, 32)}</text>
            <text x={LAW_X + 12} y={y + 37} className="fcv-svgt">{plural(law.total, 'duty', 'duties')}: {law.full} full, {law.partial} part, {law.unmapped} none</text>
            {law.cells.map((cell, i) => {
              const cx = LAW_X + 12 + (i % PER_ROW) * (TICK + TICK_GAP);
              const cy = y + 46 + Math.floor(i / PER_ROW) * (TICK + TICK_GAP);
              const cls = cell.state === 'full' ? 'fcv-tk-full' : cell.state === 'partial' ? 'fcv-tk-part' : 'fcv-tk-none';
              return <rect key={cell.id} x={cx} y={cy} width={TICK} height={TICK} rx={2} className={cls} fill={cell.state === 'partial' ? `url(#${uid}-hatch)` : undefined} />;
            })}
          </g>
        ))}
      </svg>

      <div className="fcv-flow-list">
        <p className="fcv-lead-in">Largest controls, and the laws each one helps with</p>
        <ul className="fcv-cards">
          {drawn.map((c) => {
            const mine = links.filter((l) => l.controlId === c.id);
            return (
              <li key={c.id} className="fcv-card">
                <b>{c.name}</b>
                <span className="fcv-muted">Covers {plural(c.obligationIds.length, 'duty', 'duties')}</span>
                <span className="fcv-chips">
                  {mine.map((l) => <span key={l.instrumentId} className="fcv-chip">{laws.find((x) => x.instrumentId === l.instrumentId)?.shortName ?? l.instrumentId}: {l.count}</span>)}
                </span>
              </li>
            );
          })}
        </ul>
      </div>
      {hidden.length > 0 && <p className="fcv-more">and {hidden.length} more {hidden.length === 1 ? 'control' : 'controls'} in the table</p>}
      <ul className="fcv-legend fcv-legend-row fcv-flow-key" aria-label="Legend for the squares">
        <li><svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><rect x="1" y="1" width="12" height="12" rx="2" className="fcv-tk-full" /></svg> Fully covered duty</li>
        <li><svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><rect x="1" y="1" width="12" height="12" rx="2" className="fcv-tk-part" fill={`url(#${uid}-hatch)`} /></svg> Partly covered</li>
        <li><svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><rect x="1" y="1" width="12" height="12" rx="2" className="fcv-tk-none" /></svg> No mapped control</li>
      </ul>
    </Figure>
  );
}
