/*
 * TODO(owner): have a lawyer review the wording of this page and of the outputs it describes before the
 * kit takes real customers (RDG, see docs/STRATEGY.md §6). Everything here is structured information to
 * prepare decisions; the legal opinion stays with the company's own lawyer.
 */
import type { ReactNode } from 'react';
import { HowWeKnow } from '../../components/companies/HowWeKnow';
import '../../components/companies/companies.css';
import {
  AppliesToEveryPrice, CtaBand, DeliverablesList, FaqAccordion, FrameBody, FrameLabels, GraphMissingNote, Icon, ItemEntries, LayeredStory,
  NotLegalAdvice, OfferHeader, OfferLayout, OfferSection, PriceCard, PriceGrid, ProcessStrip, ProcessTimeline, RichText,
} from '../../components/companies';
import { BeforeAfterBars, ReadinessGauge } from '../../components/companies/viz';
import { kindLabel } from '../../components/companies/viz/labels';
import { useDemo } from '../../components/companies/viz/useDemo';
import { Link } from '../../components/Link';
import { ReviewBadge } from '../../components/ReviewBadge';
import { Disclosure } from '../../components/ui/Disclosure';
import { FrameViewer, type ViewerFrame } from '../../components/ui/FrameViewer';
import { holdsKeyFact } from '../../components/ui/logic';
import type { Demo } from '../../lib/companiesDemo';
import { reviewLabel } from '../../lib/graphCore';
import { fmtDate } from '../../data/site';
import {
  AIBOM, BAND, BARS, CHANGE_ALERT, CONTROL, FAQ, FAQ_LEAD, HERO, NLA_TEXT, PLANS, PROBLEM, PROCESS_LEAD, QUESTIONNAIRE, READINESS, SAMPLES_LEAD,
  SITUATIONS, SITUATIONS_HEADING, SITUATIONS_LEAD, STEPS, STORY, TOC, TRAIL, TRUSTPAGE,
} from '../../data/companies/trustKit';
import './trustKit.css';

const isDraft = (demo: Demo) => !demo.isPlaceholder && reviewLabel(demo.reviewStatus) !== null;

/** Sample frames for the viewer: ids are the deep links. `heading` is the lettered title shown in the contents and above the frame. */
const frame = (id: string, heading: string, title: string, draft: boolean, body: ReactNode, how: ReactNode): ViewerFrame => ({
  id, title: heading, labels: <FrameLabels draft={draft} />, how,
  body: <FrameBody label={heading}><p className="fc-ftitle">{title}</p>{body}</FrameBody>,
});

/** Sample (b): the readiness figure. Takes the demo as a prop so the placeholder can be tested. */
export function readinessFrame(demo: Demo): ViewerFrame {
  return frame('sample-readiness', 'B. Readiness score and coverage', READINESS.title, isDraft(demo),
    <ReadinessGauge readiness={demo.readiness} isPlaceholder={demo.isPlaceholder} reviewStatus={demo.reviewStatus} />,
    <RichText text={READINESS.note} />);
}

/** Sample (e): the "What changed for your product" alert, built from the graph's change events. */
export function changeFrame(demo: Demo): ViewerFrame {
  const moved = demo.movedDate;
  const event = moved ? demo.changes.find((c) => c.id === moved.changeId) : undefined;
  const lead = moved ?? demo.changes[0];
  const leadId = moved?.changeId ?? demo.changes[0]?.id;
  const others = demo.changes.filter((c) => c.id !== leadId).slice(0, 3);
  const system = demo.systems[0];
  return frame('sample-changes', 'E. What changed for your product', CHANGE_ALERT.title, isDraft(demo), demo.isPlaceholder || !lead ? (
    <GraphMissingNote />
  ) : (
    <div className="fp-trustkit-alert">
      <p className="fp-trustkit-alert-h">
        <span className="fp-trustkit-alert-kind">{kindLabel(lead.kind)}</span>
        <span>{lead.shortName}</span>
        <ReviewBadge status={event?.reviewStatus ?? demo.reviewStatus} />
      </p>
      <p className="fp-trustkit-alert-title">{lead.title}</p>
      <p>{CHANGE_ALERT.intro}</p>
      <p>Shown for {system.name}, a fictional product: its profile is the demo profile used across this website, not Lumen Chat's.</p>
      <dl className="fp-trustkit-dates">
        <div><dt>Recorded in the graph</dt><dd>{fmtDate(lead.date)}</dd></div>
        {lead.effectiveDate && <div><dt>Effective date</dt><dd>{fmtDate(lead.effectiveDate)}</dd></div>}
        {event && <div><dt>Duties touched</dt><dd>{event.relevantCount} of {event.affectsCount} apply to this profile</dd></div>}
      </dl>
      <p>{lead.summary}</p>
      {lead.sourceUrl && <p><a href={lead.sourceUrl} target="_blank" rel="noopener noreferrer">Official source</a></p>}
      <p className="fp-trustkit-label">Documents flagged as possibly outdated</p>
      <ul className="fp-trustkit-flag">{CHANGE_ALERT.flagged.map((d) => <li key={d}>{d}</li>)}</ul>
      {others.length > 0 && (
        <>
          <p className="fp-trustkit-label">Other changes that touch this profile</p>
          <ul className="fp-trustkit-more">
            {others.map((c) => <li key={c.id}>{kindLabel(c.kind)}: {c.title} ({c.shortName}, {fmtDate(c.date)})</li>)}
          </ul>
        </>
      )}
    </div>
  ), <RichText text={CHANGE_ALERT.note} />);
}

/** Single-frame wrappers, kept for the tests of the graph-driven samples. */
export function ReadinessSample({ demo }: { demo: Demo }) { return <FrameViewer frames={[readinessFrame(demo)]} />; }
export function ChangeAlertSample({ demo }: { demo: Demo }) { return <FrameViewer frames={[changeFrame(demo)]} />; }

function questionnaireFrame(): ViewerFrame {
  const q = QUESTIONNAIRE;
  return frame('sample-questionnaire', 'A. Questionnaire answers: one approved, one needing input', q.title, false, (
    <table className="fp-trustkit-table">
      <caption>Two rows from a fictional bank questionnaire, as the kit drafts them</caption>
      <thead>
        <tr><th scope="col">{q.columns.number}</th><th scope="col">{q.columns.question}</th><th scope="col">{q.columns.answer}</th><th scope="col">{q.columns.basis}</th></tr>
      </thead>
      <tbody>
        {q.rows.map((r) => (
          <tr key={r.id}>
            <td className="fp-trustkit-num">{r.number}</td>
            <td>{r.question}</td>
            <td>
              {r.status === 'approved' ? (
                <>
                  <span className="fp-trustkit-state fp-trustkit-state-ok"><Icon name="check" size={14} />Approved</span>
                  <p>{r.answer}</p>
                </>
              ) : (
                <>
                  <span className="fp-trustkit-state fp-trustkit-state-need"><Icon name="question" size={14} />Needs input</span>
                  <p className="fp-trustkit-label">What is missing</p>
                  <ul className="fp-trustkit-miss">{r.missing?.map((m) => <li key={m}>{m}</li>)}</ul>
                  <p className="fp-trustkit-label">Evidence that would satisfy it</p>
                  <ul className="fp-trustkit-miss">{r.evidenceWouldSatisfy?.map((m) => <li key={m}>{m}</li>)}</ul>
                </>
              )}
            </td>
            <td>
              {r.citations.length > 0 ? (
                <>
                  <ul className="fp-trustkit-chips" aria-label="Citations">{r.citations.map((c) => <li key={c} className="fp-trustkit-chip">{c}</li>)}</ul>
                  <p className="fp-trustkit-conf">Confidence: {r.confidence}</p>
                </>
              ) : (
                <p className="fp-trustkit-conf">No citations. No confidence given, because nothing was drafted.</p>
              )}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  ), <RichText text={q.note} />);
}

function aibomFrame(): ViewerFrame {
  return frame('sample-aibom', 'C. AI-BOM excerpt from the code scan', AIBOM.title, false, (
    <>
      <table className="fp-trustkit-table">
        <caption>AI components found by the code scan of a fictional product</caption>
        <thead><tr>{AIBOM.columns.map((c) => <th key={c} scope="col">{c}</th>)}</tr></thead>
        <tbody>
          {AIBOM.rows.map((r) => (
            <tr key={r.id}>
              <th scope="row"><code className="fc-code">{r.component}</code></th>
              <td>{r.kind}</td><td>{r.supplier}</td><td>{r.version}</td><td>{r.foundIn}</td><td>{r.how}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="fp-trustkit-conf">{AIBOM.snippetTitle}</p>
      <Disclosure as="span" summary="Show the file" count="CycloneDX sample">
        <pre className="fp-trustkit-code" role="region" aria-label="CycloneDX sample" tabIndex={0}><code>{AIBOM.snippet}</code></pre>
      </Disclosure>
    </>
  ), <RichText text={AIBOM.note} />);
}

function trustPageFrame(): ViewerFrame {
  const t = TRUSTPAGE;
  const docs = (access: 'public' | 'gated') => t.docs.filter((d) => d.access === access);
  return frame('sample-trustpage', 'D. The trust page', t.title, false, (
    <>
      <div className="fp-trustkit-mock">
        <p className="fp-trustkit-banner"><Icon name="info" size={18} />{t.banner}</p>
        <div className="fp-trustkit-mock-body">
          <p className="fp-trustkit-mock-title">Lumen Chat: AI trust page</p>
          <p className="fp-trustkit-mock-intro">{t.intro}</p>
          <p className="fp-trustkit-mock-h">{t.publicHeading}</p>
          <ul className="fp-trustkit-docs">
            {docs('public').map((d) => <li key={d.id} className="fp-trustkit-doc"><Icon name="file" size={16} />{d.name}<span className="fp-trustkit-doc-kind">{d.kind}</span><span className="fp-trustkit-doc-tag">Public</span></li>)}
          </ul>
          <p className="fp-trustkit-mock-h">{t.gatedHeading}</p>
          <p className="fp-trustkit-mock-intro">{t.gatedHelp}</p>
          <ul className="fp-trustkit-docs">
            {docs('gated').map((d) => <li key={d.id} className="fp-trustkit-doc"><Icon name="lock" size={16} />{d.name}<span className="fp-trustkit-doc-kind">{d.kind}</span><span className="fp-trustkit-doc-tag">Gated</span></li>)}
          </ul>
          <span className="fp-trustkit-fakebtn">{t.requestLabel}</span>
        </div>
      </div>
      <p className="fp-trustkit-conf">The request form behind the real button asks for:</p>
      <ul className="fp-trustkit-fields">{t.formFields.map((f) => <li key={f}>{f}</li>)}</ul>
    </>
  ), <RichText text={t.note} />);
}

/** The nine steps in three groups (spec 3.4): Set up (1 to 4), Answer (5 to 8), Stay current (9). The numbers continue across the groups. */
const STEP_GROUPS = [
  { title: 'Set up', from: 0, to: 4 },
  { title: 'Answer', from: 4, to: 8 },
  { title: 'Stay current', from: 8, to: 9 },
];

function Steps() {
  return (
    <div role="group" aria-label="Nine steps of the AI Trust Kit">
      <ProcessStrip
        steps={STEPS}
        idPrefix="step"
        label="The nine steps of the AI Trust Kit, overview"
        meta={(n) => STEP_GROUPS.find((g) => n >= g.from && n < g.to)?.title}
      />
      {STEP_GROUPS.map((g) => (
        <div className="fc-stepgroup" key={g.title}>
          <h3 className="fc-block-h">{g.title}</h3>
          <ProcessTimeline steps={STEPS.slice(g.from, g.to)} start={g.from} overview={false} stepHeading="h4" idPrefix="step" label={`${g.title}: steps ${g.from + 1} to ${g.to} of the AI Trust Kit`} />
        </div>
      ))}
    </div>
  );
}

export default function TrustKit() {
  const demo = useDemo();
  const [firstBlock, ...otherBlocks] = PROBLEM.blocks;
  return (
    <OfferLayout toc={TOC} current="/trust-kit" header={<OfferHeader trail={TRAIL} hero={HERO} />}>
      <OfferSection id="situations" title={SITUATIONS_HEADING} lead={SITUATIONS_LEAD}>
        <ItemEntries items={SITUATIONS} label="Situations" />
      </OfferSection>

      <OfferSection id="problem" title="The problem: AI due-diligence questionnaires" lead={PROBLEM.lead}>
        <DeliverablesList items={[firstBlock]} />
        {otherBlocks.map((b) => (
          <Disclosure key={b.id} summary={b.title} open={holdsKeyFact(b.body)}><RichText text={b.body} /></Disclosure>
        ))}
        <RichText text={PROBLEM.closing} />
      </OfferSection>

      <OfferSection id="process" title="How it works, step by step" lead={PROCESS_LEAD}>
        <Steps />
      </OfferSection>

      <OfferSection id="plans" title="Plans and early access" lead={PLANS.lead}>
        <PriceGrid>
          <PriceCard card={PLANS.readiness} />
          <PriceCard card={PLANS.current} />
        </PriceGrid>
        <RichText text={PLANS.priceNote} />
        <AppliesToEveryPrice />
        <Disclosure id="partners" summary={PLANS.partners.title} open={holdsKeyFact(PLANS.partners.body)}>
          <RichText text={PLANS.partners.body} />
        </Disclosure>
      </OfferSection>

      <OfferSection id="samples" title="Sample outputs" lead={SAMPLES_LEAD}>
        <FrameViewer
          label="Sample outputs"
          howTitle="How to read this"
          frames={[questionnaireFrame(), readinessFrame(demo), aibomFrame(), trustPageFrame(), changeFrame(demo)]}
        />
        <NotLegalAdvice>{NLA_TEXT}</NotLegalAdvice>
      </OfferSection>

      <OfferSection id="story" title="An example: Lumen Chat and a bank's 120 questions" lead="A made-up company, to show the shape of the work.">
        <LayeredStory story={STORY} shown={1}>
          <Disclosure as="span" summary="Hours before and after, illustrative" open={false}>
            <BeforeAfterBars rows={BARS.rows} unit="hours" company="Lumen Chat" caption={BARS.caption} />
          </Disclosure>
        </LayeredStory>
      </OfferSection>

      <OfferSection id="control" title="You stay in control" lead={CONTROL.lead}>
        <ItemEntries items={CONTROL.items} label="What stays in your control" />
      </OfferSection>

      <HowWeKnow />

      <OfferSection id="faq" title="Frequently asked questions" lead={FAQ_LEAD}>
        <FaqAccordion items={FAQ} commonLink={<>More answers that hold for every offer: <Link to="/for-companies#common-to-all-offers">Common to all offers</Link></>} />
        <NotLegalAdvice>{NLA_TEXT}</NotLegalAdvice>
      </OfferSection>

      <CtaBand {...BAND} />
    </OfferLayout>
  );
}
