import { BRAND_NAME, CONTACT_EMAIL, isPlaceholderEmail, FORM_PROCESSOR, FORM_URL, NEWSLETTER_PROCESSOR, NEWSLETTER_URL, SITE, contactHref } from './site';

/** Text for the About page that depends on the owner settings in site.ts. Pure, so it can be tested. */

/** "Who runs this site": names the brand when set, never invents one. */
export function whoRuns(brand: string = BRAND_NAME): string {
  return brand
    ? `${brand} runs this site and keeps it up to date. It also offers the services described under For companies.`
    : 'The site’s author runs it and keeps it up to date.';
}

/** Where to send a correction: the enquiry route when there is one, otherwise the GitHub issues. */
export function correctionLink(cfg: { form: string; email: string; repo: string } = { form: FORM_URL, email: CONTACT_EMAIL, repo: SITE.repo }): { href: string; label: string } {
  const c = contactHref('Correction', cfg);
  return c ? { href: c, label: cfg.form ? 'Use the enquiry form' : 'Send an email' } : { href: `${cfg.repo}/issues/new?template=content-error.md`, label: 'Open an issue on GitHub' };
}

export interface PrivacyCfg { form: string; email: string; newsletter: string; formProcessor: string; newsletterProcessor: string }
const DEFAULT_PRIVACY: PrivacyCfg = { form: FORM_URL, email: CONTACT_EMAIL, newsletter: NEWSLETTER_URL, formProcessor: FORM_PROCESSOR, newsletterProcessor: NEWSLETTER_PROCESSOR };

/** Privacy points about enquiries and the newsletter. Empty when the site has neither. */
export function contactPrivacy(c: PrivacyCfg = DEFAULT_PRIVACY): string[] {
  const out: string[] = [];
  if (c.form) {
    out.push(`The enquiry form is run by ${c.formProcessor || 'a service chosen by the operator, to be named before it goes live'}. What you type into it goes to that service and to the operator, not to this site.`);
  }
  if (c.email && !isPlaceholderEmail(c.email)) out.push('If you write by email, your address and message reach the operator’s mailbox.');
  if (c.newsletter) {
    out.push(`The monthly “What changed” email is run by ${c.newsletterProcessor || 'a service chosen by the operator, to be named before it goes live'}. You give your email address to that service only if you sign up, and you can leave at any time.`);
  }
  return out;
}
