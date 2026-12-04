import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { GLOSSARY } from '../../data/glossary';
import { Term, termReducer, type TermState } from '../Term';

const closed: TermState = { pinned: false, hover: false };

describe('termReducer', () => {
  it('a click opens it and the next click closes it', () => {
    const open = termReducer(closed, 'click');
    expect(open.pinned).toBe(true);
    expect(termReducer(open, 'click')).toEqual(closed);
  });
  it('mouse hover previews it, and leaving closes the preview', () => {
    const hov = termReducer(closed, 'enter');
    expect(hov.hover).toBe(true);
    expect(termReducer(hov, 'leave')).toEqual(closed);
  });
  it('a click during a hover pins it open instead of closing it', () => {
    const s = termReducer(termReducer(closed, 'enter'), 'click');
    expect(s).toEqual({ pinned: true, hover: true });
    expect(termReducer(s, 'leave').pinned).toBe(true);
  });
  it('a second click closes it even while the pointer is still over it', () => {
    const s = termReducer(termReducer(termReducer(closed, 'enter'), 'click'), 'click');
    expect(s).toEqual(closed);
  });
  it('close (Esc or a click outside) resets everything', () => {
    expect(termReducer({ pinned: true, hover: true }, 'close')).toEqual(closed);
  });
});

describe('Term markup', () => {
  it('renders a closed button that controls nothing yet', () => {
    const html = renderToStaticMarkup(h(Term, { id: GLOSSARY[0].id, children: 'the term' }));
    expect(html).toContain('type="button"');
    expect(html).toContain('aria-expanded="false"');
    expect(html).not.toContain('aria-controls');
    expect(html).not.toContain('role="tooltip"');
  });
  it('shows the plain text for an unknown id', () => {
    expect(renderToStaticMarkup(h(Term, { id: 'no-such-term', children: 'plain' }))).toBe('plain');
  });
});
