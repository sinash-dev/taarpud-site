import type { SprintPage } from './sprintTypes';
import { CONTACT, DELIVERABLES, FAQ, HERO, PRICING, PROBLEM, PROCESS, STAGE } from './home';
import { OBSERVATORY_URL, PRICES, fmtEur } from './site';

/** The De-Scoping Sprint sales page, in the shared SprintPage shape. All copy comes from ./home; prices come from PRICES. */
export const DESCOPE: SprintPage = {
  route: '/de-scoping-sprint',
  eyebrow: '1-week sprint · For teams with a high-risk AI system',
  title: '1-Week High-Risk De-Scoping Sprint',
  opening: { muted: '1-Week High-Risk De-Scoping Sprint', white: HERO.h1 },
  lead: HERO.lead,
  proof: [`${fmtEur(PRICES.descopeFounding)} ${HERO.proof[0]}`, HERO.proof[1], HERO.proof[2]],
  freeOffer: { label: HERO.cta, note: '' },
  problem: {
    kicker: PROBLEM.kicker,
    heading: PROBLEM.title,
    body: PROBLEM.statement,
    points: PROBLEM.points.map((p) => ({ title: p.title, body: p.text })),
  },
  example: {
    kicker: STAGE.kicker,
    heading: STAGE.title,
    intro: STAGE.caption,
    lab: { href: OBSERVATORY_URL, label: `${HERO.secondary} ↗` },
  },
  process: {
    kicker: PROCESS.kicker,
    heading: PROCESS.title,
    steps: PROCESS.steps.map((s) => ({ marker: s.day, title: s.title, body: s.text })),
  },
  deliverables: {
    kicker: DELIVERABLES.kicker,
    heading: DELIVERABLES.title,
    items: DELIVERABLES.items.map((d) => ({ title: d.title, body: d.text })),
  },
  pricing: {
    kicker: PRICING.kicker,
    heading: PRICING.title,
    primary: { amount: PRICES.descopeFounding, label: `${PRICING.founding}, ${PRICING.per}`, was: PRICES.descopeStandard },
    extras: [{ amount: PRICES.descopeAdditional, label: PRICING.additionalLabel }],
    terms: PRICING.terms,
    included: PRICING.included,
    excluded: PRICING.out,
  },
  faq: { kicker: FAQ.kicker, heading: FAQ.title, items: FAQ.items },
  contact: { heading: CONTACT.title, body: CONTACT.text },
};
