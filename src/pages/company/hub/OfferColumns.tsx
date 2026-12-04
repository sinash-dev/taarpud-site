import { AvailabilityBadge } from '../../../components/companies';
import { Link } from '../../../components/Link';
import { track } from '../../../lib/track';
import { APPLIES_TO_ALL, APPLIES_TO_ALL_LABEL, OFFERS, OFFER_COLUMNS } from '../../../data/companies/hub';

/**
 * The three offers as equal columns: name, for whom, status, price from, three inclusions and the link.
 * Every value comes from `data/companies/hub.ts`. The shared price sentences follow as one line.
 */
export function OfferColumns() {
  return (
    <>
      <ul className="fp-hub-cols">
        {OFFER_COLUMNS.map((c) => {
          const o = OFFERS[c.id];
          return (
            <li key={c.id} className="fp-hub-col">
              <h3 className="fp-hub-col-name">{o.name}</h3>
              <p className="fp-hub-col-for">{c.forWhom}</p>
              <p className="fp-hub-col-status"><AvailabilityBadge availability={o.availability} /></p>
              <p className="fp-hub-col-price">
                <span className="co-price">{c.price.value}</span>
                {c.price.unit && <span className="fp-hub-col-unit"> {c.price.unit}</span>}
              </p>
              <ul className="fp-hub-col-incl">
                {c.includes.map((t) => <li key={t}>{t}</li>)}
              </ul>
              {c.price.note && <p className="fp-hub-col-note">{c.price.note}</p>}
              <p className="fp-hub-col-link">
                <Link to={o.to} onClick={() => track(`cta-hub-offers-${o.id}`)}>{o.linkLabel}</Link>
              </p>
            </li>
          );
        })}
      </ul>
      <p className="fp-hub-applies"><strong>{APPLIES_TO_ALL_LABEL}.</strong> {APPLIES_TO_ALL}</p>
    </>
  );
}
