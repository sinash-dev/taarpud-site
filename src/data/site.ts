import { siteConfig } from '../lib/siteConfig';

/** Custom domain without protocol, for example "example.com". Empty keeps GitHub Pages. */
export const CUSTOM_DOMAIN: string = '';

export const SITE = {
  name: 'Tarpud',
  /** canonical site URL; follows CUSTOM_DOMAIN (see src/lib/siteConfig.ts) */
  url: siteConfig(CUSTOM_DOMAIN).origin,
} as const;

/*
 * Owner settings. Every value may be empty; the site then degrades cleanly:
 * - CONTACT_EMAIL empty or a placeholder (ending in .example): calls to action are not shown.
 * - CUSTOM_DOMAIN empty: no CNAME file, the GitHub Pages URL stays canonical.
 */

/** Company or brand that runs the site. */
export const BRAND_NAME: string = 'Tarpud';
/** Address for enquiries. */
// TODO(owner): placeholder. Replace it once the business is registered and the domain and mailbox exist.
export const CONTACT_EMAIL: string = 'contact@your-domain.example';
/** Addresses under the reserved .example ending can never receive mail, so they count as not set. */
export const isPlaceholderEmail = (email: string) => /\.example$/i.test(email.trim());

export const CURRENCY = '€';

/** "€3,000" */
export const fmtEur = (n: number) => CURRENCY + n.toLocaleString('en-GB');
