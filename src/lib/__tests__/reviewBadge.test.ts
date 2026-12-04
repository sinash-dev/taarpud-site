import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { ReviewBadge } from '../../components/ReviewBadge';

describe('ReviewBadge', () => {
  it('labels drafts', () => {
    expect(renderToStaticMarkup(createElement(ReviewBadge, { status: 'machine_draft' }))).toContain('Draft – not yet reviewed');
  });
  it('renders nothing for reviewed items', () => {
    expect(renderToStaticMarkup(createElement(ReviewBadge, { status: 'human_reviewed' }))).toBe('');
    expect(renderToStaticMarkup(createElement(ReviewBadge, { status: 'expert_verified' }))).toBe('');
  });
});
