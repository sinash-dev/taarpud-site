import { ContactButton } from '../Cta';
import { Link } from '../Link';
import { contactHref } from '../../data/site';
import { track } from '../../lib/track';
import type { ContactConfig, CtaSpec, LinkSpec } from './types';

/** Internal path or in-page anchor as a plain `.btn` (never primary). */
export function LinkButton({ spec }: { spec: LinkSpec }) {
  const onClick = spec.event ? () => track(`cta-${spec.event}`) : undefined;
  if (spec.to.startsWith('#')) return <a href={spec.to} className="btn" onClick={onClick}>{spec.label}</a>;
  return <Link to={spec.to} className="btn" onClick={onClick}>{spec.label}</Link>;
}

/** True when a contact CTA would render something. `contact` replaces the site settings (tests). */
export function canContactFor(subject: string, contact?: ContactConfig): boolean {
  return contactHref(subject, contact) !== null;
}

/** Primary contact button, or nothing when there is no contact route. */
export function ContactCta({ cta, contact }: { cta: CtaSpec; contact?: ContactConfig }) {
  if (!canContactFor(cta.subject, contact)) return null;
  return <ContactButton subject={cta.subject} label={cta.label} event={cta.event} contact={contact} />;
}
