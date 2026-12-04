import { useCallback, useMemo, useState } from 'react';
import { Disclosure } from '../components/ui/Disclosure';
import { DateLadder, marksFromGraph } from '../components/ui/Ladder';
import { countLabs, filterGroups, howNodes } from './home/homeLogic';
import './home/home.css';
import { UPDATES } from '../data/updates';
import { fmtDate } from '../data/site';
import { Ring } from '../components/model/Panels';
import { fwOfInstrument, nextDeadlinesLite } from '../lib/graphLite';
import { todayUtc } from '../lib/graphCore';
import { SceneShell } from '../three/SceneShell';
import type { UniverseNode } from '../three/Universe';
import { useProgress } from '../lib/util';
import { FRAMEWORKS, FW_BY_ID, fwName, type FwId } from '../data/frameworks';
import { LABS, fwEntry } from '../data/labs';
import { TIERS, TIER_BY_ID } from '../data/risks';
import { solid } from '../data/palette';
import type { LabDef } from '../data/types';
import { useLens } from '../lib/lens';
import { go, url } from '../lib/util';
import { HowSteps } from './home/HowSteps';
import { FlatOrbit } from './home/FlatOrbit';

export { SHORT_NAME } from '../data/shortNames';
import { SHORT_NAME } from '../data/shortNames';
import { HOME_H1, HOME_LEAD } from '../data/routes';
import { Icon } from '../components/companies/icons';

export function colourFor(lab: LabDef, lens: FwId | 'all') {
  if (lens === 'all') return { c: TIER_BY_ID[lab.tier].color, status: TIER_BY_ID[lab.tier].label };
  const e = fwEntry(lens, lab.id);
  const cat = FW_BY_ID[lens].cats.find((x) => x.id === e.cat)!;
  return { c: cat.color, status: e.status };
}

const PURPOSES = [
  { t: 'Learn one framework properly', d: 'Read a guide to one law or standard: who it applies to, what it asks for and when. Then follow its learning path through the examples.', href: url('/rules'), cta: 'Choose a framework', icon: 0 },
  { t: 'Compare frameworks on a topic', d: 'How do the frameworks treat transparency, human oversight or bias? See them side by side in a strength grid and a gap finder.', href: url('/compare'), cta: 'Open the comparison', icon: 1 },
  { t: 'Run a training session', d: 'Presenter slides for a 60-minute hands-on workshop, with notes for you, and team plans that keep a record of who completed what.', href: url('/workshop'), cta: 'Open the slides', icon: 3 },
  { t: 'Get help from Tarpud', d: 'Three ways we help companies with AI rules: an applicability assessment, the AI Trust Kit for customer due diligence, and rules data through an API.', href: url('/for-companies'), cta: 'Find the offer that fits', icon: 4 },
];

/** the three steps of the main journey */
const HOW = [
  { t: 'List', d: 'Add each AI tool your organisation builds or uses to your register. It stays in your browser.', to: '/register' },
  { t: 'Classify', d: 'Answer a few questions about a tool and see where it falls under the EU AI Act and the other rules where you operate.', to: '/classify' },
  { t: 'Report', d: 'Export a report for your manager, then use the templates for the documents each risk level asks for.', to: '/toolkit' },
];


const DOOR_ICONS = ['clipboard', 'chart', 'alert', 'window', 'building'] as const;

function Row({ lab, lens, explored }: { lab: LabDef; lens: FwId | 'all'; explored?: boolean }) {
  const e = lens === 'all' ? null : fwEntry(lens, lab.id);
  const cat = e ? FW_BY_ID[lens as FwId].cats.find((c) => c.id === e.cat) : null;
  return (
    <a href={url(`/model/${lab.id}`)} className={`row-link home-row${cat ? ' home-row--tag' : ''}`}>
      <span><span className="home-row-model">{lab.model}</span><span className="muted"> · {lab.app}</span>{explored && <span className="done-badge" title="Explored" aria-label="Explored"><Icon name="check" size={12} /></span>}</span>
      {cat ? <span className="tag"><span className="swatch" style={{ background: cat.color }} />{cat.label}</span> : <span className="dim small home-row-go"><Icon name="arrow" size={16} /></span>}
    </a>
  );
}

export function Home() {
  const lens = useLens();
  const fw = lens === 'all' ? null : FW_BY_ID[lens];
  const groups = fw
    ? fw.cats.map((c) => ({ key: c.id, title: c.label, color: c.color, desc: c.desc, labs: LABS.filter((l) => fwEntry(fw.id, l.id).cat === c.id) })).filter((g) => g.labs.length)
    : TIERS.map((t) => ({ key: t.id, title: t.label, color: t.color, desc: t.tagline, labs: LABS.filter((l) => l.tier === t.id) }));
  const [family, setFamily] = useState('all');
  const shown = filterGroups(groups, family);
  const progress = useProgress();
  const nodes: UniverseNode[] = useMemo(() => LABS.map((l) => {
    const c = colourFor(l, lens);
    return { id: l.id, ring: TIER_BY_ID[l.tier].ring - 1, glyph: l.glyph, title: l.model, app: l.app, short: SHORT_NAME[l.id], color: solid(c.c), status: c.status, tierColor: solid(TIER_BY_ID[l.tier].color), explored: !!progress.labs?.[l.id] };
  }), [lens, progress]);
  const pick = useCallback((id: string) => go(`/model/${id}`), []);
  const sceneProps = useMemo(() => ({ nodes, rings: TIERS.map((t) => (lens === 'all' ? solid(t.color) : '#8a919c')), onPick: pick }), [nodes, lens, pick]);
  const exploredN = LABS.filter((l) => progress.labs?.[l.id]).length;
  const cases = LABS.reduce((n, l) => n + l.incidents.length, 0);
  const today = todayUtc();
  const upcoming = useMemo(() => nextDeadlinesLite(4, today), [today]);
  return (
    <div className="home">
      <section className="home-hero">
        <div className={`wrap home-hero-grid${upcoming.length ? '' : ' home-hero-solo'}`}>
          <div className="hero-text stack">
            <div className="eyebrow">{fw ? `Viewing through: ${fw.short}` : 'AI Risk Explorer'}</div>
            <h1 className="hero-h1">{fw ? `${LABS.length} AI systems, seen through ${fwName(fw.id)}` : HOME_H1}</h1>
            {fw ? (
              <p className="lead">{fw.intro.split('. ').slice(0, 2).join('. ')}. Each example is coloured by how {fwName(fw.id)} treats it. <a href={url(`/rules/${fw.id}`)}>Open the full guide</a>, including a learning path through these examples.</p>
            ) : (
              <p className="lead">{HOME_LEAD}</p>
            )}
            <div className="hero-ctas">
              <a className="btn btn-primary" href={url('/register')}>Check your first AI system</a>
              <a className="btn" href={url('/model/credit')} data-tour="model-card">See how an AI system fails (5 minutes)</a>
            </div>
            <p className="small muted hero-counts">{LABS.length} worked examples. {FRAMEWORKS.length} frameworks. {cases} real cases.</p>
            <div className="explored-row home-explored">
              <Ring n={exploredN} total={LABS.length} size={42} />
              <span className="small muted">{exploredN ? `${exploredN} of ${LABS.length} explored. Switch on a problem and a safeguard in any example to count it.` : 'Your progress shows here: switch on a problem and a safeguard in any example.'}</span>
            </div>
            {!fw && <p className="hero-start"><a href={url('/start')}>Teaching, building or studying AI? Start here</a></p>}
          </div>

          <figure className="hero-map stage home-stage" data-tour="orbit" data-stage-frame="">
            <a className="sr-only skip-map" href="#all-examples">Skip the 3D map</a>
            <div className="home-stage-view">
              <SceneShell
                className="universe"
                height="100%"
                defer
                load={() => import('../three/Universe')}
                props={sceneProps}
                fallback={<FlatOrbit nodes={nodes} rings={sceneProps.rings} />}
              />
            </div>
            <div className="home-key" aria-hidden="true">
              {fw ? (
                <ul className="home-key-list">
                  {fw.cats.map((c) => { const n = LABS.filter((l) => fwEntry(fw.id, l.id).cat === c.id).length; return n ? <li key={c.id}><span className="home-key-sw swatch" style={{ background: c.color }} />{c.label} ({n})</li> : null; })}
                </ul>
              ) : (
                // the four families (same as FamilyKey in components/stage), kept here so the first screen needs no extra chunk
                <ul className="home-key-list" aria-label="AI families">
                  {TIERS.map((t) => <li key={t.id}><span className="home-key-sw swatch" style={{ background: t.color }} />{t.label}</li>)}
                </ul>
              )}
            </div>
            <figcaption className="hero-caption">Each dot is a working example. Pick one to break it and repair it.</figcaption>
          </figure>

          {upcoming.length > 0 && (
            <section className="home-next" role="region" aria-label="Upcoming deadlines">
              <span className="home-next-l">Coming up</span>
              <h2 className="home-next-h">What starts next</h2>
              <p className="home-next-src">From the Obligation Graph.</p>
              <DateLadder
                today={today}
                label="Next dates"
                marks={marksFromGraph(upcoming, (iid) => { const fwId = fwOfInstrument(iid); return fwId ? url(`/rules/${fwId}`) : undefined; })}
              />
              <p className="home-next-more"><a href={url('/changes')}>All rule changes</a></p>
            </section>
          )}
        </div>
      </section>

      {!fw && (
        <section className="wrap section how" aria-labelledby="how-h">
          <h2 id="how-h">Your first three steps</h2>
          <HowSteps nodes={howNodes(HOW)} label="Your first three steps" />
        </section>
      )}

      {!fw && (
        <section className="wrap section">
          <h2>Or start from what you need</h2>
          <div className="home-doors">
            {PURPOSES.map((p) => (
              <a key={p.t} href={p.href} className="card card-pad lift home-door">
                <span className="home-door-tile" aria-hidden="true"><Icon name={DOOR_ICONS[p.icon]} size={28} className="home-door-ico" /></span>
                <h3>{p.t}</h3>
                <p className="muted small">{p.d}</p>
                <span className="accent home-door-cta">{p.cta}<Icon name="arrow" size={16} className="ico-end" /></span>
              </a>
            ))}
          </div>
        </section>
      )}

      <section className="wrap section home-examples" aria-labelledby="ex-h">
        <h2 id="ex-h">Worked examples: pick one, break it, repair it</h2>
        <div className="home-list" id="all-examples" tabIndex={-1}>
          <Disclosure
            open
            id="all-examples-list"
            watchId="all-examples"
            summary={fw ? `All ${LABS.length} examples, grouped by category under ${fwName(fw.id)}` : `Browse all ${LABS.length} examples as a list`}
            count={`${countLabs(shown)} shown`}
          >
            <p className="muted home-list-intro">Every example opens a simulation and shows how the rules apply to it.</p>
            <div className="home-filter" role="group" aria-label={fw ? 'Filter by category' : 'Filter by family'}>
              <button type="button" className={`chip-btn${family === 'all' ? ' on' : ''}`} aria-pressed={family === 'all'} onClick={() => setFamily('all')}>All</button>
              {groups.map((g) => (
                <button key={g.key} type="button" className={`chip-btn${family === g.key ? ' on' : ''}`} aria-pressed={family === g.key} onClick={() => setFamily(g.key)}>{g.title}</button>
              ))}
            </div>
            <div className="home-groups">
              {shown.map((g) => (
                <div key={g.key} className="card home-group">
                  <div className="home-group-h">
                    <span className="swatch home-group-sw" style={{ background: g.color }} />
                    <div>
                      <h4>{g.title}</h4>
                      <p className="muted small">{g.desc}</p>
                    </div>
                  </div>
                  {g.labs.map((l) => <Row key={l.id} lab={l} lens={lens} explored={!!progress.labs?.[l.id]} />)}
                </div>
              ))}
            </div>
          </Disclosure>
        </div>
      </section>

      <section className="wrap news-strip" aria-label="What’s new">
        <div className="news-strip-h"><span className="eyebrow">What’s new</span><a className="small" href={url('/updates')}>All site updates<Icon name="arrow" size={16} className="ico-end" /></a></div>
        <div className="grid2">
          {UPDATES.slice(0, 2).map((u) => (
            <a key={u.title} className="card card-pad lift home-news" href={url(u.links?.[0]?.to ?? '/updates')}>
              <span className="mono small accent">{fmtDate(u.date)}</span>
              <b>{u.title}</b>
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
