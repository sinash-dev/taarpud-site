import { useState } from 'react';
import { HowWeKnow } from '../../components/companies/HowWeKnow';
import {
  AppliesToEveryPrice, CtaBand, DeliverablesList, FaqAccordion, GraphMissingNote, InstrumentTable, ItemEntries, LayeredStory, NotLegalAdvice,
  OfferHeader, OfferLayout, OfferSection, ProcessTimeline, RichText, SampleOutputFrame, nameList,
} from '../../components/companies';
import { DataModelDiagram, VersionTimeline } from '../../components/companies/viz';
import { useDemo } from '../../components/companies/viz/useDemo';
import { Link } from '../../components/Link';
import { ReviewBadge } from '../../components/ReviewBadge';
import { Disclosure } from '../../components/ui/Disclosure';
import { holdsKeyFact } from '../../components/ui/logic';
import { Tabs, nextTab as sharedNextTab } from '../../components/ui/Tabs';
import { fmtDate } from '../../data/site';
import {
  ACCESS, ACCESS_LABEL, BAND, CALLS, COVERAGE, DATA, FAQ, FAQ_SECTION, FORMATS, HERO, NLA_NOTE, SOUNDS, STEPS, STORY, STORY_SECTION, TERMS, TOC, TRAIL, UPDATES, UPDATES_FRAME, WHO,
} from '../../data/companies/api';
import { API_DISCLAIMER } from '../../lib/companiesDemo';
import type { ApiExample, Demo, Json } from '../../lib/companiesDemo';
import { reviewLabel } from '../../lib/graphCore';
import { CallStrip, UpdateStages } from './ApiStrips';
import './api.css';

/* ---------------------------------------------------------------- pure helpers (tested) */

/** Removes null and undefined values, so a sample never shows an empty field. */
export function cleanJson(v: unknown): Json | undefined {
  if (v === null || v === undefined) return undefined;
  if (Array.isArray(v)) return v.map((x) => cleanJson(x)).filter((x): x is Json => x !== undefined);
  if (typeof v === 'object') {
    const out: { [k: string]: Json } = {};
    for (const [k, x] of Object.entries(v as Record<string, unknown>)) {
      const c = cleanJson(x);
      if (c !== undefined) out[k] = c;
    }
    return out;
  }
  if (typeof v === 'number' && !Number.isFinite(v)) return undefined;
  return v as Json;
}

/** Pretty-printed JSON, two spaces, without null or undefined. */
export function prettyJson(v: unknown): string {
  return JSON.stringify(cleanJson(v) ?? {}, null, 2);
}

/** The request as text: the request line, the headers, and for a POST the body. */
export function requestText(ex: Pick<ApiExample, 'method' | 'path' | 'body'>, headers: readonly string[], bodyHeader: string): string {
  const lines = [`${ex.method} ${ex.path}`, ...headers];
  if (ex.body !== undefined) lines.push(bodyHeader, '', prettyJson(ex.body));
  return lines.join('\n');
}

/** Which tab a key press moves to, or null when the key does nothing. Arrow keys wrap. The shared tabs own this logic. */
export const nextTab = sharedNextTab;

function at(v: Json | undefined, path: string[]): Json | undefined {
  let cur: Json | undefined = v;
  for (const k of path) {
    if (cur === undefined || typeof cur !== 'object' || Array.isArray(cur)) return undefined;
    cur = (cur as { [k: string]: Json })[k];
  }
  return cur;
}

/** Notes built from the live response, so they quote real numbers and dates. The disclaimer is shown elsewhere. */
export function liveNotes(id: string, demo: Demo, ex: ApiExample): string[] {
  const out: string[] = [];
  if (id === 'list') {
    const returned = at(ex.response, ['page', 'returned']);
    const total = at(ex.response, ['page', 'total']);
    if (typeof returned === 'number' && typeof total === 'number') out.push(`This response shows ${returned} of ${total} matching duties. The rest come on the next page.`);
  } else if (id === 'applicability') {
    out.push(`For this profile the graph returns ${demo.obligations.length} applicable duties: ${demo.inEffectCount} in effect and ${demo.upcomingCount} upcoming on ${fmtDate(demo.today)}. The response lists only a few.`);
  } else if (id === 'change') {
    const m = demo.movedDate;
    if (m) out.push(`Event ${m.changeId} for ${m.shortName} was published on ${fmtDate(m.date)} and sets ${fmtDate(m.effectiveDate)} as the date the change takes effect. The snapshot holds one version, so no earlier date is shown.`);
    else out.push('No event in the snapshot moves a date for this profile, so the data list is empty.');
  } else if (id === 'feed') {
    const data = at(ex.response, ['data']);
    if (Array.isArray(data)) out.push(`This response holds the ${data.length} newest events up to ${fmtDate(demo.today)}.`);
  }
  return out;
}

/** The notes from the demo, without the repeated disclaimer. */
export function demoNotes(ex: ApiExample): string[] {
  return ex.notes.filter((n) => n !== API_DISCLAIMER);
}

export function exampleFor(demo: Demo, id: string): ApiExample | null {
  const e = demo.apiExamples;
  if (!e) return null;
  return id === 'list' ? e.listObligations : id === 'applicability' ? e.applicability : id === 'change' ? e.change : id === 'feed' ? e.changeFeed : null;
}

/* ---------------------------------------------------------------- tabs */

function CodeBlock({ label, text }: { label: string; text: string }) {
  return <pre className="fp-api-code" role="region" aria-label={label} tabIndex={0}><code>{text}</code></pre>;
}

/** One call: its question, the general text, the request and the response in a framed sample (or the placeholder list). */
function CallPanel({ demo, it }: { demo: Demo; it: (typeof CALLS.items)[number] }) {
  const draft = reviewLabel(demo.reviewStatus) !== null;
  const ex = exampleFor(demo, it.id);
  const notes = ex ? [...liveNotes(it.id, demo, ex), ...it.tells] : it.tells;
  return (
    <>
      <h3 className="fp-api-h">{it.title}</h3>
      <p className="fp-api-q">{it.question}</p>
      <RichText text={it.general} />
      {ex ? (
        <SampleOutputFrame
          title={`${ex.method} ${it.tab}`}
          icon="window"
          draft={draft}
          noteTitle={CALLS.readTitle}
          note={<ul className="fp-api-tells">{notes.map((n, k) => <li key={k}>{n}</li>)}</ul>}
        >
          <p className="fp-api-disc" role="note">{demo.apiExamples?.disclaimer ?? API_DISCLAIMER}</p>
          <CallStrip request={CALLS.requestLabel} response={CALLS.responseLabel} method={ex.method} />
          <p className="fp-api-label">{CALLS.requestLabel}</p>
          <CodeBlock label={`${it.tab}: ${CALLS.requestLabel}`} text={requestText(ex, CALLS.headers, CALLS.bodyHeader)} />
          <p className="fp-api-label">{CALLS.responseLabel}</p>
          <CodeBlock label={`${it.tab}: ${CALLS.responseLabel}`} text={prettyJson(ex.response)} />
        </SampleOutputFrame>
      ) : (
        <div className="fp-api-ph">
          <GraphMissingNote />
          <p className="fp-api-disc" role="note">{API_DISCLAIMER}</p>
          <p className="fp-api-label">{CALLS.readTitle}</p>
          <ul className="fp-api-tells">{it.tells.map((n, k) => <li key={k}>{n}</li>)}</ul>
        </div>
      )}
    </>
  );
}

/**
 * The four example calls as the shared tabs: arrow keys, one tab stop. Every panel stays in the DOM, and print shows
 * all four (the hidden ones are forced open in api.css), each under its own title.
 */
export function ApiExampleTabs({ demo }: { demo: Demo }) {
  const [active, setActive] = useState<string>(CALLS.items[0].id);
  return (
    <div className="fp-api-tabs">
      <Tabs
        label={CALLS.tabListLabel}
        active={active}
        onChange={setActive}
        panelClassName="fp-api-panel"
        tabs={CALLS.items.map((it) => ({ id: it.id, label: it.tab, panel: <CallPanel demo={demo} it={it} /> }))}
      />
    </div>
  );
}

/** The example calls, or the placeholder list when the snapshot is missing. Takes the demo as a prop. */
export function ApiCallsSection({ demo }: { demo: Demo }) {
  return (
    <OfferSection id={CALLS.id} title={CALLS.title} lead={CALLS.lead}>
      <div className="fp-api-stack">
        <p className="fp-api-prov">
          {demo.isPlaceholder ? null : <>Graph version {demo.graphVersion}, as of {fmtDate(demo.asOf)}. <ReviewBadge status={demo.reviewStatus} /></>}
        </p>
        <ApiExampleTabs demo={demo} />
        <NotLegalAdvice>{NLA_NOTE}</NotLegalAdvice>
      </div>
    </OfferSection>
  );
}

/* ---------------------------------------------------------------- versions and coverage */

export function ApiUpdatesSection({ demo }: { demo: Demo }) {
  return (
    <OfferSection id={UPDATES.id} title={UPDATES.title} lead={UPDATES.lead}>
      <div className="fp-api-stack">
        <UpdateStages />
        <ol className="fp-api-flow" aria-label={UPDATES.flowLabel}>
          {UPDATES.flow.map((s, n) => (
            <li key={s.id}>
              <span className="fp-api-flow-n" aria-hidden="true">{n + 1}</span>
              <p className="fp-api-flow-t">{s.title}</p>
              <p>{s.body}</p>
            </li>
          ))}
        </ol>
        <p>{UPDATES.cadence}</p>
        <SampleOutputFrame
          title={UPDATES_FRAME.title}
          icon="calendar"
          draft={!demo.isPlaceholder && reviewLabel(demo.reviewStatus) !== null}
          note={<p>{UPDATES_FRAME.note}</p>}
        >
          <VersionTimeline versions={demo.versions} events={demo.changes} movedDate={demo.movedDate} isPlaceholder={demo.isPlaceholder} />
        </SampleOutputFrame>
      </div>
    </OfferSection>
  );
}

export function ApiCoverageSection({ demo }: { demo: Demo }) {
  const rows = demo.coverage;
  return (
    <OfferSection id={COVERAGE.id} title={COVERAGE.title} lead={COVERAGE.lead}>
      <div className="fp-api-stack">
        {rows.length === 0 ? (
          <>
            <GraphMissingNote />
            <p>{COVERAGE.placeholder}</p>
          </>
        ) : (
          <>
            <p className="fp-api-prov">{COVERAGE.caption}. Graph version {demo.graphVersion}, as of {fmtDate(demo.asOf)}.</p>
            <Disclosure summary="All instruments in the graph" count={`${rows.length} laws and standards`} open={false}>
              <InstrumentTable demo={demo} caption={COVERAGE.caption} total={COVERAGE.totalLabel} />
            </Disclosure>
          </>
        )}
        <p>{COVERAGE.after}</p>
      </div>
    </OfferSection>
  );
}

/* ---------------------------------------------------------------- page */

export default function Api() {
  const demo = useDemo();
  const termNames = TERMS.items.map((t) => t.term);
  return (
    <OfferLayout toc={TOC} current="/api" header={<OfferHeader trail={TRAIL} hero={HERO} />}>
      <OfferSection id={WHO.id} title={WHO.title} lead={WHO.lead}>
        <ItemEntries items={SOUNDS} label="Who it is for" />
      </OfferSection>

      <ApiCallsSection demo={demo} />

      <OfferSection id={DATA.id} title={DATA.title} lead={DATA.lead}>
        <div className="fp-api-stack">
          <DataModelDiagram />
          <h3 className="fp-api-h">{DATA.reviewTitle}</h3>
          <p>{DATA.reviewLead}</p>
          <DeliverablesList items={DATA.review} />
          <Disclosure summary={DATA.entitiesTitle} count={`${DATA.entities.length} entities`} open={holdsKeyFact(...DATA.entities.map((e) => e.body))}>
            <DeliverablesList items={DATA.entities} />
          </Disclosure>
          <Disclosure summary={DATA.versionsTitle} open={holdsKeyFact(DATA.versionsBody)}>
            <RichText text={DATA.versionsBody} />
          </Disclosure>
          <p>{TERMS.lead}</p>
          <Disclosure id={TERMS.id} summary={TERMS.title} count={nameList(termNames)} open={holdsKeyFact(...TERMS.items.map((t) => t.def))}>
            <dl className="fp-api-terms">
              {TERMS.items.map((t) => (
                <div key={t.id}><dt>{t.term}</dt><dd>{t.def}</dd></div>
              ))}
            </dl>
          </Disclosure>
        </div>
      </OfferSection>

      <ApiUpdatesSection demo={demo} />
      <ApiCoverageSection demo={demo} />

      <OfferSection id={FORMATS.id} title={FORMATS.title} lead={FORMATS.lead}>
        <DeliverablesList items={FORMATS.items} />
      </OfferSection>

      <OfferSection id={ACCESS.id} title={ACCESS.title} lead={ACCESS.lead}>
        <div className="fp-api-stack">
          <ProcessTimeline steps={STEPS} idPrefix="access" label={ACCESS_LABEL} />
          <h3 className="fp-api-h">{ACCESS.priceTitle}</h3>
          <RichText text={ACCESS.priceBody} />
          <AppliesToEveryPrice />
        </div>
      </OfferSection>

      <OfferSection id={STORY_SECTION.id} title={STORY_SECTION.title} lead={STORY_SECTION.lead}>
        <LayeredStory story={STORY} layered />
      </OfferSection>

      <HowWeKnow />

      <OfferSection id={FAQ_SECTION.id} title={FAQ_SECTION.title} lead={FAQ_SECTION.lead}>
        <div className="fp-api-stack">
          <FaqAccordion items={FAQ} commonLink={<>More answers that hold for every offer: <Link to="/for-companies#common-to-all-offers">Common to all offers</Link></>} />
          <NotLegalAdvice>{NLA_NOTE}</NotLegalAdvice>
        </div>
      </OfferSection>

      <CtaBand {...BAND} />
    </OfferLayout>
  );
}
