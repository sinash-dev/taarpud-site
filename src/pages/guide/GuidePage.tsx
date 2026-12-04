/** A framework guide: seven questions in the order a reader asks them, a rule-ruled column and a margin column. Every guide uses the same slots; a slot without content is dropped. */
import type { ReactNode } from 'react';
import { CtaCard } from '../../components/Cta';
import { CTA_EVENTS } from '../../lib/ctaEvents';
import { RiskLadder } from '../../components/RiskPyramid';
import { BindMeter, ExamplesTable, firstExamples } from '../../components/GuideParts';
import { HeadedRail } from '../../components/companies/OfferPage';
import { Roadmap, VTimeline } from '../../components/Timeline';
import { ReviewBadge } from '../../components/ReviewBadge';
import { Disclosure } from '../../components/ui/Disclosure';
import { Entry, EntryList } from '../../components/ui/Entry';
import { MarginNote, WithMargin } from '../../components/ui/MarginNote';
import { PageHeader } from '../../components/ui/PageHeader';
import type { Fact } from '../../components/ui/FactStrip';
import { countOf, holdsKeyFact } from '../../components/ui/logic';
import { FW_GUIDE } from '../../data/fwGuide';
import { allRoutes } from '../../data/routes';
import { FW_BY_ID, fwName, type FwId, type Framework } from '../../data/frameworks';
import { LABS, LAB_BY_ID, fwEntry } from '../../data/labs';
import { SHORT_NAME } from '../../data/shortNames';
import { SITE, fmtDate } from '../../data/site';
import { FW_INSTRUMENTS, instrumentLite } from '../../lib/graphLite';
import { dutiesText } from '../../lib/graphText';
import { todayUtc } from '../../lib/graphCore';
import { setLens, useLens } from '../../lib/lens';
import { go, splitOpening, url } from '../../lib/util';
import { DateLadder, marksFromGraph, type LadderMark } from '../../components/ui/Ladder';
import { bracketOf } from '../../components/ui/ladderLogic';
import { PhaseSteps } from './PhaseSteps';
import { BarKey, FunctionsRing, PenaltyLadder, RoadmapPath, RolesChain } from './GuideFigures';
import { ROLES_TITLE, extraSlot, guideSlots, guideToc, nextDates, splitRef, type DateRow, type SlotId } from './guideModel';
import './guide.css';
import { Icon } from '../../components/companies/icons';

type Extra = NonNullable<Framework['extras']>[number];

/** One numbered section. The anchor id is the slot's own (an older anchor of the page where there was one). */
function Slot({ id, n, title, children }: { id: SlotId; n: number; title: string; children?: ReactNode }) {
  return (
    <section className="g-sec" id={id} aria-labelledby={`${id}-h`}>
      <h2 id={`${id}-h`} className="g-h"><span className="g-num" aria-hidden>{n}</span> {title}</h2>
      {children}
    </section>
  );
}

function RefList({ items, label, ordered, className }: { items: { t: string; d: string }[]; label?: string; ordered?: boolean; className?: string }) {
  return (
    <EntryList label={label} ordered={ordered} className={className}>
      {items.map((x) => {
        const { title, ref } = splitRef(x.t);
        return <Entry key={x.t} reference={ref} title={title} as="h4"><p>{x.d}</p></Entry>;
      })}
    </EntryList>
  );
}

/** An extra section of the guide: a ruled list under its title, or a panel (open when it holds a date, a fine or a duty). */
function ExtraBlock({ x, id, panel }: { x: Extra; id: string; panel: boolean }) {
  if (panel) {
    return (
      <Disclosure id={id} summary={x.title} count={countOf(x.items.length, 'item', 'items')} open={holdsKeyFact(x.intro, ...x.items.flatMap((i) => [i.t, i.d]))}>
        {x.intro && <p>{x.intro}</p>}
        <RefList items={x.items} className="g-plain" />
      </Disclosure>
    );
  }
  return (
    <div className="g-block" id={id}>
      <h3>{x.title}</h3>
      {x.intro && <p className="g-intro">{x.intro}</p>}
      {x.title === ROLES_TITLE && <RolesChain items={x.items} />}
      <RefList items={x.items} label={x.title} className="g-plain" />
    </div>
  );
}

/** The next dates as the shared ladder: graph dates are days, the guide's own "Dec 2026" dates are month brackets. */
function DateItems({ rows, source, today }: { rows: DateRow[]; source: 'graph' | 'guide'; today: string }) {
  if (rows.length === 0) return null;
  const marks: LadderMark[] = source === 'graph'
    ? marksFromGraph(rows.map((d) => ({ date: d.date, instrumentId: `${d.shortName}`, shortName: d.shortName ?? '', count: d.count ?? 0, reviewStatus: d.reviewStatus ?? '' })))
    : rows.map((d) => ({ key: d.date + d.text, ...bracketOf(d.date), dateText: d.date, title: <span>{d.text}</span> }));
  return <DateLadder marks={marks} today={today} listClassName="g-dates" />;
}

export function FrameworkPage({ id }: { id: string }) {
  const f = FW_BY_ID[id as FwId];
  const lens = useLens();
  if (!f) return <div className="wrap section"><h1>Not found</h1><p><a href={url('/rules')}>All frameworks</a></p></div>;
  const g = FW_GUIDE[f.id];
  const slots = guideSlots(f, g);
  const toc = guideToc(f, g);
  const n = (s: SlotId) => slots.findIndex((x) => x.id === s) + 1;
  const title = (s: SlotId) => slots.find((x) => x.id === s)?.label ?? '';
  const extras = (f.extras ?? []).map((x, i) => ({ x, i, slot: extraSlot(x.title) }));
  const total = LABS.length;
  const counts = f.cats.map((c) => LABS.filter((l) => fwEntry(f.id, l.id).cat === c.id).length);
  const today = todayUtc();
  const now = new Date();
  const dates = nextDates(f, today, now);
  const nextRow = dates.rows[0];
  const [whatItIs, introRest] = splitOpening(f.intro);
  const [whoShort] = splitOpening(f.who);
  const graphInstruments = FW_INSTRUMENTS[f.id].map((iid) => instrumentLite(iid)).filter((i): i is NonNullable<typeof i> => !!i);
  const hasQuiz = allRoutes().some((r) => r.path === `/quiz/${f.id}`);
  const timelineText = f.timeline.flatMap((e) => [e.date, e.text]);

  const nextFact: Fact | null = !nextRow ? null : {
    label: 'Next date',
    value: dates.source === 'graph'
      ? <><b>{fmtDate(nextRow.date)}:</b> {nextRow.shortName}, {dutiesText(nextRow.count ?? 0)} <ReviewBadge status={nextRow.reviewStatus ?? ''} /> <a href="#timeline">Full timeline</a></>
      : <><b>{nextRow.date}:</b> {nextRow.text} <a href="#timeline">Full timeline</a></>,
  };
  const facts: Fact[] = [
    { label: 'It asks', value: g.ask },
    { label: 'Who it covers', value: <>{whoShort} <a href="#overview">Full scope</a></> },
    ...(nextFact ? [nextFact] : []),
    { label: 'Checked', value: `Last reviewed ${fmtDate(f.reviewed ?? SITE.reviewed)}` },
  ];

  const notes = (
    <>
      <MarginNote title="In one minute"><p>{whatItIs}</p></MarginNote>
      {graphInstruments.length > 0 ? (
        <MarginNote title="Sources">
          <ul className="g-src">
            {graphInstruments.map((i) => (
              <li key={i.id}>
                <a href={i.officialUrl} target="_blank" rel="noopener noreferrer">{i.shortName}<span className="sr-only"> (opens in a new tab)</span></a>
                {' '}<span>Last verified {fmtDate(i.lastVerified)}</span> <ReviewBadge status={i.review.status} />
              </li>
            ))}
          </ul>
        </MarginNote>
      ) : (
        <MarginNote title="Review"><p>Not yet in the Obligation Graph. This guide was last reviewed on {fmtDate(f.reviewed ?? SITE.reviewed)}.</p></MarginNote>
      )}
    </>
  );

  return (
    <HeadedRail
      className="g-shell"
      bodyClassName="g-page"
      toc={toc}
      header={(
          <PageHeader
            trail={[{ to: '/rules', label: 'Frameworks' }, { label: f.short }]}
            title={f.name}
            lead={(
              <>
                {introRest && <p>{introRest}</p>}
                <div className="g-tags"><span className="tag">{f.type}</span><span className="tag">{f.where}</span><span className="tag">{f.binding}</span><BindMeter n={g.bind} binding={f.binding} /></div>
              </>
            )}
            facts={facts}
            factsLabel={`${f.short} at a glance`}
            actions={(
              <>
                <a className="btn btn-primary" href={url('/classify')}>Check whether it applies to your system</a>
                <a className="btn" href={url(`/compare/${f.id}`)}>Compare with the others</a>
                {lens === f.id
                  ? <span className="muted small g-lens">You are viewing the site through {fwName(f.id)}. <a href="#" onClick={(e) => { e.preventDefault(); setLens('all'); }}>Switch back to all frameworks</a></span>
                  : <button className="btn" onClick={() => { setLens(f.id); go('/'); }}>View the whole site through {fwName(f.id)}</button>}
              </>
            )}
          />
      )}
    >
          <WithMargin notes={notes} className="g-body">
            <div>
              {n('overview') > 0 && (
                <Slot id="overview" n={n('overview')} title={title('overview')}>
                  <div className="g-two">
                    <div><h3>Who it applies to</h3><p>{f.who}</p></div>
                    <div><h3>How it works</h3><p>{f.approach}</p></div>
                  </div>
                  {extras.filter((e) => e.slot === 'overview').map(({ x, i }) => <ExtraBlock key={x.title} x={x} id={`more-${i}`} panel={false} />)}
                  <Disclosure id="definitions" summary="Key definitions" count={<><span className="g-names">{g.definitions.map((d) => d.t).join(', ')}</span> <span>{countOf(g.definitions.length, 'term', 'terms')}</span></>} open={holdsKeyFact(...g.definitions.flatMap((d) => [d.t, d.d]))}>
                    <p className="muted small">Paraphrased. Check the official text for the exact wording.</p>
                    <dl className="g-defs">
                      {g.definitions.map((d) => (
                        <div key={d.t}><dt>{d.t}</dt><dd>{d.d}</dd></div>
                      ))}
                    </dl>
                  </Disclosure>
                </Slot>
              )}

              {n('categories') > 0 && (
                <Slot id="categories" n={n('categories')} title={title('categories')}>
                  <h3>{f.catsTitle}</h3>
                  {f.id === 'eu' ? (
                    <RiskLadder total={total} today={today} cats={f.cats.map((c) => ({ id: c.id, label: c.label, color: c.color, desc: c.desc, examples: LABS.filter((l) => fwEntry(f.id, l.id).cat === c.id).map((l) => ({ id: l.id, app: l.app })) }))} />
                  ) : (
                    <>
                      <p className="muted small g-intro">How the {total} examples on this site are distributed:</p>
                      <div className="g-bar" aria-hidden>
                        {f.cats.map((c, i) => counts[i] ? <span key={c.id} title={`${c.label}: ${counts[i]}`} style={{ width: `${(counts[i] / total) * 100}%`, background: c.color }} /> : null)}
                      </div>
                      <BarKey items={f.cats.flatMap((c, i) => counts[i] ? [{ id: c.id, label: c.label, color: c.color, count: countOf(counts[i], 'example', 'examples') }] : [])} />
                      <EntryList label={f.catsTitle}>
                        {f.cats.map((c) => {
                          const labs = LABS.filter((l) => fwEntry(f.id, l.id).cat === c.id);
                          return (
                            <Entry key={c.id} as="h4" reference={countOf(labs.length, 'example', 'examples')} title={<><span className="swatch" style={{ background: c.color }} aria-hidden /> {c.label}</>} id={`level-${c.id}`}>
                              <p>{c.desc}</p>
                              {labs.length > 0 && <p className="small g-links">{labs.map((l, k) => <span key={l.id}>{k ? ' · ' : ''}<a href={url(`/model/${l.id}`)}>{l.app}</a></span>)}</p>}
                            </Entry>
                          );
                        })}
                      </EntryList>
                    </>
                  )}
                </Slot>
              )}

              {n('requirements') > 0 && (
                <Slot id="requirements" n={n('requirements')} title={title('requirements')}>
                  {f.keyReqs.length > 0 && (
                    <>
                      <h3>{f.keyTitle}</h3>
                      <FunctionsRing items={f.keyReqs} />
                      <RefList items={f.keyReqs} label={f.keyTitle} />
                    </>
                  )}
                  {f.roadmap && (
                    <div className="g-block" id="roadmap">
                      <h3>Roadmap to compliance</h3>
                      <p className="muted small g-intro">The order most organisations work through.</p>
                      <RoadmapPath steps={f.roadmap} />
                      <Roadmap steps={f.roadmap} />
                    </div>
                  )}
                </Slot>
              )}

              {n('timeline') > 0 && (
                <Slot id="timeline" n={n('timeline')} title={title('timeline')}>
                  <DateItems rows={dates.rows} source={dates.source} today={today} />
                  {dates.source === 'graph' && dates.rows.length > 0 && <p className="small muted g-intro">Dates from the Obligation Graph.</p>}
                  {f.id === 'eu' && <PhaseSteps instrumentId="eu-ai-act" today={today} />}
                  {f.timeline.length > 0 && (
                    <Disclosure summary="Full timeline" count={countOf(f.timeline.length, 'event', 'events')} open={holdsKeyFact(...timelineText)}>
                      <VTimeline events={f.timeline} />
                    </Disclosure>
                  )}
                  {extras.filter((e) => e.slot === 'timeline').map(({ x, i }) => <ExtraBlock key={x.title} x={x} id={`more-${i}`} panel />)}
                </Slot>
              )}

              {n('enforcement') > 0 && (
                <Slot id="enforcement" n={n('enforcement')} title={title('enforcement')}>
                  <div className="g-block"><h3>Penalties</h3><PenaltyLadder penalties={f.penalties} /><p>{f.penalties}</p></div>
                  {g.enforcement.length > 0 && (
                    <Disclosure summary="Who enforces it" count={countOf(g.enforcement.length, 'item', 'items')} open={holdsKeyFact(...g.enforcement.flatMap((x) => [x.t, x.d]))}>
                      <RefList items={g.enforcement} className="g-plain" />
                    </Disclosure>
                  )}
                  {extras.filter((e) => e.slot === 'enforcement').map(({ x, i }) => <ExtraBlock key={x.title} x={x} id={`more-${i}`} panel />)}
                </Slot>
              )}

              {n('examples') > 0 && (
                <Slot id="examples" n={n('examples')} title={title('examples')}>
                  <EntryList label="The first examples">
                    {firstExamples(f, 3).map(({ l, e, cat }) => (
                      <Entry key={l.id} reference={cat.label} title={<a href={url(`/model/${l.id}`)} onClick={() => setLens(f.id)}>{l.app}</a>}>
                        <p>{e.summary.split('. ')[0]}.</p>
                      </Entry>
                    ))}
                  </EntryList>
                  <Disclosure summary="How it treats each example" count={countOf(total, 'example', 'examples')}>
                    <ExamplesTable f={f} />
                  </Disclosure>
                  {f.learn && (
                    <Disclosure id="learn" summary="Learn it with this site" count={countOf(f.learn.length, 'step', 'steps')}>
                      {!f.roadmap && <span id="roadmap" />}
                      <p className="muted small">Open these examples in order, with the view set to {fwName(f.id)}. Together they cover the framework’s main ideas.</p>
                      <EntryList ordered label="Learning order" className="g-learn">
                        {f.learn.map(([mid, note], i) => (
                          <Entry key={mid} as="h4" reference={String(i + 1).padStart(2, '0')} title={<a href={url(`/model/${mid}`)} onClick={() => setLens(f.id)}>{SHORT_NAME[mid]}</a>}>
                            <p><span className="muted small">· {LAB_BY_ID[mid]?.app}</span></p>
                            <p>{note}</p>
                          </Entry>
                        ))}
                      </EntryList>
                    </Disclosure>
                  )}
                </Slot>
              )}

              {n('more') > 0 && (
                <Slot id="more" n={n('more')} title={title('more')}>
                  {extras.filter((e) => e.slot === 'more').map(({ x, i }) => <ExtraBlock key={x.title} x={x} id={`more-${i}`} panel />)}
                  {g.myths.length > 0 && (
                    <div className="g-block" id="myths">
                      <h3>Common misconceptions</h3>
                      <EntryList label="Common misconceptions">
                        {g.myths.map((x) => <Entry key={x.myth} reference="Myth" as="h4" title={<>“{x.myth}”</>}><p>{`Fact: ${x.fact}`}</p></Entry>)}
                      </EntryList>
                    </div>
                  )}
                  {f.sources.length > 0 && (
                    <div className="g-block" id="sources">
                      <h3>Official sources</h3>
                      <ul className="g-sources">
                        {f.sources.map((s) => <li key={s.url}><a href={s.url} target="_blank" rel="noreferrer">{s.label}<Icon name="external" size={16} className="ico-end" /></a></li>)}
                      </ul>
                    </div>
                  )}
                  <div className="g-block g-quiz">
                    <h3>Five questions on {fwName(f.id)}</h3>
                    <p className="muted small">Check what you have learned, with an explanation for every answer.</p>
                    {hasQuiz ? <a className="btn" href={url(`/quiz/${f.id}`)}>Start the quiz</a> : <a className="btn" href={url(`/compare/${f.id}`)}>Compare it with the others</a>}
                  </div>
                </Slot>
              )}
            </div>
          </WithMargin>

          <div className="no-print">
            <CtaCard title="Need a cross-market view?" body={`If you sell in more than one market, we can map which rules may apply alongside ${fwName(f.id)} and which controls cover them.`} to="/services/assessment" label="Get a cross-market assessment" event={CTA_EVENTS.guide} />
          </div>
    </HeadedRail>
  );
}
