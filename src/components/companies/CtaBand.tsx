import { NewsletterLink } from '../Cta';
import { NEWSLETTER_URL } from '../../data/site';
import { ContactCta, LinkButton, canContactFor } from './parts';
import { RichText } from './RichText';
import type { ContactConfig, LinkSpec, Rich } from './types';

/** Shown instead of the body while neither FORM_URL nor CONTACT_EMAIL is set, so the page never asks for a message nobody can send. */
export const NO_CONTACT_NOTE = 'Our contact link is not open yet. Until it is, these pages help you prepare.';

/**
 * The closing call to action. With a contact route (form or email) it shows the contact button and,
 * when set, the newsletter link. Without one it shows the `fallback` internal links as plain buttons
 * instead, so the band never looks broken. `contact` (form and email, replacing the site settings) and `showNewsletter` can be passed in for tests.
 */
export function CtaBand({ id = 'cta', title, body, subject, label, event, fallback = [], as: Heading = 'h2', contact, showNewsletter = !!NEWSLETTER_URL }: {
  id?: string; title: string; body?: Rich; subject: string; label: string; event: string;
  fallback?: LinkSpec[]; as?: 'h2' | 'h3'; contact?: ContactConfig; showNewsletter?: boolean;
}) {
  const can = canContactFor(subject, contact);
  return (
    <section id={id} className="card card-pad raised fc-band" aria-labelledby={`${id}-h`} data-contact={contact ? 'yes' : 'no'}>
      <Heading id={`${id}-h`}>{title}</Heading>
      {can ? body && <RichText text={body} /> : <p className="fc-band-note">{NO_CONTACT_NOTE}</p>}
      {(can || fallback.length > 0 || (showNewsletter && !!NEWSLETTER_URL)) && <div className="co-actions">
        {can ? (
          <>
            <ContactCta cta={{ subject, label, event }} contact={contact} />
            {showNewsletter && <NewsletterLink event={`${event}-newsletter`} />}
          </>
        ) : (
          <>
            {fallback.map((f) => <LinkButton key={f.to + f.label} spec={f} />)}
            {showNewsletter && <NewsletterLink event={`${event}-newsletter`} />}
          </>
        )}
      </div>}
    </section>
  );
}
