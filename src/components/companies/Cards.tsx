import type { ReactNode } from 'react';
import { Icon } from './icons';
import { AvailabilityBadge, IllustrativeBadge } from './Notes';
import { ContactCta, LinkButton, canContactFor } from './parts';
import { RichText } from './RichText';
import type { ContactConfig, DeliverableItem, IconName, PriceCardContent, SituationItem, StoryContent } from './types';

const SITUATION_ICONS: IconName[] = ['chat', 'question', 'globe', 'layers'];

/** Three or four "this is us" situation cards. */
export function SoundsLikeYou({ items, heading }: { items: SituationItem[]; heading?: string }) {
  return (
    <div className="fc-sounds">
      {heading && <h3 className="fc-block-h">{heading}</h3>}
      <ul className="fc-sit-list">
        {items.map((s, n) => (
          <li key={s.id} className="card card-pad fc-sit">
            <span className="fc-tile"><Icon name={s.icon ?? SITUATION_ICONS[n % SITUATION_ICONS.length]} size={22} /></span>
            <p className="fc-sit-t">{s.title}</p>
            <RichText text={s.body} />
          </li>
        ))}
      </ul>
    </div>
  );
}

/** The fictional example told in short chapters. Always carries the illustrative badge. */
export function StoryCard({ story }: { story: StoryContent }) {
  return (
    <article className="card card-pad raised fc-story" aria-labelledby={`story-${story.id}-h`}>
      <IllustrativeBadge />
      <h3 id={`story-${story.id}-h`}>{story.title}</h3>
      <p className="fc-story-co"><strong>{story.company}</strong>{story.tagline && <span className="muted"> · {story.tagline}</span>}</p>
      {story.facts && story.facts.length > 0 && (
        <dl className="fc-facts">
          {story.facts.map((f) => (
            <div key={f.label}><dt>{f.label}</dt><dd>{f.value}</dd></div>
          ))}
        </dl>
      )}
      <ol className="fc-chapters">
        {story.chapters.map((c, n) => (
          <li key={c.id}>
            <span className="fc-chap-n" aria-hidden="true">{n + 1}</span>
            <div>
              <p className="fc-chap-l">{c.label}</p>
              <RichText text={c.body} />
            </div>
          </li>
        ))}
      </ol>
    </article>
  );
}

/** "What you get": each deliverable with an icon and a description. */
export function DeliverablesList({ items, links }: { items: DeliverableItem[]; links?: Record<string, { href: string; label: string }> }) {
  const fallback: IconName[] = ['file', 'table', 'check', 'route', 'shield', 'flag', 'book', 'calendar'];
  return (
    <ul className="fc-deliv">
      {items.map((d, n) => (
        <li key={d.id}>
          <span className="fc-tile"><Icon name={d.icon ?? fallback[n % fallback.length]} size={22} /></span>
          <div>
            <p className="fc-deliv-t">{d.title}</p>
            <RichText text={d.body} />
            {links?.[d.id] && <p className="fc-deliv-link"><a href={links[d.id].href}>{links[d.id].label}</a></p>}
          </div>
        </li>
      ))}
    </ul>
  );
}

/** One offer: name, price, what is included, and its call to action. */
export function PriceCard({ card, contact }: { card: PriceCardContent; contact?: ContactConfig }) {
  const showCta = !!card.cta && canContactFor(card.cta.subject, contact);
  return (
    <article className={`card card-pad fc-price${card.featured ? ' raised featured' : ''}`} aria-labelledby={`price-${card.id}-h`}>
      <div className="fc-price-top">
        {card.availability && <AvailabilityBadge availability={card.availability} />}
        <h3 id={`price-${card.id}-h`}>{card.name}</h3>
        {card.tagline && <RichText text={card.tagline} className="fc-price-tag" />}
      </div>
      <p className="fc-price-fig">
        {card.price ? (
          <>
            {card.pricePrefix && <span className="fc-price-pre">{card.pricePrefix} </span>}
            <span className="co-price">{card.price}</span>
            {card.unit && <span className="fc-price-unit"> {card.unit}</span>}
          </>
        ) : <span className="co-price">On request</span>}
      </p>
      {card.priceNote && <RichText text={card.priceNote} className="fc-price-note small muted" />}
      <ul className="fc-incl">
        {card.includes.map((t, n) => (
          <li key={n}><Icon name="check" size={18} /><RichText text={t} inline /></li>
        ))}
      </ul>
      {card.delivery && (
        <div className="fc-price-del">
          <p className="fc-price-del-l">How it is delivered</p>
          <RichText text={card.delivery} className="small" />
        </div>
      )}
      {(showCta || card.secondary) && (
        <div className="co-actions fc-price-actions">
          {showCta && card.cta && <ContactCta cta={card.cta} contact={contact} />}
          {card.secondary && <LinkButton spec={card.secondary} />}
        </div>
      )}
    </article>
  );
}

/** Lays out two or three `PriceCard`s side by side on wide screens. */
export function PriceGrid({ children }: { children: ReactNode }) {
  return <div className="fc-price-grid">{children}</div>;
}
