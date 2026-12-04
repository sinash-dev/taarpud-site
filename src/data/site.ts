/**
 * Single business config for the Taarpud site. Edit here; every page reads from this file.
 * Every placeholder is marked `TODO: replace before launch`.
 */
import { siteConfig } from '../lib/siteConfig';

export const COMPANY_NAME = 'Taarpud';

/** Custom domain without protocol, e.g. "taarpud.eu". Empty keeps GitHub Pages. */
// TODO: replace before launch
export const CUSTOM_DOMAIN: string = '';

export const SITE = {
  name: COMPANY_NAME,
  /** canonical site URL; follows CUSTOM_DOMAIN (see src/lib/siteConfig.ts) */
  url: siteConfig(CUSTOM_DOMAIN).origin,
} as const;

/** Cal.com (or similar) booking link. Empty falls back to the e-mail link. */
// TODO: replace before launch
export const BOOKING_URL: string = '';

/** Address for enquiries. */
// TODO: replace before launch
export const CONTACT_EMAIL: string = 'hello@taarpud.example';
/** Addresses under the reserved .example ending can never receive mail, so they count as not set. */
export const isPlaceholderEmail = (email: string) => /\.example$/i.test(email.trim());

// TODO: replace before launch
export const LINKEDIN_URL: string = '';

/** The free open lab (AI Risk Explorer). */
export const OBSERVATORY_URL = 'https://sinash-dev.github.io/ai-risk-observatory/';
/** observatoryLink('model/cv/') -> 'https://…/ai-risk-observatory/model/cv/' */
export const observatoryLink = (path = '') => OBSERVATORY_URL + path.replace(/^\/+/, '');

/** Legal notice (Impressum, section 5 DDG). All values are placeholders until the company is registered. */
export const IMPRESSUM = {
  // TODO: replace before launch
  legalName: 'Taarpud [legal name]',
  // TODO: replace before launch
  legalForm: '[legal form, e.g. UG (haftungsbeschränkt) or GmbH]',
  // TODO: replace before launch
  representative: '[managing director]',
  // TODO: replace before launch
  street: '[street and number]',
  // TODO: replace before launch
  postalCode: '[postal code]',
  // TODO: replace before launch
  city: '[city]',
  country: 'Germany',
  // TODO: replace before launch
  email: CONTACT_EMAIL,
  // TODO: replace before launch
  phone: '[phone]',
  // TODO: replace before launch
  vatId: '[VAT ID, if any]',
  // TODO: replace before launch
  registerCourt: '[register court]',
  // TODO: replace before launch
  registerNumber: '[register number]',
  // TODO: replace before launch
  responsibleForContent: '[name and address]',
};

export const PRIVACY = {
  // TODO: replace before launch
  controller: 'Taarpud [legal name]',
  lastUpdated: '2026-12-04',
  host: 'GitHub Pages (GitHub, Inc., USA)',
};

/** Prices in EUR, excluding VAT. */
export const PRICES = {
  descopeFounding: 3500,
  descopeStandard: 4500,
  descopeAdditional: 2000,
  dealPack: 3000,
  keepCurrentMonthly: 199,
  crashFounding: 3500,
  crashStandard: 4500,
  crashRetest: 1000,
  shadowUpTo500: 5000,
  shadow500to2000: 8500,
} as const;

export const CURRENCY = '€';
/** "€3,500" */
export const fmtEur = (n: number) => CURRENCY + n.toLocaleString('en-GB');

/** Where calls to action point: booking link, else mailto, else the #contact section. */
export function ctaHref(): string {
  if (BOOKING_URL) return BOOKING_URL;
  if (CONTACT_EMAIL && !isPlaceholderEmail(CONTACT_EMAIL)) return `mailto:${CONTACT_EMAIL}`;
  return '#contact';
}

/** Founder block on the home page. The name renders only when set. */
// TODO: replace before launch
export const FOUNDER = { name: '', role: 'Founder, Taarpud', linkedin: '' };
