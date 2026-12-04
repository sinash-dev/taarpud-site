import { describe, expect, it } from 'vitest';
import { SITE } from '../../data/site';
import { pageTitle } from '../seo';

describe('pageTitle', () => {
  it('appends the brand to a plain title', () => {
    expect(pageTitle({ path: '/crash-test', title: 'Crash Test' })).toBe(`Crash Test · ${SITE.name}`);
  });
  it('does not append the brand when the title already has it', () => {
    expect(pageTitle({ path: '/de-scoping-sprint', title: `${SITE.name} — 1-Week Sprint` })).toBe(`${SITE.name} — 1-Week Sprint`);
  });
  it('leaves the home title as it is', () => {
    expect(pageTitle({ path: '/', title: 'Home' })).toBe('Home');
  });
});
