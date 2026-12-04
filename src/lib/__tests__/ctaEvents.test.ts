import { describe, expect, it } from 'vitest';
import { CTA_EVENTS } from '../ctaEvents';

describe('CTA_EVENTS', () => {
  const names = Object.values(CTA_EVENTS);
  it('has the four agreed names', () => {
    expect([...names].sort()).toEqual(['assessment-example', 'assessment-guide', 'trust-kit-classifier', 'trust-kit-register']);
  });
  it('has unique names', () => { expect(new Set(names).size).toBe(names.length); });
  it('uses lower-case letters, digits and hyphens only', () => {
    for (const n of names) expect(n).toMatch(/^[a-z0-9-]+$/);
  });
});
