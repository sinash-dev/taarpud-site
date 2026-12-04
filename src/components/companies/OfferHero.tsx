import { Link } from '../Link';
import { track } from '../../lib/track';
import { FactStrip } from './FactStrip';
import { AvailabilityBadge } from './Notes';
import { ContactCta, LinkButton, canContactFor } from './parts';
import { RichText } from './RichText';
import type { ContactConfig, HeroContent, LinkSpec } from './types';

/** The in-page or internal link as a solid primary button (used while there is no contact route). */
function PrimaryLink({ spec }: { spec: LinkSpec }) {
  const onClick = spec.event ? () => track(`cta-${spec.event}`) : undefined;
  if (spec.to.startsWith('#')) return <a href={spec.to} className="btn btn-primary" onClick={onClick}>{spec.label}</a>;
  return <Link to={spec.to} className="btn btn-primary" onClick={onClick}>{spec.label}</Link>;
}

/**
 * Page hero: the only h1. The primary contact CTA disappears when there is no contact route
 * (no form and no email). With a facts strip, the one solid button is the contact CTA when it exists,
 * otherwise the in-page link; without facts the in-page link is always the plain secondary button.
 */
export function OfferHero({ title, promise, subline, availability, primary, secondary, facts, factsNote, contact }: HeroContent & { contact?: ContactConfig }) {
  const showPrimary = !!primary && canContactFor(primary.subject, contact);
  const hasFacts = !!facts && facts.length >= 2;
  const solidSecondary = hasFacts && !showPrimary;
  return (
    <header className={hasFacts ? 'fc-hero fc-hero--facts' : 'fc-hero'}>
      {availability && <AvailabilityBadge availability={availability} />}
      <h1>{title}</h1>
      <RichText text={promise} className="fc-hero-promise" />
      {subline && <RichText text={subline} className="fc-hero-sub" />}
      {hasFacts && <FactStrip facts={facts} />}
      {hasFacts && factsNote && <RichText text={factsNote} className="fc-fstrip-note" />}
      {(showPrimary || secondary) && (
        <div className="co-actions fc-hero-actions">
          {showPrimary && primary && <ContactCta cta={primary} contact={contact} />}
          {secondary && (solidSecondary ? <PrimaryLink spec={secondary} /> : <LinkButton spec={secondary} />)}
        </div>
      )}
    </header>
  );
}
