import type { SprintPage } from '../../data/sprintTypes';
import { ctaHref, fmtEur } from '../../data/site';
import { extProps, splitFirstSentence } from './util';

/** White pricing section: two-tone statement, the big price row, included/excluded hairline lists, the free-offer CTA. */
export function Pricing({ page }: { page: SprintPage }) {
  const { pricing, freeOffer } = page;
  const [first, rest] = splitFirstSentence(pricing.heading);
  const href = ctaHref();
  return (
    <section className="bp-pricing" id="pricing" data-tone="white" aria-labelledby="bp-pricing">
      <div className="bp-wrap">
        <p className="bp-kicker bp-center">{pricing.kicker}</p>
        <h2 id="bp-pricing" className="bp-statement bp-center">
          {rest ? (
            <>
              <span className="bp-muted-ink">{first}</span>{' '}
              <span className="bp-ink">{rest}</span>
            </>
          ) : (
            <span className="bp-ink">{first}</span>
          )}
        </h2>

        <div className="bp-price-row">
          <div className="bp-price">
            <p className="bp-price-label">{pricing.primary.label}</p>
            <p className="bp-price-amount">
              {fmtEur(pricing.primary.amount)}
              {pricing.primary.was != null && (
                <span className="bp-price-was"><span className="sr-only">was </span>{fmtEur(pricing.primary.was)}</span>
              )}
            </p>
            <p className="bp-price-note">fixed price, excl. VAT</p>
          </div>
          {pricing.extras.length > 0 && (
            <ul className="bp-price-extras">
              {pricing.extras.map((e) => (
                <li key={e.label}>
                  <span className="bp-price-extra-amount">{fmtEur(e.amount)}{e.suffix && <small> {e.suffix}</small>}</span>
                  <span>{e.label}</span>
                </li>
              ))}
            </ul>
          )}
          {pricing.terms.length > 0 && (
            <ul className="bp-price-terms">
              {pricing.terms.map((t) => <li key={t}>{t}</li>)}
            </ul>
          )}
        </div>

        <div className="bp-scope">
          <div>
            <h3 className="bp-scope-h">Included</h3>
            <ul className="bp-scope-list">{pricing.included.map((t) => <li key={t}>{t}</li>)}</ul>
          </div>
          <div>
            <h3 className="bp-scope-h">Explicitly out of scope</h3>
            <ul className="bp-scope-list bp-scope-out">{pricing.excluded.map((t) => <li key={t}>{t}</li>)}</ul>
          </div>
        </div>

        <div className="bp-pricing-cta">
          <a className="bp-btn bp-btn-blue" href={href} {...extProps(href)}>{freeOffer.label}<span aria-hidden="true">→</span></a>
          <p className="bp-disclaimer">Engineering governance analysis, not legal advice. We work alongside your counsel.</p>
        </div>
      </div>
    </section>
  );
}
