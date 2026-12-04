import { AnimatePresence, motion } from 'framer-motion';
import { useCallback, useMemo, useState } from 'react';
import { WorldTimeline } from '../components/WorldTimeline';
import { solid } from '../data/palette';
import { Entry, EntryList } from '../components/ui/Entry';
import { PageHeader } from '../components/ui/PageHeader';
import { DateLadder, marksFromGraph } from '../components/ui/Ladder';
import { fwOfInstrument, nextDeadlinesLite } from '../lib/graphLite';
import { todayUtc } from '../lib/graphCore';
import { COMPARE, TOPICS } from '../data/compare';
import { KIND_COLOR, fwColor, fwKind, type FwKind } from '../data/fwKind';
import { SceneShell } from '../three/SceneShell';
import { useWebGL } from '../three/useWebGL';
import type { GlobeMarker, GlobeOther } from '../three/Globe';
import { parseDate } from '../components/Timeline';
import { eventStatus } from '../lib/timelineDates';
import { FRAMEWORKS, FW_BY_ID, OTHER_FRAMEWORKS, type FwId } from '../data/frameworks';
import { setLens } from '../lib/lens';
import { go, url } from '../lib/util';
import './guide/guide.css';
import { Icon } from '../components/companies/icons';

export { FrameworkPage } from './guide/GuidePage';
export { frameworkToc } from './guide/frameworkToc';

const SORTS: Record<FwId, string> = {
  eu: 'By risk of the use: banned, high-risk, transparency, minimal',
  us: 'By sector and state; no single classification',
  nist: 'Does not classify; looks at trustworthiness qualities',
  iso: 'Does not classify; scales controls to impact',
  owasp: 'By type of system: ML, LLM application, agent',
  gdpr: 'By how personal data is used',
  cn: 'By type of public service: recommendation, synthesis, generative AI',
  kr: 'High-impact AI, generative AI, everything else',
  sg: 'By how much human involvement the harm calls for',
  uk: 'By sector regulator, against five principles',
};
const REGION: Record<FwId, string> = { eu: 'Europe', gdpr: 'Europe', uk: 'Europe', us: 'Americas', nist: 'Americas', cn: 'Asia-Pacific', kr: 'Asia-Pacific', sg: 'Asia-Pacific', iso: 'International', owasp: 'International' };
const REGIONS = ['Europe', 'Americas', 'Asia-Pacific', 'International'];

/** Where each framework sits on the globe. ISO and OWASP are international, so they orbit as satellites. */
const PLACE: Record<FwId, { lat?: number; lon?: number; satellite?: number }> = {
  eu: { lat: 50.85, lon: 3.35 }, gdpr: { lat: 50.85, lon: 5.35 }, uk: { lat: 51.51, lon: -0.13 },
  us: { lat: 38.91, lon: -78.04 }, nist: { lat: 38.91, lon: -76.04 },
  cn: { lat: 39.9, lon: 116.4 }, kr: { lat: 37.57, lon: 126.98 }, sg: { lat: 1.35, lon: 103.82 },
  iso: { satellite: 0 }, owasp: { satellite: 1 },
};
/** "Other frameworks" list entries that have a clear home city */
const OTHER_PLACES: { match: RegExp; label: string; lat: number; lon: number }[] = [
  { match: /Council of Europe/, label: 'Council of Europe (Strasbourg)', lat: 48.58, lon: 7.75 },
  { match: /^Japan/, label: 'Japan (Tokyo)', lat: 35.68, lon: 139.69 },
  { match: /^Brazil/, label: 'Brazil (Brasília)', lat: -15.79, lon: -47.88 },
  { match: /^Canada/, label: 'Canada (Ottawa)', lat: 45.42, lon: -75.7 },
  { match: /^Australia/, label: 'Australia (Canberra)', lat: -35.28, lon: 149.13 },
  { match: /^OECD/, label: 'OECD (Paris)', lat: 48.86, lon: 2.35 },
];
/** frameworks that set firm rules (strength 2 or more) on at least half of the same topics */
function firmArcs() {
  const ids = FRAMEWORKS.map((f) => f.id);
  const out: Record<string, string[]> = {};
  for (const a of ids) {
    out[a] = ids.filter((b) => b !== a && TOPICS.filter((t) => COMPARE[t.id][a][0] >= 2 && COMPARE[t.id][b][0] >= 2).length >= TOPICS.length / 2);
  }
  return out;
}

/** The globe is an optional figure below the lists: the region lists and the table carry everything it shows. */
function GlobeSection() {
  const [sel, setSel] = useState<FwId | null>(null);
  const markers: GlobeMarker[] = useMemo(() => FRAMEWORKS.map((f) => ({ id: f.id, label: f.short, type: f.type, binding: f.binding, color: solid(fwColor(f)), ...PLACE[f.id] })), []);
  const others: GlobeOther[] = useMemo(() => OTHER_FRAMEWORKS.flatMap((o, idx) => {
    const p = OTHER_PLACES.find((x) => x.match.test(o.name));
    return p ? [{ idx, label: p.label, lat: p.lat, lon: p.lon }] : [];
  }), []);
  const arcs = useMemo(firmArcs, []);
  const onSelect = useCallback((id: string) => setSel(id as FwId), []);
  const onOther = useCallback((idx: number) => {
    const el = document.getElementById(`other-${idx}`);
    el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    el?.classList.add('flash');
    setTimeout(() => el?.classList.remove('flash'), 1600);
  }, []);
  const props = useMemo(() => ({ markers, others, arcs, selected: sel, onSelect, onOther }), [markers, others, arcs, sel, onSelect, onOther]);
  const f = sel ? FW_BY_ID[sel] : null;
  const next = f?.timeline.map((e) => ({ ...e, y: parseDate(e.date) })).filter((e) => eventStatus(e.date, new Date()) !== 'past').sort((a, b) => a.y - b.y)[0];
  const kinds = Object.keys(KIND_COLOR) as FwKind[];
  const allowed = useWebGL();
  if (!allowed) return null; // the region lists above are the 2D version
  return (
    <section className="section globe-section" aria-label="Rules around the world">
      <div className="globe-grid">
        <div className="globe-stage">
          <SceneShell className="globe-wrap stage" height="clamp(420px, 46vw, 560px)" load={() => import('../three/Globe')} props={props} fallback={null} />
          <div className="globe-legend" aria-hidden>
            {kinds.map((k) => <span key={k}><span className="swatch" style={{ background: KIND_COLOR[k] }} />{k}</span>)}
            <span><span className="swatch fw-swatch-other" />Other frameworks</span>
          </div>
        </div>
        <AnimatePresence mode="wait">
          {f ? (
            <motion.aside key={f.id} className="globe-panel card card-pad stack" initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 24 }} transition={{ duration: 0.3 }} aria-live="polite">
              <div className="label" style={{ color: fwColor(f) }}>{fwKind(f)}</div>
              <h2 className="fw-panel-h">{f.name}</h2>
              <p className="muted">{f.intro.split('. ').slice(0, 2).join('. ')}.</p>
              {next && <p className="small"><span className="mono fw-next">Next: {next.date}</span> · {next.text}</p>}
              <div className="fw-actions">
                <a className="btn" href={url(`/rules/${f.id}`)}>Open guide</a>
                <button className="btn" onClick={() => { setLens(f.id); go('/'); }}>View site through it</button>
              </div>
              {(arcs[f.id] ?? []).length > 0 && <p className="dim small">Arcs show frameworks that set firm rules on the same topics: {arcs[f.id].map((id) => FW_BY_ID[id as FwId].short).join(', ')}.</p>}
              <button className="tour-skip fw-clear" onClick={() => setSel(null)}>Clear selection</button>
            </motion.aside>
          ) : (
            <motion.aside key="intro" className="globe-panel stack" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <div className="eyebrow">Rules around the world</div>
              <h2 className="fw-panel-h">Where each framework comes from</h2>
              <p className="muted">Drag the globe to turn it. Pick a marker to read about that framework; the colour shows how binding it is. ISO/IEC 42001 and the OWASP lists are international, so they circle the globe.</p>
              <p className="muted small">Every framework is also listed by region above.</p>
            </motion.aside>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}

type SortKey = 'framework' | 'type' | 'where' | 'binding' | 'sorts';
const COLS: { k: SortKey; label: string }[] = [
  { k: 'framework', label: 'Framework' }, { k: 'type', label: 'Type' }, { k: 'where', label: 'Where' }, { k: 'binding', label: 'Binding?' }, { k: 'sorts', label: 'How it sorts AI systems' },
];

/** The frameworks side by side. Every column sorts; the table scrolls inside a labelled, focusable region. */
function GlanceTable() {
  const [sort, setSort] = useState<{ k: SortKey; dir: 1 | -1 } | null>(null);
  const rows = useMemo(() => {
    if (!sort) return FRAMEWORKS;
    const val = (f: (typeof FRAMEWORKS)[number]) => ({ framework: f.short, type: f.type, where: f.where, binding: f.binding, sorts: SORTS[f.id] })[sort.k];
    return [...FRAMEWORKS].sort((a, b) => val(a).localeCompare(val(b)) * sort.dir);
  }, [sort]);
  return (
    <div className="g-glance" tabIndex={0} role="region" aria-label="Frameworks at a glance, scrolls sideways">
      <table>
        <caption className="sr-only">The frameworks side by side: type, where it applies, whether it is binding, and how it sorts AI systems</caption>
        <thead>
          <tr>
            {COLS.map((c) => (
              <th key={c.k} scope="col" aria-sort={sort?.k === c.k ? (sort.dir === 1 ? 'ascending' : 'descending') : 'none'}>
                <button type="button" className="th-btn" onClick={() => setSort((s) => ({ k: c.k, dir: s?.k === c.k ? (s.dir === 1 ? -1 : 1) : 1 }))}>
                  {c.label}<Icon name={sort?.k === c.k ? (sort.dir === 1 ? 'sortUp' : 'sortDown') : 'sort'} size={16} className="ico-end" />
                </button>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((f) => (
            <tr key={f.id}>
              <th scope="row"><a href={url(`/rules/${f.id}`)}>{f.short}</a></th>
              <td>{f.type}</td>
              <td>{f.where}</td>
              <td>{f.binding}</td>
              <td className="muted">{SORTS[f.id]}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** The next dates across all frameworks, as the shared ladder (V-01). */
function NextDates() {
  const today = todayUtc();
  const next = useMemo(() => nextDeadlinesLite(4, today), [today]);
  if (next.length === 0) return null;
  return (
    <section className="g-index-sec g-next" aria-labelledby="next-dates-h">
      <h2 id="next-dates-h">What starts next</h2>
      <p className="muted small">Dates from the Obligation Graph.</p>
      <DateLadder today={today} label="Next dates" marks={marksFromGraph(next, (iid) => { const id = fwOfInstrument(iid); return id ? url(`/rules/${id}`) : undefined; })} />
    </section>
  );
}

export function Frameworks() {
  return (
    <div className="wrap g-index">
      <PageHeader
        trail={[{ label: 'Frameworks' }]}
        title={`${FRAMEWORKS.length} ways of governing AI`}
        lead={<p>Some are laws with fines, some are standards you can be certified against, some are practical guides. Most organisations need several at once. Pick one to read its guide, or view the whole site through it.</p>}
        actions={<a className="btn" href={url('/compare')}>Compare frameworks side by side</a>}
      />

      <div className="g-regions">
        {REGIONS.map((reg) => (
          <section key={reg} className="g-region" aria-labelledby={`region-${reg}`}>
            <h2 id={`region-${reg}`}>{reg}</h2>
            <EntryList label={reg} className="g-fw">
              {FRAMEWORKS.filter((f) => REGION[f.id] === reg).map((f) => (
                <Entry key={f.id} reference={f.type} title={<a href={url(`/rules/${f.id}`)}>{f.short}</a>}>
                  <p className="muted">{f.intro.split('. ')[0]}.</p>
                  <div className="g-fw-act">
                    <a className="btn btn-sm" href={url(`/rules/${f.id}`)}>Open guide<span className="sr-only"> to {f.short}</span></a>
                    <button type="button" className="g-linkbtn" onClick={() => { setLens(f.id); go('/'); }}>View site through it<span className="sr-only">: {f.short}</span></button>
                  </div>
                </Entry>
              ))}
            </EntryList>
          </section>
        ))}
      </div>

      <NextDates />

      <section className="g-index-sec">
        <h2>At a glance</h2>
        <GlanceTable />
        <p className="small">Want to see them side by side on a single topic, such as transparency? <a href={url('/compare')}>Open the comparison<Icon name="arrow" size={16} className="ico-end" /></a></p>
      </section>

      <GlobeSection />

      <section className="g-index-sec">
        <div className="g-pair">
          <div>
            <h2>How they fit together</h2>
            <p>Take a European bank that also sells in the US and Asia. GDPR and the EU AI Act set what it must do in Europe; US fair-lending law and state AI laws apply to its American customers; China’s and Korea’s rules apply where it offers services there. To do all of that consistently it runs an ISO/IEC 42001 management system, uses the NIST AI RMF to analyse each system, and has its security team test against OWASP. Singapore’s framework offers practical tools, such as its human-involvement matrix, that work anywhere.</p>
          </div>
          <div>
            <h2>Learning one framework</h2>
            <p>Every guide has a learning path: a short list of examples on this site that together show how that framework works, with a note on what to look for in each one. Choose the framework under <b>View through</b> first, so every page shows only its rules.</p>
          </div>
        </div>
      </section>

      <section className="g-index-sec" id="timeline">
        <h2>Timeline of AI rules worldwide</h2>
        <p className="muted">Every date from the {FRAMEWORKS.length} frameworks, in order. Dates that have passed carry no mark; the ones still to come say “upcoming”.</p>
        <WorldTimeline />
      </section>

      <section className="g-index-sec g-other">
        <h2>Other frameworks worth knowing</h2>
        <EntryList label="Other frameworks">
          {OTHER_FRAMEWORKS.map((o, i) => (
            <Entry key={o.name} id={`other-${i}`} reference={<>{o.where} · {o.type}</>} title={o.name}><p className="muted">{o.text}</p></Entry>
          ))}
        </EntryList>
        <p className="dim small">Laws and dates are summarised for training and change often. Check official sources before relying on them.</p>
      </section>
    </div>
  );
}
