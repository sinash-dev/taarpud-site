import { Link } from '../../components/Link';
import { HowWeKnow } from '../../components/companies/HowWeKnow';
import {
  ComparisonTable, CtaBand, DeliverablesList, FaqAccordion, NotLegalAdvice, OfferHeader, HeadedRail, OfferSection,
  PriceCard, PriceGrid, ProcessTimeline, RichText, SampleOutputFrame, SoundsLikeYou,
} from '../../components/companies';
import { ContactCta, LinkButton } from '../../components/companies/parts';
import {
  COMPARE, CTA, FAQ, FOUNDING_SECTION, HERO, MOVES_SECTION, NLA_NEAR_OUTPUTS, PAYMENT_SECTION, PILOT_SECTION,
  PRICE_TABLE, QUOTE_SECTION, START_SECTION, TOC, TRAIL, priceCards,
} from '../../data/companies/pricing';
import { PRICING, fmtEur } from '../../data/site';
import { AppliesToAll } from './pricing/AppliesToAll';
import { CommonLine } from './pricing/CommonLine';
import './pricing.css';

/*
 * TODO(owner): have a lawyer review the wording about legal opinions and tax (RDG, see docs/STRATEGY.md §6).
 * The prices say nothing about which countries VAT applies to; decide how to state it before the site
 * takes real enquiries.
 */

export interface PriceRow { id: string; name: string; to: string; price: string; unit: string; note: string }

/** Rows for the table. Prices are read only from PRICING; null means "On request". */
export function priceRows(p: { assessmentFrom: number; trustKitReadinessFrom: number; trustKitKeepCurrentMonthly: number; api: number | null } = PRICING): PriceRow[] {
  const money = (n: number | null) => (n === null ? 'On request' : fmtEur(n));
  const r = PRICE_TABLE.rows;
  return [
    { id: 'assessment', name: r.assessment.name, to: '/services/assessment', price: money(p.assessmentFrom), unit: r.assessment.unit, note: r.assessment.note },
    { id: 'readiness', name: r.readiness.name, to: '/trust-kit', price: money(p.trustKitReadinessFrom), unit: r.readiness.unit, note: r.readiness.note },
    { id: 'current', name: r.current.name, to: '/trust-kit', price: money(p.trustKitKeepCurrentMonthly), unit: r.current.unit, note: r.current.note },
    { id: 'api', name: r.api.name, to: '/api', price: money(p.api), unit: r.api.unit, note: r.api.note },
  ];
}

/** A fictional quote or pilot outline as a definition list. No prices on purpose. */
function OutlineSample({ sample }: { sample: { title: string; note: string; facts: { label: string; value: string }[] } }) {
  return (
    <SampleOutputFrame title={sample.title} icon="file" note={<p>{sample.note}</p>}>
      <dl className="fc-facts">
        {sample.facts.map((f) => (
          <div key={f.label}><dt>{f.label}</dt><dd>{f.value}</dd></div>
        ))}
      </dl>
    </SampleOutputFrame>
  );
}

export default function Pricing() {
  const rows = priceRows();
  return (
    <HeadedRail header={<OfferHeader trail={TRAIL} hero={HERO} />} toc={TOC} className="fc-offer fc-page" bodyClassName="fc-wrap fc-offer-body">
      <OfferSection id="offers" title="The three offers" lead="What each one includes, how it is delivered and how to ask about it. Prices are founding prices in euro.">
        <div className="fp-pr-grid">
          <PriceGrid>
            {priceCards().map((c) => <PriceCard key={c.id} card={c} />)}
          </PriceGrid>
        </div>
        <NotLegalAdvice>{NLA_NEAR_OUTPUTS}</NotLegalAdvice>
      </OfferSection>

      <OfferSection id="founding" title={FOUNDING_SECTION.title} lead={FOUNDING_SECTION.lead}>
        {FOUNDING_SECTION.body.map((p) => <RichText key={p} text={p} />)}
        <AppliesToAll />
      </OfferSection>

      <OfferSection id="compare" title={COMPARE.title} lead={COMPARE.lead}>
        <div className="co-table-wrap" role="region" aria-label={PRICE_TABLE.region} tabIndex={0}>
          <table className="co-table">
            <caption>{PRICE_TABLE.caption}</caption>
            <thead>
              <tr><th scope="col">Service</th><th scope="col">Price</th><th scope="col">What it covers</th></tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <th scope="row"><Link to={r.to}>{r.name}</Link></th>
                  <td><span className="co-price">{r.price}</span>{r.unit && <><br /><span className="small muted">{r.unit}</span></>}</td>
                  <td>{r.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>{PRICE_TABLE.intro}</p>
        <ComparisonTable table={COMPARE.table} />
      </OfferSection>

      <OfferSection id="start" title={START_SECTION.title} lead={START_SECTION.lead}>
        <SoundsLikeYou items={START_SECTION.items} />
        <div className="co-actions">
          <LinkButton spec={START_SECTION.chooser} />
          <ContactCta cta={START_SECTION.ask} />
        </div>
      </OfferSection>

      <OfferSection id="moves" title={MOVES_SECTION.title} lead={MOVES_SECTION.lead}>
        <DeliverablesList items={MOVES_SECTION.items} />
      </OfferSection>

      <OfferSection id="payment" title={PAYMENT_SECTION.title} lead={PAYMENT_SECTION.lead}>
        <DeliverablesList items={PAYMENT_SECTION.items} />
      </OfferSection>

      <HowWeKnow />

      <OfferSection id="quote" title={QUOTE_SECTION.title} lead={QUOTE_SECTION.lead}>
        <ProcessTimeline steps={QUOTE_SECTION.steps} idPrefix="quote" label="Assessment quote steps" />
        <OutlineSample sample={QUOTE_SECTION.sample} />
      </OfferSection>

      <OfferSection id="pilot" title={PILOT_SECTION.title} lead={PILOT_SECTION.lead}>
        <ProcessTimeline steps={PILOT_SECTION.steps} idPrefix="pilot" label="API pilot steps" />
        <OutlineSample sample={PILOT_SECTION.sample} />
      </OfferSection>

      <OfferSection id="faq" title="Questions about pricing" lead="Short answers about prices, payment, scope and contracts. Where something is open, we say it is agreed in writing or ask you to ask us.">
        <FaqAccordion items={FAQ} />
        <CommonLine />
        <NotLegalAdvice />
      </OfferSection>

      <CtaBand {...CTA} />
    </HeadedRail>
  );
}
