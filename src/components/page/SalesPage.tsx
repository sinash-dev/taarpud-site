import type { ReactNode } from 'react';
import type { SprintPage } from '../../data/sprintTypes';
import { Cards } from './Cards';
import { ContactFooter } from './ContactFooter';
import { Extras } from './Extras';
import { Faq } from './Faq';
import { Opening } from './Opening';
import { PageNav } from './PageNav';
import { Pricing } from './Pricing';
import { Steps } from './Steps';
import { Table } from './Table';
import './page.css';

/**
 * The sales-page template (docs/blueprint-spec-v2.md): PageNav, Opening, Cards, Steps (+ figure), Extras, Table, Pricing, Faq, ContactFooter.
 * `figure` is the live demo, pinned in the Steps; the Opening has only the headline and a scroll cue. `extras` renders in the Extras section (page-specific blocks).
 */
export function SalesPage({ data, figure, extras }: { data: SprintPage; figure: ReactNode; extras?: ReactNode }) {
  return (
    <div className="bp">
      <PageNav />
      <main id="main">
        <Opening page={data} />
        <Cards page={data} />
        <Steps page={data} figure={figure} />
        <Extras page={data}>{extras}</Extras>
        <Table page={data} />
        <Pricing page={data} />
        <Faq page={data} />
      </main>
      <ContactFooter contact={{ ...data.contact, freeOffer: data.freeOffer }} status={data.status} />
    </div>
  );
}
