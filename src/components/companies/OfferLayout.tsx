import type { ReactNode } from 'react';
import { Link } from '../Link';
import { track } from '../../lib/track';
import { MarginNote, WithMargin } from '../ui/MarginNote';
import { PageHeader } from '../ui/PageHeader';
import type { Fact } from '../ui/FactStrip';
import { HeadedRail } from './OfferPage';
import { AvailabilityBadge, NLA_DEFAULT } from './Notes';
import { ContactCta, LinkButton, canContactFor } from './parts';
import { RichText } from './RichText';
import type { ContactConfig, HeroContent, LinkSpec, TocItem } from './types';
import './offer.css';

/** The in-page or internal link as the one solid button (used while there is no contact route). */
function PrimaryLink({ spec }: { spec: LinkSpec }) {
  const onClick = spec.event ? () => track(`cta-${spec.event}`) : undefined;
  if (spec.to.startsWith('#')) return <a href={spec.to} className="btn btn-primary" onClick={onClick}>{spec.label}</a>;
  return <Link to={spec.to} className="btn btn-primary" onClick={onClick}>{spec.label}</Link>;
}

/**
 * The top of an offer page (spec 4.7, layout 4): crumbs, the one h1, the promise, the fact strip with the status as a
 * label, the price sentences as the note, and the actions. The contact action appears only when a contact route exists;
 * without one the secondary link is the single solid button (when there is a fact strip; without one it stays plain).
 */
export function OfferHeader({ trail, hero, contact, extra = [] }: { trail: { to?: string; label: string }[]; hero: HeroContent; contact?: ContactConfig; extra?: LinkSpec[] }) {
  const { title, promise, subline, availability, primary, secondary, facts, factsNote } = hero;
  const showPrimary = !!primary && canContactFor(primary.subject, contact);
  const list: Fact[] | undefined = facts?.map((f) => (f.label === 'Status' && availability ? { ...f, value: <AvailabilityBadge availability={availability} /> } : f));
  const hasFacts = (list?.length ?? 0) >= 2; // as OfferHero: without a fact strip the in-page link stays a plain button
  const hasActions = showPrimary || !!secondary || extra.length > 0;
  return (
    <PageHeader
      trail={trail}
      title={title}
      lead={<><RichText text={promise} />{subline && <RichText text={subline} className="fc-hero-sub" />}</>}
      facts={list}
      note={factsNote ? <RichText text={factsNote} /> : undefined}
      actions={hasActions ? (
        <>
          {showPrimary && primary && <ContactCta cta={primary} contact={contact} />}
          {secondary && (showPrimary || !hasFacts ? <LinkButton spec={secondary} /> : <PrimaryLink spec={secondary} />)}
          {extra.map((l) => <LinkButton key={l.to} spec={l} />)}
        </>
      ) : undefined}
    />
  );
}

export type OfferPath = '/services/assessment' | '/trust-kit' | '/api';

/** The three offers, for the margin note "The other offers". Status words are the shared labels. */
const OFFERS: { to: OfferPath; name: string; now: boolean }[] = [
  { to: '/services/assessment', name: 'Cross-market assessment', now: true },
  { to: '/trust-kit', name: 'AI Trust Kit', now: false },
  { to: '/api', name: 'Obligation Graph API', now: false },
];

export function OtherOffersNote({ current }: { current: OfferPath }) {
  return (
    <div className="fc-note-other">
      <MarginNote title="The other offers">
        <ul className="fc-note-list">
          {OFFERS.filter((o) => o.to !== current).map((o) => (
            <li key={o.to}><Link to={o.to}>{o.name}</Link>, {o.now ? 'Available now' : 'Early access'}</li>
          ))}
        </ul>
        <p><Link to="/pricing">Compare all three</Link></p>
      </MarginNote>
    </div>
  );
}

/**
 * Shell of an offer page: the header across the page, then the contents rail, the sections in the middle column and
 * the margin notes in the right column from 1200 px. On narrower screens the notes sit before the first section, and
 * the note about the other offers moves behind the last one. Sections are numbered by a CSS counter, so a section that is
 * added later (for example "How we know") renumbers the rest without a code change. Put each section in an `OfferSection`.
 */
export function OfferLayout({ header, toc, current, children }: { header: ReactNode; toc: TocItem[]; current: OfferPath; children: ReactNode }) {
  const notes = (
    <>
      <div className="fc-note-nla"><MarginNote title="Not legal advice">{NLA_DEFAULT}</MarginNote></div>
      <OtherOffersNote current={current} />
    </>
  );
  return (
    <HeadedRail header={header} toc={toc} className="fc-offer fc-page" bodyClassName="fc-wrap fc-offer-body">
      <WithMargin notes={notes} className="fc-offer-margin">{children}</WithMargin>
    </HeadedRail>
  );
}
