import { siteConfig } from '../lib/siteConfig';

/** Custom domain without protocol, for example "example.com". Empty keeps GitHub Pages. */
export const CUSTOM_DOMAIN: string = '';

export const SITE = {
  name: 'AI Risk Explorer',
  /** content review date, shown in footer and guides */
  reviewed: '2026-11-07',
  repo: 'https://github.com/sinash-dev/ai-risk-observatory',
  /** canonical site URL; follows CUSTOM_DOMAIN (see src/lib/siteConfig.ts) */
  url: siteConfig(CUSTOM_DOMAIN).origin,
} as const;

/** "6 Nov 2026" */
export const fmtDate = (iso: string) => new Date(iso + 'T12:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

/*
 * Owner settings. Every value may be empty; the site then degrades cleanly:
 * - BRAND_NAME empty: no "by …" line anywhere.
 * - FORM_URL empty: calls to action use mailto:CONTACT_EMAIL.
 * - FORM_URL empty and CONTACT_EMAIL empty or a placeholder (ending in .example): calls to action are not shown.
 * - NEWSLETTER_URL empty: no newsletter sign-up is shown.
 * - CUSTOM_DOMAIN empty: no CNAME file, the GitHub Pages URL stays canonical.
 */

/** Company or brand that runs the site, shown as "by BRAND_NAME". */
export const BRAND_NAME: string = 'Tarpud';
/** Brand website (https://…). Optional; the brand name links to it when set. */
export const BRAND_URL: string = '';
/** Address for enquiries. Used when FORM_URL is empty. */
// TODO(owner): placeholder. Replace it once the business is registered and the domain and mailbox exist.
export const CONTACT_EMAIL: string = 'contact@your-domain.example';
/** Addresses under the reserved .example ending can never receive mail, so they count as not set. */
export const isPlaceholderEmail = (email: string) => /\.example$/i.test(email.trim());
/** Enquiry form at an EU-hosted form service chosen by the operator (https://…). */
export const FORM_URL: string = '';
/** Sign-up page for the monthly "What changed" digest (https://…). */
export const NEWSLETTER_URL: string = '';
/** Name of the form service chosen by the operator. Shown on the privacy text when set; never invent one. */
export const FORM_PROCESSOR: string = '';
/** Name of the newsletter service chosen by the operator. Shown on the privacy text when set. */
export const NEWSLETTER_PROCESSOR: string = '';

/*
 * For companies: prices and operational statements. The pages read them from here, so edit them here only.
 * Owner: please confirm every value. The wording is deliberately cautious.
 */
export const ASSESSMENT_PRICE_FROM = 3000;
export const TRUSTKIT_PACK_PRICE = 1500;
export const TRUSTKIT_MONTHLY_PRICE = 199;
export const API_PILOT_PRICE_FROM = 5000;
export const API_ANNUAL_RANGE = '10,000–30,000';
export const CURRENCY = '€';
export const FOUNDING_PRICE_NOTE = "Founding prices for early customers; we'll confirm validity when you get in touch";
export const ASSESSMENT_TYPICAL_DURATION = 'typically 2–3 weeks from intake to report, depending on the number of systems';
export const RESPONSE_TIME_NOTE = 'we usually reply within two working days';
export const DATA_HOSTING_NOTE = 'EU hosting is planned for general availability; during early access we agree data handling with you in writing';
export const NDA_NOTE = "we're happy to sign a mutual NDA before you share details";
export const PAYMENT_NOTE = 'invoiced in euros; payment terms agreed in writing';
export const VAT_NOTE = 'prices exclude VAT';

/** Founding prices in euro, shown on /pricing. null means "on request". */
export const PRICING = {
  currency: 'EUR',
  assessmentFrom: ASSESSMENT_PRICE_FROM,
  trustKitReadinessFrom: TRUSTKIT_PACK_PRICE,
  trustKitKeepCurrentMonthly: TRUSTKIT_MONTHLY_PRICE,
  api: null,
} as const;

/** "€3,000" */
export const fmtEur = (n: number) => CURRENCY + n.toLocaleString('en-GB');

/**
 * Where a call to action should go: the form if there is one, otherwise an email with a subject.
 * Returns null when neither is set, so callers render nothing.
 */
export function contactHref(subject: string, cfg: { form: string; email: string } = { form: FORM_URL, email: CONTACT_EMAIL }): string | null {
  if (cfg.form) return cfg.form;
  if (cfg.email && !isPlaceholderEmail(cfg.email)) return `mailto:${cfg.email}?subject=${encodeURIComponent(subject)}`;
  return null;
}
