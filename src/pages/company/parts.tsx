import type { ReactNode } from 'react';
import { ContactButton, NewsletterLink } from '../../components/Cta';
import { Breadcrumbs } from '../../components/Nav';
import { contactHref, NEWSLETTER_URL } from '../../data/site';

/** Layout shared by the four "For companies" pages. */
export function CompanyPage({ title, lead, trail, children }: { title: string; lead: string; trail: { to?: string; label: string }[]; children: ReactNode }) {
  return (
    <div className="wrap" style={{ padding: '30px 0 44px' }}>
      <div className="narrow stack company">
        <Breadcrumbs trail={trail} />
        <h1>{title}</h1>
        <p className="lead">{lead}</p>
        {children}
      </div>
    </div>
  );
}

/**
 * The call to action at the end of a page. Shows the enquiry button when there is a form or an email.
 * Without either, the block is hidden (only the newsletter link remains if its URL is set).
 * `canContact` and `showNewsletter` can be passed in for tests.
 */
export function Enquire({ subject, label, event, note, canContact = contactHref(subject) !== null, showNewsletter = !!NEWSLETTER_URL }: {
  subject: string; label: string; event: string; note?: string; canContact?: boolean; showNewsletter?: boolean;
}) {
  if (!canContact && !showNewsletter) return null;
  return (
    <section className="card card-pad raised stack" aria-labelledby={`${event}-h`}>
      <h2 id={`${event}-h`}>{canContact ? 'Get in touch' : 'Stay informed'}</h2>
      {note && <p>{note}</p>}
      {canContact ? (
        <div className="co-actions">
          <ContactButton subject={subject} label={label} event={event} />
          {showNewsletter && <NewsletterLink event={`${event}-newsletter`} />}
        </div>
      ) : (
        <div className="co-actions"><NewsletterLink event={`${event}-newsletter`} /></div>
      )}
    </section>
  );
}

/** Reminder placed once on each page that describes a service. */
export function NotLegalAdvice() {
  return <p className="small muted">This is general information, not legal advice. Where you need a legal opinion, ask a qualified lawyer.</p>;
}
