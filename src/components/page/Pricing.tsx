import { extProps } from './util';

export interface Price {
  label: string;
  value: string;
  main: boolean;
}

/** Dark pricing, left aligned: the price with its terms and button, beside it what is included and what is not. */
export function Pricing({ heading, intro, prices, terms, included, excluded, cta, note }: {
  heading: string;
  intro: string;
  prices: Price[];
  terms: string;
  included: { heading: string; items: string[] };
  excluded: { heading: string; items: string[] };
  cta: { label: string; href: string };
  note?: string;
}) {
  return (
    <section className="bp-pricing" id="pricing" data-tone="blue" aria-labelledby="bp-pricing">
      <div className="bp-wrap">
        <h2 id="bp-pricing" className="bp-h2">{heading}</h2>
        <p className="bp-intro bp-price-intro">{intro}</p>
        <div className="bp-price-grid">
          <div className="bp-price-main">
            {prices.filter((p) => p.main).map((p) => (
              <div key={p.label}>
                <p className="bp-price-label">{p.label}</p>
                <p className="bp-price-amount">{p.value}</p>
              </div>
            ))}
            <ul className="bp-price-extras">
              {prices.filter((p) => !p.main).map((p) => (
                <li key={p.label}>
                  <span>{p.label}</span>
                  <span className="bp-price-extra-amount">{p.value}</span>
                </li>
              ))}
            </ul>
            <p className="bp-price-terms">{terms}</p>
            <p><a className="bp-btn bp-btn-solid" href={cta.href} {...extProps(cta.href)}>{cta.label}<span aria-hidden="true">→</span></a></p>
            <p className="bp-disclaimer">{note}</p>
          </div>
          <div>
            <h3 className="bp-scope-h">{included.heading}</h3>
            <ul className="bp-scope-list">{included.items.map((t) => <li key={t}>{t}</li>)}</ul>
          </div>
          <div>
            <h3 className="bp-scope-h">{excluded.heading}</h3>
            <ul className="bp-scope-list bp-scope-out">{excluded.items.map((t) => <li key={t}>{t}</li>)}</ul>
          </div>
        </div>
      </div>
    </section>
  );
}
