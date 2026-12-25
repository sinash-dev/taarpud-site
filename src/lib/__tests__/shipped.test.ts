/** What is shipped carries nothing left over. */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const src = (file: string) => readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8');

describe('left-overs', () => {
  it('the styles carry no rules for the removed smooth-scroll library', () => {
    expect(src('styles/shell.css')).not.toMatch(/lenis/i);
  });
  it('the page shell has no prop that nothing passes', () => {
    expect(src('site/Page.tsx')).not.toMatch(/\bhub\b/);
  });
});
