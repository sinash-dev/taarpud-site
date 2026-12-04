import { CONTACT_EMAIL, contactHref, FORM_URL, NEWSLETTER_URL } from '../data/site';
import { track } from '../lib/track';
import { Link } from './Link';

/**
 * Calls to action. Every click is counted as a cookieless GoatCounter event named `cta-<event>`
 * (for example `cta-trust-kit-classifier`); nothing the visitor typed is sent.
 */

/** A quiet card that points to one of the "For companies" pages. */
export function CtaCard({ title, body, to, label, event }: { title: string; body?: string; to: string; label: string; event: string }) {
  return (
    <aside className="card quiet cta-aside" aria-label={title}>
      <p className="cta-title"><strong>{title}</strong></p>
      {body && <p className="cta-body">{body}</p>}
      <Link to={to} className="btn btn-sm" onClick={() => track(`cta-${event}`)}>{label}</Link>
    </aside>
  );
}

/**
 * A button that opens the enquiry form, or an email when there is no form.
 * Renders nothing when neither FORM_URL nor CONTACT_EMAIL is set.
 */
export function ContactButton({ subject, label, event, primary = true, contact = { form: FORM_URL, email: CONTACT_EMAIL } }: { subject: string; label: string; event: string; primary?: boolean; contact?: { form: string; email: string } }) {
  const href = contactHref(subject, contact);
  if (!href) return null;
  const external = !href.startsWith('mailto:');
  return (
    <a href={href} className={primary ? 'btn btn-primary' : 'btn'} onClick={() => track(`cta-${event}`)}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
      {label}{external && <span className="sr-only"> (opens in a new tab)</span>}
    </a>
  );
}

/** Link to the monthly "What changed" digest. Renders nothing when NEWSLETTER_URL is empty. */
export function NewsletterLink({ event, label = 'Get the monthly "What changed" email' }: { event: string; label?: string }) {
  if (!NEWSLETTER_URL) return null;
  return (
    <a href={NEWSLETTER_URL} className="btn" target="_blank" rel="noopener noreferrer" onClick={() => track(`cta-${event}`)}>
      {label}<span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}
