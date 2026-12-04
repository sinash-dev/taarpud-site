import { lazy, memo, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { Disclosure, DISCLOSURE_GROUP, OpenAll } from '../components/ui/Disclosure';
import { Entry, EntryList } from '../components/ui/Entry';
import { PageHeader } from '../components/ui/PageHeader';
import { holdsKeyFact } from '../components/ui/logic';
import { CASES, OUTCOME_LABEL, type Case, type OutcomeType } from '../data/cases';
import { RISK_BY_KEY, TIERS, TIER_BY_ID } from '../data/risks';
import type { RiskKey, TierId } from '../data/types';
import { url } from '../lib/util';
import { FilterFigures } from './cases/FilterFigures';
import { applyFilters, caseAnchor } from './cases/logic';
import './cases/cases.css';
import { Icon } from '../components/companies/icons';

const uniq = <T,>(xs: T[]) => Array.from(new Set(xs));
const YEARS = CASES.map((c) => c.y);
const MIN = Math.min(...YEARS), MAX = Math.max(...YEARS);
// The library is fixed data: work out the filter options and the header numbers once, not on every render.
const HARMS = uniq(CASES.flatMap((c) => c.harms));
const SECTORS = uniq(CASES.map((c) => c.sector)).sort();
const JURS = uniq(CASES.map((c) => c.jur)).sort();
const TYPES = uniq(CASES.map((c) => c.type));
const FAMILY_IDS = TIERS.map((t) => t.id);
const FINES = CASES.filter((c) => c.type === 'fine').length;
const harmName = (k: RiskKey) => RISK_BY_KEY[k].short;
const familyName = (k: TierId) => TIER_BY_ID[k].label;
const outcomeName = (t: OutcomeType) => OUTCOME_LABEL[t];
const same = (s: string) => s;

/** The timeline is a second view the list does not need at load: its code (and the stage kit it draws with) loads when it is first wanted. */
const loadTimeline = () => import('./cases/Timeline').then((m) => ({ default: m.Timeline }));
const Timeline = lazy(loadTimeline);

function Chips<T extends string>({ label, all, value, set, name }: { label: string; all: T[]; value: T | 'all'; set: (v: T | 'all') => void; name: (v: T) => string }) {
  return (
    <div className="chips" role="group" aria-label={label}>
      <span className="label chips-l">{label}</span>
      <button className={`chip-btn ${value === 'all' ? 'on' : ''}`} aria-pressed={value === 'all'} onClick={() => set('all')}>All</button>
      {all.map((v) => <button key={v} className={`chip-btn ${value === v ? 'on' : ''}`} aria-pressed={value === v} onClick={() => set(v)}>{name(v)}</button>)}
    </div>
  );
}

/** One case as a ruled row. Year, title, outcome word and place are always visible; a summary that holds a fine or a date starts open. */
const CaseRow = memo(function CaseRow({ c }: { c: Case }) {
  const id = caseAnchor(c.title);
  return (
    <Entry
      id={id}
      date
      reference={c.year}
      title={c.title}
      status={<><span className="cs-outcome">{OUTCOME_LABEL[c.type]}</span><span className="cs-jur">{c.jur}</span></>}
    >
      <div className="case-lib">
        <Disclosure as="span" watchId={id} summary="Summary, harms and links" open={holdsKeyFact(c.text, c.title)} className="cs-disc">
          <p>{c.text}</p>
          <div className="case-tags">
            <span className="tag cs-fam">{TIER_BY_ID[c.family].label}</span>
            {c.harms.map((h) => <span key={h} className="tag"><span className="swatch" style={{ background: RISK_BY_KEY[h].color }} />{RISK_BY_KEY[h].short}</span>)}
          </div>
          <div className="case-links">
            <a href={url(`/model/${c.lab.id}`)}>See it in: {c.lab.app}<Icon name="arrow" size={16} className="ico-end" /></a>
            {c.url && <a href={c.url} target="_blank" rel="noopener noreferrer">Source{c.source ? ` (${c.source})` : ''}<Icon name="external" size={16} className="ico-end" /></a>}
          </div>
        </Disclosure>
      </div>
    </Entry>
  );
});

export default function Cases() {
  const [harm, setHarm] = useState<RiskKey | 'all'>('all');
  const [family, setFamily] = useState<TierId | 'all'>('all');
  const [sector, setSector] = useState<string | 'all'>('all');
  const [jur, setJur] = useState<string | 'all'>('all');
  const [type, setType] = useState<OutcomeType | 'all'>('all');
  const [from, setFrom] = useState(MIN);
  const [to, setTo] = useState(MAX);
  const [view, setView] = useState<'grid' | 'timeline'>('grid');
  const [jump, setJump] = useState<string | null>(null);

  const filters = useMemo(() => ({ harm, family, sector, jur, type, from, to }), [harm, family, sector, jur, type, from, to]);
  const shown = useMemo(() => applyFilters(CASES, filters), [filters]);
  const setRange = useCallback((a: number, b: number) => { setFrom(a); setTo(b); }, []);
  const reset = () => { setHarm('all'); setFamily('all'); setSector('all'); setJur('all'); setType('all'); setFrom(MIN); setTo(MAX); };
  /** From the timeline: show the list and bring that case's row into view (the row opens itself on its fragment). */
  const openRow = useCallback((c: Case) => { setView('grid'); setJump(caseAnchor(c.title)); }, []);
  useEffect(() => {
    if (view !== 'grid' || !jump) return;
    setJump(null);
    if (location.hash === `#${jump}`) window.dispatchEvent(new Event('hashchange'));
    else location.hash = jump;
  }, [view, jump]);
  const pct = (y: number) => ((y - MIN) / Math.max(1, MAX - MIN)) * 100;

  return (
    <div className="wrap cs-page" style={{ padding: '30px 0 44px' }} {...{ [DISCLOSURE_GROUP]: '' }}>
      <PageHeader
        trail={[{ label: 'Tools' }, { label: 'Case library' }]}
        title="Case library"
        lead={<p>{CASES.length} real incidents, rulings and reports behind the examples on this site. Filter them, then open the example that shows the same failure.</p>}
        facts={[
          { label: 'Cases', value: CASES.length },
          { label: 'Years', value: `${MIN}–${MAX}` },
          { label: 'Places', value: JURS.length },
          { label: 'Fines and settlements', value: FINES },
        ]}
        factsLabel="Case library in numbers"
      />

      <div className="card card-pad filters">
        <FilterFigures filters={filters} harms={HARMS} jurs={JURS} min={MIN} max={MAX} setHarm={setHarm} setJur={setJur} setRange={setRange} />
        <Chips label="Harm" all={HARMS} value={harm} set={setHarm} name={harmName} />
        <Chips label="Model family" all={FAMILY_IDS} value={family} set={setFamily} name={familyName} />
        <Chips label="Sector" all={SECTORS} value={sector} set={setSector} name={same} />
        <Chips label="Where" all={JURS} value={jur} set={setJur} name={same} />
        <Chips label="Outcome" all={TYPES} value={type} set={setType} name={outcomeName} />
        <fieldset className="years">
          <legend className="label">Years {from}–{to}</legend>
          <div className="dual">
            <div className="dual-fill" style={{ left: `${pct(from)}%`, right: `${100 - pct(to)}%` }} />
            <input type="range" min={MIN} max={MAX} value={from} aria-label="From year" onChange={(e) => setFrom(Math.min(+e.target.value, to))} />
            <input type="range" min={MIN} max={MAX} value={to} aria-label="To year" onChange={(e) => setTo(Math.max(+e.target.value, from))} />
          </div>
        </fieldset>
        <div className="filters-foot">
          <span className="small muted" aria-live="polite">{shown.length} of {CASES.length} cases</span>
          <button className="btn btn-sm" onClick={reset}>Clear filters</button>
          <div className="tabs" role="group" aria-label="View" style={{ marginInlineStart: 'auto' }}>
            <button type="button" aria-pressed={view === 'grid'} className={view === 'grid' ? 'on' : ''} onClick={() => setView('grid')}>List</button>
            <button type="button" aria-pressed={view === 'timeline'} className={view === 'timeline' ? 'on' : ''} onClick={() => setView('timeline')} onPointerEnter={loadTimeline} onFocus={loadTimeline}>Timeline</button>
          </div>
        </div>
      </div>

      <h2 className="sr-only">Cases ({shown.length})</h2>
      {view === 'timeline' && <Suspense fallback={<div aria-hidden="true" style={{ minBlockSize: 360 }} />}><Timeline shown={shown} all={CASES} min={MIN} max={MAX} onOpen={openRow} /></Suspense>}
      {/* the list stays in the page while the timeline shows: it is the text equivalent, and it is what prints */}
      <div className={view === 'grid' ? undefined : 'cs-off'}>
        <div className="cs-bar"><OpenAll openLabel="Open all summaries" closeLabel="Close all summaries" className="btn btn-sm" /></div>
        <EntryList className="cs-list" label="Cases">
          {shown.map((c) => <CaseRow key={c.title} c={c} />)}
        </EntryList>
      </div>
      {shown.length === 0 && <p className="muted" style={{ marginTop: 20 }}>No cases match these filters. <button className="based-btn" onClick={reset}>Clear filters</button></p>}

      <section className="section">
        <h2>More incident collections</h2>
        <div className="grid2" style={{ marginTop: 16 }}>
          <a className="card card-pad lift" href="https://incidentdatabase.ai/" target="_blank" rel="noopener noreferrer" style={{ color: 'inherit' }}><h3>AI Incident Database<Icon name="external" size={16} className="ico-end" /></h3><p className="muted small" style={{ marginTop: 4 }}>A public, searchable collection of reported AI incidents.</p></a>
          <a className="card card-pad lift" href="https://oecd.ai/en/incidents" target="_blank" rel="noopener noreferrer" style={{ color: 'inherit' }}><h3>OECD AI Incidents Monitor<Icon name="external" size={16} className="ico-end" /></h3><p className="muted small" style={{ marginTop: 4 }}>Incidents and hazards detected in news reports worldwide.</p></a>
        </div>
      </section>
    </div>
  );
}
