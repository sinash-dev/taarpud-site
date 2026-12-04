import { useEffect, useState } from 'react';
import { HowWeKnow } from '../../components/companies/HowWeKnow';
import {
  AvailabilityBadge, CtaBand, DeliverablesList, FaqAccordion, NotLegalAdvice, OfferHeader, HeadedRail, OfferSection, RichText, SoundsLikeYou,
} from '../../components/companies';
import { JourneyDiagram } from '../../components/companies/viz';
import { Link } from '../../components/Link';
import { track } from '../../lib/track';
import { url } from '../../lib/util';
import { CommonToAll } from './hub/CommonToAll';
import { OfferColumns } from './hub/OfferColumns';
import { CompareOffers } from './hub/CompareOffers';
import { SUGGESTED_LABEL, suggestedStage } from './hub/suggest';
import {
  CHOOSER, COMMON_HEADING, COMMON_LEAD, COMPARE_LEAD, COMPARE_NOTE, COMPARISON, FAQ, FAQ_LEAD, HERO, HOW_ITEMS, HOW_LEAD, JOURNEY_CAPTION, JOURNEY_HREFS, JOURNEY_LEAD, JOURNEY_STAGES,
  OFFERS, OFFERS_HEADING, PAGE_TRAIL, PROBLEM, PROBLEM_HEADING, PROBLEM_LEAD, Q_B2B, Q_MULTI, Q_NEED, TOC, decide, isComplete, offerPrice,
  type Answers, type OfferId, type Question,
} from '../../data/companies/hub';
import './hub.css';

// TODO(owner): have a lawyer review the wording on what the offers are and are not (RDG, see docs/STRATEGY.md §6).

function OfferLink({ offer, className }: { offer: OfferId; className?: string }) {
  const o = OFFERS[offer];
  return <Link to={o.to} className={className} onClick={() => track(`cta-${o.event}`)}>{o.linkLabel}</Link>;
}

/** The result block. Holds no state, so it can be rendered and tested on its own. */
export function ChooserResult({ answers }: { answers: Answers }) {
  const rec = decide(answers);
  const o = OFFERS[rec.offer];
  const second = rec.secondary ? OFFERS[rec.secondary.offer] : null;
  const price = offerPrice(rec.offer);
  return (
    <div className="card card-pad raised fp-hub-res">
      <p className="fp-hub-res-k">{CHOOSER.resultHeading}</p>
      <h3>{o.name}</h3>
      <p className="fp-hub-res-av"><AvailabilityBadge availability={o.availability} /> <span className="muted">{o.availabilityNote}</span></p>
      <p>{rec.reason}</p>
      <p className="fp-hub-res-price">
        <span className="fp-hub-res-k">Price</span>{' '}
        <span className="co-price">{price.value}</span>{price.unit && <span className="fp-hub-col-unit"> {price.unit}</span>}
        {price.note && <span className="small muted"> {price.note}</span>}
      </p>
      <p className="co-actions"><OfferLink offer={rec.offer} className="btn" /></p>
      {rec.secondary && second && (
        <div className="fp-hub-also">
          <p className="fp-hub-res-k">{CHOOSER.secondaryHeading}</p>
          <p><strong>{second.name}</strong> <span className="muted">({second.availability === 'now' ? 'available now' : 'early access'})</span></p>
          <p>{rec.secondary.reason} <OfferLink offer={rec.secondary.offer} /></p>
        </div>
      )}
    </div>
  );
}

function Group<K extends keyof Answers>({ q, value, set }: { q: Question<K>; value: Answers[K] | undefined; set: (v: Answers[K]) => void }) {
  return (
    <fieldset className="fp-hub-q">
      <legend>{q.legend}</legend>
      <p className="small muted fp-hub-hint">{q.hint}</p>
      <div className="opts">
        {q.options.map((o) => (
          <label key={o.v} className={`opt ${value === o.v ? 'on' : ''}`}>
            <input type="radio" name={`hub-${q.id}`} value={o.v} checked={value === o.v} onChange={() => set(o.v)} />
            <span><b>{o.l}</b>{o.d && <span className="muted small"> · {o.d}</span>}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** The three questions and the live result. `initial` is for tests and screenshots only. */
export function Chooser({ initial = {}, onChange }: { initial?: Partial<Answers>; onChange?: (a: Partial<Answers>) => void }) {
  const [a, setA] = useState<Partial<Answers>>(initial);
  useEffect(() => { onChange?.(a); }, [a, onChange]);
  const count = [a.need, a.sellsB2B, a.multi].filter(Boolean).length;
  return (
    <div className="fp-hub-chooser" role="group" aria-label={CHOOSER.formLabel}>
      <div className="fp-hub-qs">
        <Group q={Q_NEED} value={a.need} set={(need) => setA((p) => ({ ...p, need }))} />
        <Group q={Q_B2B} value={a.sellsB2B} set={(sellsB2B) => setA((p) => ({ ...p, sellsB2B }))} />
        <Group q={Q_MULTI} value={a.multi} set={(multi) => setA((p) => ({ ...p, multi }))} />
      </div>
      <div className="fp-hub-live" aria-live="polite" aria-atomic="true">
        {isComplete(a) ? <ChooserResult answers={a} /> : <p className="small muted fp-hub-quiet">{CHOOSER.quiet} {CHOOSER.answered(count)}.</p>}
      </div>
    </div>
  );
}

export default function Hub() {
  const [answers, setAnswers] = useState<Partial<Answers>>({});
  const hrefs = { learn: url(JOURNEY_HREFS.learn), assess: url(JOURNEY_HREFS.assess), prove: url(JOURNEY_HREFS.prove) };
  return (
    <HeadedRail header={<OfferHeader trail={PAGE_TRAIL} hero={HERO} />} toc={TOC} className="fc-offer fc-page" bodyClassName="fc-wrap fc-offer-body">
      <OfferSection id="offers" title={OFFERS_HEADING}>
        <OfferColumns />
      </OfferSection>

      <OfferSection id="chooser" title={CHOOSER.heading} lead={CHOOSER.lead}>
        <Chooser onChange={setAnswers} />
        <NotLegalAdvice />
      </OfferSection>

      <OfferSection id="compare" title="The three offers side by side" lead={COMPARE_LEAD}>
        <CompareOffers table={COMPARISON} />
        <RichText text={COMPARE_NOTE} className="small muted" />
        <p className="co-actions">
          <OfferLink offer="assessment" className="btn" />
          <OfferLink offer="trust-kit" className="btn" />
          <OfferLink offer="api" className="btn" />
        </p>
      </OfferSection>

      <OfferSection id="problem" title={PROBLEM_HEADING} lead={PROBLEM_LEAD}>
        <SoundsLikeYou items={PROBLEM} />
      </OfferSection>

      <OfferSection id="journey" title="From learning the rules to staying current" lead={JOURNEY_LEAD}>
        <JourneyDiagram hrefs={hrefs} caption={JOURNEY_CAPTION} current={suggestedStage(answers)} currentLabel={SUGGESTED_LABEL} />
        <DeliverablesList items={JOURNEY_STAGES} />
      </OfferSection>

      <OfferSection id="how-we-work" title="How we work" lead={HOW_LEAD}>
        <DeliverablesList items={HOW_ITEMS} />
        <NotLegalAdvice />
      </OfferSection>

      <HowWeKnow />

      <OfferSection id="common-to-all-offers" title={COMMON_HEADING} lead={COMMON_LEAD}>
        <CommonToAll />
      </OfferSection>

      <OfferSection id="faq" title="Questions about working with us" lead={FAQ_LEAD}>
        <FaqAccordion items={FAQ} />
        <NotLegalAdvice />
      </OfferSection>

      <CtaBand
        id="cta"
        title="Not sure which offer fits?"
        body="Tell us what you build, where you sell and what your customers ask for. We will say which offer we would start with, or that none fits yet."
        subject="Question about your offers"
        label="Ask us which offer fits"
        event="hub-band"
        fallback={[
          { label: 'Cross-market assessment', to: '/services/assessment' },
          { label: 'AI Trust Kit', to: '/trust-kit' },
          { label: 'Obligation Graph API', to: '/api' },
          { label: 'Pricing', to: '/pricing' },
        ]}
      />
    </HeadedRail>
  );
}
