import { themed } from '../data/palette';
import { AnimatePresence, motion } from 'framer-motion';
import { memo, useCallback, useEffect, useMemo, useState, type CSSProperties, type KeyboardEvent as ReactKeyboardEvent } from 'react';
import { PageHeader } from '../components/ui/PageHeader';
import { ReviewBadge } from '../components/ReviewBadge';
import { SHOW_DRAFT_LABELS } from '../lib/draftLabels';
import { FRAMEWORKS, FW_BY_ID, type FwId } from '../data/frameworks';
import { LAB_BY_ID } from '../data/labs';
import { FW_INSTRUMENTS, controls, graphMeta, instruments, mappingsFor, obligationsFor } from '../lib/graph';
import { SITE_MARK, STRENGTH_LABEL, buildCrosswalk, cellSummary, cellText, crosswalkCsv, filterGroups, refsByInstrument, type XCell, type XRow } from '../lib/crosswalkGraph';
import { url } from '../lib/util';
import { exportFile, textBlob } from '../lib/exportFile';
import { XW_VIEWS, hiddenSummary, initialShown, readShowAll, showAllLabel, stepCell, writeShowAll, type XwView } from './crosswalk/logic';
import './crosswalk/crosswalk.css';

// strength 1 to 3 as an ordinal Persian blue ramp; the number in each cell carries the meaning too
const DOT = ['var(--line2)', themed('xw1', '#567eed'), themed('xw2', '#a6bff7'), themed('xw3', '#e1eafc')];

function buildModel() {
  const cs = controls();
  const mappings = cs.flatMap((c) => mappingsFor(c.id));
  const ins = instruments();
  const obligations = ins.flatMap((i) => obligationsFor(i.id));
  return buildCrosswalk({ controls: cs, controlMappings: mappings, obligations, instruments: ins }, { fwIds: FRAMEWORKS.map((f) => f.id), fwInstruments: FW_INSTRUMENTS });
}

export default function Crosswalk() {
  const meta = graphMeta();
  const model = useMemo(buildModel, []);
  const allIds = useMemo(() => FRAMEWORKS.map((f) => f.id), []);
  const [shown, setShown] = useState<FwId[]>(() => initialShown(allIds, readShowAll()));
  const showingAll = shown.length === allIds.length;
  const toggleAll = () => { writeShowAll(!showingAll); setShown(initialShown(allIds, !showingAll)); };
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('');
  const [pop, setPop] = useState<{ r: XRow; f: FwId } | null>(null);
  // the look of the table is a choice for this visit only: nothing is stored
  const [view, setView] = useState<XwView>('table');
  const heat = view === 'heat';
  const [hot, setHot] = useState<{ r: XRow; f: FwId } | null>(null);
  const openCell = useCallback((r: XRow, f: FwId) => setPop({ r, f }), []);
  const hotCell = useCallback((r: XRow, f: FwId) => setHot({ r, f }), []);
  const groups = filterGroups(model.groups, q, cat);
  const hiddenFws = FRAMEWORKS.filter((f) => !shown.includes(f.id));
  const coreCount = initialShown(allIds, false).length;
  const graphRows = model.rows.filter((r) => !r.legacy);
  const statuses = new Set(graphRows.map((r) => r.reviewStatus));
  const topStatus = graphRows.find((r) => r.reviewStatus === 'machine_draft')?.reviewStatus ?? graphRows[0]?.reviewStatus ?? 'machine_draft';
  const allSame = statuses.size <= 1;
  useEffect(() => {
    if (!pop) return;
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setPop(null); };
    document.addEventListener('keydown', esc);
    return () => document.removeEventListener('keydown', esc);
  }, [pop]);
  const download = () => {
    exportFile('csv', textBlob(crosswalkCsv(groups, FRAMEWORKS), 'text/csv;charset=utf-8'), 'ai-risk-explorer-crosswalk.csv');
  };
  const cell: XCell = pop ? pop.r.cells[pop.f] : null;

  return (
    <div className="wrap xw-page" style={{ padding: '30px 0 44px' }}>
      <PageHeader
        trail={[{ label: 'Tools' }, { label: 'Controls crosswalk' }]}
        title="Controls crosswalk"
        lead={<p>{graphRows.length} governance controls from the AI Obligation Graph (version {meta.graphVersion}, as of {meta.asOf}), and where each of the {FRAMEWORKS.length} frameworks asks for them. Build a control once, then show how it meets several frameworks.</p>}
        facts={[
          { label: 'Controls', value: graphRows.length },
          { label: 'Frameworks', value: FRAMEWORKS.length },
          { label: 'Graph version', value: <span className="mono">{meta.graphVersion}</span> },
          { label: 'Data as of', value: meta.asOf },
        ]}
        factsLabel="Crosswalk in numbers"
        note={(
          <>
            <p><ReviewBadge status={topStatus} />{allSame ? 'All graph mappings are drafts until a person reviews them.' : 'Some graph mappings are still drafts.'}</p>
            <p>A dash means the graph has no mapping for that framework, not necessarily that the framework is silent. OWASP, Singapore and the UK are not in the graph yet. Their cells, and the last row, are checked by hand on this site and carry the marker “{SITE_MARK}”.</p>
          </>
        )}
      />

      <div className="xw-tools">
        <input type="search" className="gl-search" placeholder="Filter controls…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Filter controls" />
        <select className="gl-search xw-cat" value={cat} onChange={(e) => setCat(e.target.value)} aria-label="Show one group of controls">
          <option value="">All groups</option>
          {model.groups.map((g) => <option key={g.category} value={g.category}>{g.label}</option>)}
        </select>
        <div className="chips" role="group" aria-label="Show frameworks" style={{ margin: 0 }}>
          {FRAMEWORKS.map((f) => {
            const on = shown.includes(f.id);
            return <button key={f.id} className={`chip-btn ${on ? 'on' : ''}`} aria-pressed={on} onClick={() => setShown((s) => (on ? (s.length > 1 ? s.filter((x) => x !== f.id) : s) : [...s, f.id]))}>{f.short}</button>;
          })}
        </div>
        <button type="button" className="btn btn-sm" aria-pressed={showingAll} onClick={toggleAll}>{showAllLabel(allIds.length, showingAll, coreCount)}</button>
        <div className="xw-view" role="radiogroup" aria-labelledby="xw-view-l">
          <span id="xw-view-l" className="xw-view-l">View</span>
          <span className="xw-segs">
            {XW_VIEWS.map((v) => (
              <label key={v.id} className="xw-seg"><input type="radio" name="xw-view" value={v.id} checked={view === v.id} onChange={() => setView(v.id)} /><span>{v.label}</span></label>
            ))}
          </span>
        </div>
        <button className="btn btn-sm" onClick={download}>Download CSV</button>
      </div>

      <ul className="xw-legend" aria-label="Strength of mapping">
        {[3, 2, 1, 0].map((n) => (
          <li key={n}>{heat
            ? <span className="xw-sw" data-s={n}><span className="xw-hm" data-s={n} aria-hidden="true" />{n}</span>
            : <span className="xw-lvl" style={n ? { borderColor: DOT[n] } : undefined}>{n}</span>} {STRENGTH_LABEL[n]}</li>
        ))}
        <li><span className="xw-tag">{SITE_MARK}</span> Checked by hand on this site, not from the graph. No strength shown.</li>
      </ul>

      {heat && <p className="xw-read" aria-hidden="true">{hot ? <HotReadout row={hot.r} fw={hot.f} /> : 'Select a cell for its clauses and details.'}</p>}
      <div className="xw-wrap" tabIndex={0} role="region" aria-label={heat ? 'Crosswalk heat view, scrolls sideways' : 'Crosswalk table, scrolls sideways'} data-view={view}>
        <table className="xw" data-view={view} style={{ '--xw-cols': shown.length } as CSSProperties} onKeyDown={heat ? heatKeys : undefined}>
          <caption className="xw-cap">Governance controls (rows) by framework (columns). Each cell gives clause references and a strength from 0 to 3.</caption>
          <thead>
            <tr><th scope="col" className="xw-corner">Control</th>{FRAMEWORKS.map((f) => <th key={f.id} scope="col" className={shown.includes(f.id) ? undefined : 'xw-off'}><a href={url(`/rules/${f.id}`)}>{f.short}</a></th>)}</tr>
          </thead>
          {groups.map((g) => (
            <tbody key={g.category}>
              <tr><th scope="rowgroup" colSpan={shown.length + 1} className="xw-group">{g.label}</th></tr>
              {g.rows.map((r) => (
                <tr key={r.id}>
                  <th scope="row" className="xw-row">
                    <span className="xw-name">{r.name}</span>
                    <span className="xw-desc">{r.description}</span>
                    {SHOW_DRAFT_LABELS && !r.legacy && !allSame && <span className="xw-badge"><ReviewBadge status={r.reviewStatus} /></span>}
                    {hiddenFws.length > 0 && <span className="sr-only">{hiddenSummary(r.cells, hiddenFws)}</span>}
                  </th>
                  {FRAMEWORKS.map((f) => (shown.includes(f.id)
                    ? <Td key={f.id} row={r} fw={f.id} short={f.short} onOpen={openCell} onHot={heat ? hotCell : undefined} />
                    : <td key={f.id} className="xw-off"><span className="xw-ref">{cellText(r.cells[f.id])}</span></td>))}
                </tr>
              ))}
            </tbody>
          ))}
          {groups.length === 0 && <tbody><tr><td colSpan={shown.length + 1} className="xw-empty">No controls match that filter.</td></tr></tbody>}
        </table>
      </div>

      <AnimatePresence>
        {pop && cell && (
          <motion.div className="xw-pop-back" onMouseDown={(e) => { if (e.target === e.currentTarget) setPop(null); }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.div role="dialog" aria-modal="true" aria-label={`${pop.r.name} under ${FW_BY_ID[pop.f].short}`} className="xw-pop card card-pad" initial={{ y: 10, scale: 0.98 }} animate={{ y: 0, scale: 1 }}>
              <div className="label">{FW_BY_ID[pop.f].name}</div>
              <h2 style={{ fontSize: 'var(--fs-h2)', marginTop: 4 }}>{pop.r.name}</h2>
              <p className="muted small">{pop.r.description}</p>
              {cell.kind === 'graph' ? (
                <>
                  <p style={{ marginTop: 10 }}><span className="xw-lvl" style={{ borderColor: DOT[cell.strength] }}>{cell.strength}</span> <span className="small">{STRENGTH_LABEL[cell.strength]}</span></p>
                  <ul className="stage-sg">
                    {refsByInstrument(cell).map((g) => (
                      <li key={g.shortName}><strong>{g.shortName}</strong>: {g.refs.length ? g.refs.map((x) => <code key={x} className="ref-chip">{x}</code>) : <span className="muted small">no clause reference in the graph</span>}</li>
                    ))}
                  </ul>
                  <p className="small muted">{cell.supports.length} mapped {cell.supports.length === 1 ? 'obligation' : 'obligations'}: {cell.supports.filter((s) => s.coverage === 'full').length} full, {cell.supports.filter((s) => s.coverage === 'partial').length} partial. <ReviewBadge status={pop.r.reviewStatus} /></p>
                </>
              ) : (
                <p style={{ marginTop: 10 }}><code className="ref-chip">{cell.ref}</code> <span className="xw-tag">{SITE_MARK}</span> <span className="small muted">Checked by hand on this site. Not yet in the Obligation Graph.</span></p>
              )}
              {pop.r.labs.length > 0 && (
                <>
                  <div className="label" style={{ marginTop: 14 }}>See it in the simulations</div>
                  <ul className="stage-sg">{pop.r.labs.map((id) => LAB_BY_ID[id] && <li key={id}><a href={url(`/model/${id}`)}>{LAB_BY_ID[id].app}</a> <span className="muted small">· {LAB_BY_ID[id].model}</span></li>)}</ul>
                </>
              )}
              <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>
                <a className="btn btn-sm" href={url(`/rules/${pop.f}`)}>Open the guide</a>
                <button className="btn btn-sm" autoFocus onClick={() => setPop(null)}>Close</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/** Arrow keys move between the cell buttons of the heat view; Tab still visits every cell, as in the table. */
function heatKeys(e: ReactKeyboardEvent<HTMLTableElement>) {
  const btn = (e.target as HTMLElement).closest('button.xw-cell');
  const td = btn?.closest('td');
  const tr = td?.closest('tr');
  if (!btn || !td || !tr) return;
  const trs = [...e.currentTarget.querySelectorAll<HTMLTableRowElement>('tbody tr')].filter((r) => r.querySelector('td'));
  const grid = trs.map((r) => [...r.cells].map((c) => !!c.querySelector('button.xw-cell')));
  const to = stepCell(e.key, grid, trs.indexOf(tr as HTMLTableRowElement), (td as HTMLTableCellElement).cellIndex, e.ctrlKey || e.metaKey, getComputedStyle(e.currentTarget).direction === 'rtl');
  if (!to) return;
  e.preventDefault();
  trs[to[0]].cells[to[1]].querySelector<HTMLButtonElement>('button.xw-cell')?.focus();
}

/** The line above the heat view: which cell the pointer or keyboard is on, in words. */
function HotReadout({ row, fw }: { row: XRow; fw: FwId }) {
  const x = row.cells[fw];
  const word = !x ? 'No mapping' : x.kind === 'graph' ? STRENGTH_LABEL[x.strength] : 'Checked by hand on this site';
  return <><b>{row.name}</b> under <b>{FW_BY_ID[fw].short}</b>: {word}.{x && <> <span className="xw-read-ref">{cellSummary(x)}</span></>}</>;
}

const Td = memo(function Td({ row, fw, short, onOpen, onHot }: { row: XRow; fw: FwId; short: string; onOpen: (r: XRow, f: FwId) => void; onHot?: (r: XRow, f: FwId) => void }) {
  const x = row.cells[fw];
  if (!x) return <td><span className="xw-none" role="img" aria-label={`${row.name} under ${short}: no mapping`}>—</span></td>;
  // The accessible name starts with the visible text (WCAG 2.5.3); context goes in sr-only text.
  return (
    <td>
      <button className="xw-cell" data-s={x.kind === 'graph' ? x.strength : undefined} onClick={() => onOpen(row, fw)}
        onFocus={onHot && (() => onHot(row, fw))} onPointerEnter={onHot && ((e) => { if (e.pointerType === 'mouse') onHot(row, fw); })}>
        {x.kind === 'graph' && <span className="xw-hm" data-s={x.strength} aria-hidden="true" />}
        {x.kind === 'graph'
          ? <span className="xw-lvl" style={{ borderColor: DOT[x.strength] }} aria-hidden>{x.strength}</span>
          : <span className="xw-tag" aria-hidden>{SITE_MARK}</span>}
        <span className="xw-ref">{cellSummary(x)}</span>
        <span className="sr-only">{`, ${row.name} under ${short}${x.kind === 'graph' ? `, ${STRENGTH_LABEL[x.strength]}` : ', from this site'}. Show details`}</span>
      </button>
    </td>
  );
});
