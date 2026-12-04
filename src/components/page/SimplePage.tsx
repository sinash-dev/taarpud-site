import type { ReactNode } from 'react';
import { ContactFooter, type ContactCopy } from './ContactFooter';
import { PageNav } from './PageNav';
import './page.css';

/** Default footer copy for pages without their own (Legal, 404). The pitch line is the hub's, verbatim. */
const SIMPLE_CONTACT: ContactCopy = {
  heading: 'Consultants get paid to add AI compliance. We get paid to delete it.',
  body: 'Start with a free scope check.',
  freeOffer: { label: 'Book a free scope check' },
};

/** Legal and 404: the same top bar and contact footer around plain white content. Put the page's own h1 inside `children`. */
export function SimplePage({ children, contact = SIMPLE_CONTACT }: { children: ReactNode; contact?: ContactCopy }) {
  return (
    <div className="bp bp-simple">
      <PageNav />
      <main id="main" data-tone="white" className="bp-simple-main">{children}</main>
      <ContactFooter contact={contact} />
    </div>
  );
}
