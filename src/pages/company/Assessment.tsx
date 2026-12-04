import type { ReactNode } from 'react';
import { HowWeKnow } from '../../components/companies/HowWeKnow';
import {
  AppliesToEveryPrice, CtaBand, DeliverablesList, FaqAccordion, FrameBody, FrameLabels, GraphMissingNote, InstrumentTable, ItemEntries,
  LayeredStory, NotLegalAdvice, OfferHeader, OfferLayout, OfferSection, PriceCard, PriceGrid, ProcessTimeline, RichText, paragraphs,
} from '../../components/companies';
import { ApplicabilityGrid, ComplyOnceFlow, DeadlineTimeline } from '../../components/companies/viz';
import { useDemo } from '../../components/companies/viz/useDemo';
import { Link } from '../../components/Link';
import { ReviewBadge } from '../../components/ReviewBadge';
import { SHOW_DRAFT_LABELS } from '../../lib/draftLabels';
import { Disclosure } from '../../components/ui/Disclosure';
import { FrameViewer, type ViewerFrame } from '../../components/ui/FrameViewer';
import { holdsKeyFact } from '../../components/ui/logic';
import { MARKET_LABELS, marketLabel } from '../../lib/companiesDemo';
import type { Demo, DemoObligation } from '../../lib/companiesDemo';
import { fmtDate } from '../../data/site';
import {
  COVERAGE_INTRO, CTA_BAND, CTA_FALLBACK, DELIVERABLES, FAQ, HERO, INTAKE, INTAKE_INTRO, KEY_TERMS, PRICE_FACTORS, SAMPLE_ASSUMPTIONS,
  SAMPLE_NOTES, SAMPLE_OPEN_QUESTIONS, SECTION_LEADS, SECTION_TITLES, SITUATIONS, STEPS, STEP_TITLES, STORY, TOC, WHAT_INTRO, priceCard,
} from '../../data/companies/assessment';
import './assessment.css';

// TODO(owner): have a lawyer review the service description and terms before selling (RDG, see docs/STRATEGY.md §6).

/** Kept for other files that import it: the titles of the process steps. */
export const ASSESSMENT_STEPS = STEP_TITLES;

/** A wide table in its own labelled, focusable scroll box. */
function Scroll({ label, children }: { label: string; children: ReactNode }) {
  return <div className="fp-assessment-coverage" role="region" aria-label={label} tabIndex={0}>{children}</div>;
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** "in effect since D, until E" or "from D". Dates come from the data. */
export function dateText(o: Pick<DemoObligation, 'status' | 'effectiveFrom' | 'effectiveUntil'>): { main: string; until?: string } {
  const main = o.status === 'in_effect' ? `In effect since ${fmtDate(o.effectiveFrom)}` : `From ${fmtDate(o.effectiveFrom)}`;
  return { main, until: o.effectiveUntil ? `until ${fmtDate(o.effectiveUntil)}` : undefined };
}

function SourceLink({ o }: { o: DemoObligation }) {
  return o.sourceUrl
    ? <a href={o.sourceUrl} target="_blank" rel="noopener noreferrer" aria-label={`Official source for ${o.title} (opens in a new tab)`}>Official source</a>
    : <span className="muted">Not linked</span>;
}

function DutyRows({ rows, withRole }: { rows: DemoObligation[]; withRole: boolean }) {
  return (
    <>
      {rows.map((o) => {
        const d = dateText(o);
        return (
          <tr key={`${o.id}-${o.market}`}>
            <th scope="row">{o.instrumentShortName}<span className="fp-assessment-sub">{marketLabel(o.market)}</span></th>
            <td data-label="Duty in plain words">{o.title}</td>
            {withRole && <td data-label="Role" className="fp-assessment-nowrap">{o.roles.map(cap).join(', ')}</td>}
            <td data-label="Status" className="fp-assessment-nowrap">{o.status === 'in_effect' ? 'In effect' : 'Upcoming'}</td>
            <td data-label="Date" className="fp-assessment-nowrap">{d.main}{d.until && <span className="fp-assessment-until">{d.until}</span>}</td>
            <td data-label="Source"><SourceLink o={o} /></td>
            {SHOW_DRAFT_LABELS && <td data-label="Review"><ReviewBadge status={o.reviewStatus} /></td>}
          </tr>
        );
      })}
    </>
  );
}

/* ------------------------------------------------------------------ sample frames (the viewer of section 4) */

/** Anchor ids of the frames: each one is a deep link, and the parts list links to them. */
export const FRAME_IDS = {
  summary: 'frame-summary', grid: 'frame-grid', obligations: 'frame-obligations', customer: 'frame-customer', deadlines: 'frame-deadlines',
  flow: 'frame-flow', gaps: 'frame-gaps', roadmap: 'frame-roadmap', assumptions: 'frame-assumptions',
} as const;

const note = (text: string) => <RichText text={text} />;
const frame = (id: string, title: string, draft: boolean, body: ReactNode, how?: ReactNode): ViewerFrame => ({
  id, title, labels: <FrameLabels draft={draft} />, body: <FrameBody label={title}>{body}</FrameBody>, how,
});

export function summaryFrame(demo: Demo): ViewerFrame {
  return frame(FRAME_IDS.summary, 'Executive summary', !demo.isPlaceholder, demo.isPlaceholder ? <GraphMissingNote /> : (
    <div className="fp-assessment-summary">
      <p className="fp-assessment-lead">
        {demo.company.name}: {plural(demo.inEffectCount, 'duty is', 'duties are')} in effect and {plural(demo.upcomingCount, 'duty is', 'duties are')} upcoming
        for the screening product across {plural(demo.groups.length, 'law', 'laws')}.
      </p>
      <p>{demo.complyOnce.headline}.</p>
      <p>Graph version {demo.graphVersion}, as of {fmtDate(demo.asOf)}.</p>
      <ul>
        <li>What applies now, and where the duty falls on the customer instead.</li>
        <li>The next dates that change anything for you.</li>
        <li>The few things to do first.</li>
      </ul>
    </div>
  ), note(SAMPLE_NOTES.summary));
}

export function gridFrame(demo: Demo): ViewerFrame {
  return frame(FRAME_IDS.grid, 'Applicability per system and market', !demo.isPlaceholder,
    <ApplicabilityGrid rows={demo.grid} markets={demo.markets} marketNames={MARKET_LABELS} isPlaceholder={demo.isPlaceholder} reviewStatus={demo.reviewStatus} />,
    note(SAMPLE_NOTES.grid));
}

export function obligationsFrame(demo: Demo): ViewerFrame {
  return frame(FRAME_IDS.obligations, 'Obligations with dates', !demo.isPlaceholder, demo.isPlaceholder || demo.tableRows.length === 0 ? <GraphMissingNote /> : (
    <table className="fp-assessment-table fp-assessment-rows">
      <caption>A selection of the provider's duties for the fictional screening product, from the graph</caption>
      <thead>
        <tr><th scope="col">Law</th><th scope="col">Duty in plain words</th><th scope="col">Role</th><th scope="col">Status</th><th scope="col">Date</th><th scope="col">Source</th>{SHOW_DRAFT_LABELS && <th scope="col">Review</th>}</tr>
      </thead>
      <tbody><DutyRows rows={demo.tableRows} withRole /></tbody>
    </table>
  ), note(SAMPLE_NOTES.obligations));
}

/** Markets where the provider has no duty but the customer has one: the grid shows "needs check" there. */
export function customerMarkets(demo: Demo): string[] {
  const own = demo.grid.find((r) => r.role === 'provider');
  return own ? own.cells.filter((c) => c.status === 'check').map((c) => c.market) : [];
}

export function customerFrame(demo: Demo): ViewerFrame {
  const checks = customerMarkets(demo);
  const picked = demo.customerObligations.filter((o) => checks.includes(o.market));
  const rows = (picked.length > 0 ? picked : demo.customerObligations).slice(0, 8);
  const nyc = checks.includes('US-NYC');
  return frame(FRAME_IDS.customer, 'Duties that fall on the customer', !demo.isPlaceholder, demo.isPlaceholder || rows.length === 0 ? <GraphMissingNote /> : (
    <table className="fp-assessment-table fp-assessment-small fp-assessment-rows">
      <caption>Duties of the employer that uses the fictional product, shown apart from the provider's duties</caption>
      <thead>
        <tr><th scope="col">Law</th><th scope="col">Duty in plain words</th><th scope="col">Status</th><th scope="col">Date</th><th scope="col">Source</th>{SHOW_DRAFT_LABELS && <th scope="col">Review</th>}</tr>
      </thead>
      <tbody><DutyRows rows={rows} withRole={false} /></tbody>
    </table>
  ), note(nyc ? SAMPLE_NOTES.customerNyc : SAMPLE_NOTES.customer));
}

export function deadlinesFrame(demo: Demo): ViewerFrame {
  return frame(FRAME_IDS.deadlines, 'Dates that matter', !demo.isPlaceholder,
    <DeadlineTimeline deadlines={demo.deadlines} today={demo.today} isPlaceholder={demo.isPlaceholder} reviewStatus={demo.reviewStatus} />,
    note(SAMPLE_NOTES.deadlines));
}

export function flowFrame(demo: Demo): ViewerFrame {
  return frame(FRAME_IDS.flow, 'The comply once control plan', !demo.isPlaceholder,
    <ComplyOnceFlow complyOnce={demo.complyOnce} obligations={demo.obligations} isPlaceholder={demo.isPlaceholder} reviewStatus={demo.reviewStatus} />,
    note(SAMPLE_NOTES.flow));
}

export function gapsFrame(demo: Demo): ViewerFrame {
  return frame(FRAME_IDS.gaps, 'Gaps to close', !demo.isPlaceholder, demo.isPlaceholder || demo.gaps.length === 0 ? <GraphMissingNote /> : (
    <table className="fp-assessment-table fp-assessment-rows">
      <caption>Five sample gaps to close, each with the evidence that would satisfy it</caption>
      <thead>
        <tr><th scope="col">Control</th><th scope="col">Why it matters</th><th scope="col">Evidence that would satisfy it</th><th scope="col">Priority</th></tr>
      </thead>
      <tbody>
        {demo.gaps.map((g) => (
          <tr key={g.controlId}>
            <th scope="row">{g.name}</th>
            <td data-label="Why it matters">{g.why}</td>
            <td data-label="Evidence that would satisfy it">{g.evidence.map((e) => e.name).join(', ')}</td>
            <td data-label="Priority" className="fp-assessment-prio-cell"><span className={`fp-assessment-prio ${g.priority}`}>{cap(g.priority)}</span><span className="fp-assessment-sub">{g.priorityReason}</span></td>
          </tr>
        ))}
      </tbody>
    </table>
  ), note(SAMPLE_NOTES.gaps));
}

export function roadmapFrame(demo: Demo): ViewerFrame {
  const empty = demo.isPlaceholder || demo.roadmap.every((b) => b.count === 0);
  return frame(FRAME_IDS.roadmap, 'Prioritised roadmap', !demo.isPlaceholder, empty ? <GraphMissingNote /> : (
    <ul className="fp-assessment-roadmap" aria-label="Roadmap in three buckets">
      {demo.roadmap.map((b) => (
        <li key={b.id}>
          <p className="fp-assessment-bucket">{b.label} <span className="muted">({b.count})</span></p>
          <p className="fp-assessment-rule">{b.rule}</p>
          <ul className="fp-assessment-items">
            {b.items.map((i) => (
              <li key={i.obligationId}><b>{i.shortName}</b>: {i.title}<span className="fp-assessment-sub">From {fmtDate(i.date)}{i.until ? `, until ${fmtDate(i.until)}` : ''}</span></li>
            ))}
          </ul>
          {b.moreCount > 0 && <p className="fp-assessment-more">and {b.moreCount} more</p>}
        </li>
      ))}
    </ul>
  ), note(SAMPLE_NOTES.roadmap));
}

export function assumptionsFrame(): ViewerFrame {
  return frame(FRAME_IDS.assumptions, 'Assumptions and open questions', false, (
    <div className="fp-assessment-stack">
      <ul className="fp-assessment-assume">
        {SAMPLE_ASSUMPTIONS.map((a) => (
          <li key={a.id}><b>Assumed:</b> {a.assumption}<span className="fp-assessment-sub">If wrong: {a.ifWrong}</span></li>
        ))}
      </ul>
      <ul className="fp-assessment-assume">
        {SAMPLE_OPEN_QUESTIONS.map((q) => <li key={q}><b>Open question:</b> {q}</li>)}
      </ul>
    </div>
  ), note(SAMPLE_NOTES.assumptions));
}

/** All sample frames, in the order of the report. */
export const sampleFrames = (demo: Demo): ViewerFrame[] => [
  summaryFrame(demo), gridFrame(demo), obligationsFrame(demo), customerFrame(demo), deadlinesFrame(demo),
  flowFrame(demo), gapsFrame(demo), roadmapFrame(demo), assumptionsFrame(),
];

/** One frame on its own (kept for the tests of single frames). */
export function ObligationsFrame({ demo }: { demo: Demo }) { return <FrameViewer frames={[obligationsFrame(demo)]} />; }
export function CustomerDutiesFrame({ demo }: { demo: Demo }) { return <FrameViewer frames={[customerFrame(demo)]} />; }

/** Which frame each of the eight report parts is shown in. "Sources and review status" has no frame of its own. */
const PART_FRAME: Record<string, string> = {
  summary: FRAME_IDS.summary, applicability: FRAME_IDS.grid, obligations: FRAME_IDS.obligations, 'control-plan': FRAME_IDS.flow,
  gaps: FRAME_IDS.gaps, roadmap: FRAME_IDS.roadmap, assumptions: FRAME_IDS.assumptions,
};
const PART_LINKS = Object.fromEntries(Object.entries(PART_FRAME).map(([k, id]) => [k, { href: `#${id}`, label: 'Show this part in the sample' }]));

/** The sample report: the not legal advice note and the frames one at a time. */
export function SampleReport({ demo }: { demo: Demo }) {
  return (
    <>
      <NotLegalAdvice>The sample is general information, not legal advice and not a legal opinion. For a legal opinion, ask a qualified lawyer.</NotLegalAdvice>
      <FrameViewer frames={sampleFrames(demo)} label="Sample report frames" />
    </>
  );
}

/** "What you get": the eight parts of the report, each linking to its frame above. */
export function ReportParts() {
  return (
    <Disclosure id="deliverables" summary={SECTION_TITLES.deliverables} count={`${DELIVERABLES.length} parts`} open={holdsKeyFact(SECTION_LEADS.deliverables, ...DELIVERABLES.map((d) => d.body))}>
      <RichText text={SECTION_LEADS.deliverables} />
      <DeliverablesList items={DELIVERABLES} links={PART_LINKS} />
    </Disclosure>
  );
}

/** The instruments in the graph, from the demo's coverage rows (the shared `InstrumentTable`). */
export function CoverageSection({ demo }: { demo: Demo }) {
  return (
    <>
      <RichText text={COVERAGE_INTRO} />
      {demo.coverage.length === 0 ? <GraphMissingNote /> : (
        <>
          <p className="fp-assessment-asof">Graph version {demo.graphVersion}, as of {fmtDate(demo.asOf)}.</p>
          <Disclosure summary="All instruments in the graph" count={`${demo.coverage.length} laws and standards`} open={false}>
            <InstrumentTable demo={demo} caption="Instruments in the Obligation Graph, with the number of duties each holds" regionLabel="Laws and standards in the Obligation Graph" />
          </Disclosure>
        </>
      )}
    </>
  );
}

/** The long first answer, split at its blank lines: the first and the last paragraph show, "Why cross-market matters" is layered. */
function WhatItIs() {
  const [first, why, not, ...more] = paragraphs(WHAT_INTRO);
  return (
    <>
      <RichText text={first} />
      <Disclosure summary="Why cross-market matters" open={holdsKeyFact(why)}><RichText text={why} /></Disclosure>
      <RichText text={not} />
      {more.map((p) => <RichText key={p} text={p} />)}
      <Disclosure summary="Key terms, explained once" count={`${KEY_TERMS.length} terms`} open={holdsKeyFact(...KEY_TERMS.map((t) => t.body))}>
        <DeliverablesList items={KEY_TERMS} />
      </Disclosure>
    </>
  );
}

export default function Assessment() {
  const demo = useDemo();
  const intakeLabel = 'The eight questions, with why we ask';
  return (
    <OfferLayout
      toc={TOC}
      current="/services/assessment"
      header={<OfferHeader trail={[{ label: 'For companies', to: '/for-companies' }, { label: 'Assessment' }]} hero={HERO} extra={[{ label: 'What changes the price', to: '#price' }]} />}
    >
      <OfferSection id="fit" title={SECTION_TITLES.fit} lead={SECTION_LEADS.fit}>
        <ItemEntries items={SITUATIONS} label="Situations" />
      </OfferSection>

      <OfferSection id="what" title={SECTION_TITLES.what} lead={SECTION_LEADS.what}>
        <WhatItIs />
      </OfferSection>

      <OfferSection id="process" title={SECTION_TITLES.process} lead={SECTION_LEADS.process}>
        <ProcessTimeline steps={STEPS} idPrefix="proc" />
      </OfferSection>

      <OfferSection id="sample" title={SECTION_TITLES.sample} lead={SECTION_LEADS.sample}>
        <SampleReport demo={demo} />
        <ReportParts />
      </OfferSection>

      <OfferSection id="intake" title={SECTION_TITLES.intake} lead={SECTION_LEADS.intake}>
        <RichText text={INTAKE_INTRO} />
        <Disclosure summary={intakeLabel} count={`${INTAKE.length} questions`} open={holdsKeyFact(INTAKE_INTRO, ...INTAKE.map((q) => `${q.asks} ${q.why}`))}>
          <Scroll label="Intake questions">
            <table className="fp-assessment-table fp-assessment-stackable">
              <caption>The eight questions asked for each AI system, with the reason for each</caption>
              <thead><tr><th scope="col">Topic</th><th scope="col">What we ask</th><th scope="col">Why we ask</th></tr></thead>
              <tbody>
                {INTAKE.map((q) => (
                  <tr key={q.id}><th scope="row">{q.topic}</th><td data-label="What we ask">{q.asks}</td><td data-label="Why we ask">{q.why}</td></tr>
                ))}
              </tbody>
            </table>
          </Scroll>
        </Disclosure>
      </OfferSection>

      <OfferSection id="price" title={SECTION_TITLES.price} lead={SECTION_LEADS.price}>
        <PriceGrid><PriceCard card={priceCard()} /></PriceGrid>
        <AppliesToEveryPrice />
        <RichText text={PRICE_FACTORS} />
      </OfferSection>

      <HowWeKnow />

      <OfferSection id="example" title={SECTION_TITLES.example} lead={SECTION_LEADS.example}>
        <LayeredStory story={STORY} shown={1} />
      </OfferSection>

      <OfferSection id="coverage" title={SECTION_TITLES.coverage} lead={SECTION_LEADS.coverage}>
        <CoverageSection demo={demo} />
      </OfferSection>

      <OfferSection id="faq" title={SECTION_TITLES.faq} lead={SECTION_LEADS.faq}>
        <FaqAccordion items={FAQ} commonLink={<>More answers that hold for every offer: <Link to="/for-companies#common-to-all-offers">Common to all offers</Link></>} />
        <NotLegalAdvice>The assessment is general information, not legal advice. It is not a legal opinion on your case. For a legal opinion, ask a qualified lawyer in the market that matters.</NotLegalAdvice>
      </OfferSection>

      <CtaBand {...CTA_BAND} fallback={CTA_FALLBACK} />
    </OfferLayout>
  );
}
