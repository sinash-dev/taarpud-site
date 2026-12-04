import { describe, expect, it } from 'vitest';
import { siteConfig } from '../../lib/siteConfig';
import { contactHref, CUSTOM_DOMAIN, fmtEur, PRICING, SITE } from '../site';

describe('contactHref', () => {
  it('prefers the form', () => {
    expect(contactHref('Assessment', { form: 'https://forms.example/x', email: 'a@b.c' })).toBe('https://forms.example/x');
  });
  it('falls back to mailto with an encoded subject', () => {
    expect(contactHref('AI Trust Kit & API', { form: '', email: 'a@b.c' })).toBe('mailto:a@b.c?subject=AI%20Trust%20Kit%20%26%20API');
  });
  it('returns null when nothing is set', () => {
    expect(contactHref('x', { form: '', email: '' })).toBeNull();
  });
});

describe('placeholder email', () => {
  it('counts as not set, so no dead address goes live', () => {
    expect(contactHref('x', { form: '', email: 'contact@your-domain.example' })).toBeNull();
    expect(contactHref('x', { form: '', email: 'Contact@Your-Domain.EXAMPLE ' })).toBeNull();
  });
  it('does not block real addresses or the form', () => {
    expect(contactHref('x', { form: '', email: 'a@example.org' })).toBe('mailto:a@example.org?subject=x');
    expect(contactHref('x', { form: 'https://f.org/x', email: 'contact@your-domain.example' })).toBe('https://f.org/x');
  });
});

describe('SITE.url', () => {
  it('stays the GitHub Pages address while CUSTOM_DOMAIN is empty', () => {
    expect(CUSTOM_DOMAIN).toBe('');
    expect(SITE.url).toBe('https://sinash-dev.github.io/ai-risk-observatory/');
    expect(SITE.url).toBe(siteConfig(CUSTOM_DOMAIN).origin);
  });
  it('follows a custom domain', () => {
    expect(siteConfig('example.org').origin).toBe('https://example.org/');
  });
});

describe('pricing', () => {
  it('formats euro prices', () => {
    expect(fmtEur(PRICING.assessmentFrom)).toBe('€3,000');
    expect(fmtEur(PRICING.trustKitKeepCurrentMonthly)).toBe('€199');
  });
});
