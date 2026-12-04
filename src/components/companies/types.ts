/**
 * Content types for the "For companies" pages. Page agents keep every word of copy in plain .ts data
 * files typed with these, so no JSX appears in data.
 *
 * Any field typed `Rich` may use the small safe inline format understood by `RichText`:
 *   - blank line between paragraphs
 *   - lines starting with "- " form a bullet list
 *   - **bold**, `code`
 *   - [label](/internal/path), [label](#anchor), [label](https://external.example)
 */
export type Rich = string;

export type Availability = 'now' | 'early';
export type Who = 'you' | 'us' | 'together';

export type IconName =
  | 'person' | 'building' | 'together' | 'clock' | 'output' | 'clipboard' | 'file' | 'table' | 'chart'
  | 'shield' | 'search' | 'check' | 'chevron' | 'link' | 'alert' | 'globe' | 'layers' | 'mail' | 'calendar'
  | 'route' | 'flag' | 'key' | 'chat' | 'question' | 'box' | 'book' | 'refresh' | 'lock' | 'window' | 'info'
  | 'arrow' | 'back' | 'external' | 'close' | 'menu' | 'sun' | 'moon' | 'plus' | 'minus' | 'chevronRight' | 'cross' | 'sort' | 'sortUp'
  | 'sortDown' | 'swap' | 'partial' | 'circle' | 'star';

/** Where contact CTAs go: the form if set, else mailto. Defaults to the site settings; pass it only in tests. */
export interface ContactConfig { form: string; email: string }

export interface TocItem { id: string; label: string }

/** A contact call to action. `subject` is the per-offer mail subject; `event` is `<page>-<purpose>` (the `cta-` prefix is added for you). */
export interface CtaSpec { subject: string; label: string; event: string }

/** An internal link ("/pricing", "/pricing#faq") or in-page anchor ("#process") rendered as a plain button. */
export interface LinkSpec { label: string; to: string; event?: string }

/** One deciding fact for the hero strip, for example status, price or typical time. */
export interface HeroFact { label: string; value: string; note?: string }

export interface HeroContent {
  title: string;
  /** The one-sentence promise, shown as the lead paragraph. */
  promise: Rich;
  /** Optional smaller line under the promise. */
  subline?: Rich;
  availability?: Availability;
  primary?: CtaSpec;
  secondary?: LinkSpec;
  /** Two to four deciding facts, shown as a strip under the promise. Omit for no strip. */
  facts?: HeroFact[];
  /** One short line directly under the strip (founding-price and VAT sentences). */
  factsNote?: Rich;
}

export interface SituationItem { id: string; title: string; body: Rich; icon?: IconName }

export interface StoryChapter { id: string; label: string; body: Rich }
export interface StoryContent {
  id: string;
  title: string;
  /** Fictional company name, for example "Brightpath Talent AI". */
  company: string;
  tagline?: string;
  facts?: { label: string; value: string }[];
  chapters: StoryChapter[];
}

export interface ProcessStep {
  id: string;
  title: string;
  who: Who;
  /** What happens in this step. */
  what: Rich;
  /** What the company must prepare or provide. */
  prepare: Rich;
  /** Typical duration, for example "30 minutes" or "2 to 4 working days". */
  duration: string;
  /** What comes out of the step. */
  output: Rich;
  /** Optional longer detail, shown with the rest when the step is expanded. */
  details?: Rich;
}

export interface DeliverableItem { id: string; title: string; body: Rich; icon?: IconName }

export interface ComparisonRow { id?: string; label: string; cells: Rich[] }
export interface ComparisonContent {
  /** Visible caption, also the accessible name of the table. */
  caption: string;
  /** One heading per cell column (the row label column has no heading text). */
  columns: string[];
  rows: ComparisonRow[];
  /** Index into `columns` of the recommended or featured column. */
  highlightColumn?: number;
  /** Text for the empty top-left header cell, default "Compare". */
  cornerLabel?: string;
}

export interface PriceCardContent {
  id: string;
  name: string;
  tagline?: Rich;
  /** Already formatted by the page, for example fmtEur(ASSESSMENT_PRICE_FROM). Omit for "on request". */
  price?: string;
  /** Word before the price, for example "from". */
  pricePrefix?: string;
  /** Unit after the price, for example "one-off" or "per month". */
  unit?: string;
  /** Short line under the price (founding price note, VAT note). */
  priceNote?: Rich;
  availability?: Availability;
  includes: Rich[];
  delivery?: Rich;
  featured?: boolean;
  cta?: CtaSpec;
  secondary?: LinkSpec;
}

export interface FaqItem { id: string; q: string; a: Rich; category: string }
