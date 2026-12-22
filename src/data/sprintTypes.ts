/** Content shape for the three quiet sprint sub-pages rendered by <SalesPage />. */
export interface SprintPage {
  route: string;                 // '/crash-test'
  eyebrow: string;               // mono line above H1, e.g. '1-week sprint · For engineering leads shipping AI agents'
  title: string;                 // page title (document title, nav); the on-page h1 is `opening`
  /** two-tone h1 of the Opening: a muted line, then the full-white line */
  opening: { muted: string; white: string };
  lead: string;
  proof: string[];               // micro-proof bar items, joined by hairline separators
  freeOffer: { label: string; note: string }; // e.g. 'Book a free 30-min threat review'
  /** first phrase of the status line in the contact footer; replaces the shared first phrase of HUB_STATUS on this page only */
  status?: string;
  problem: { kicker: string; heading: string; body: string[]; points: { title: string; body: string }[] };
  example: { kicker: string; heading: string; intro: string; note?: string; lab?: { href: string; label: string } };
  process: { kicker: string; heading: string; steps: { marker: string; title: string; body: string }[] };
  deliverables: { kicker: string; heading: string; items: { title: string; body: string }[] };
  pricing: { kicker: string; heading: string; primary: { amount: number; label: string; was?: number }; extras: { amount: number; label: string; suffix?: string }[]; terms: string[]; included: string[]; excluded: string[] };
  faq: { kicker: string; heading: string; items: { q: string; a: string }[] };
  contact: { heading: string; body: string };
}
