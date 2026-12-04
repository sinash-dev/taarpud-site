import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Entry, EntryList } from '../Entry';

describe('Entry without a reference', () => {
  it('takes the whole row (class that drops the 104 px reference column) instead of landing in it', () => {
    const none = renderToStaticMarkup(h(EntryList, null, h(Entry, { title: 'The four functions' }, 'Text')));
    expect(none).toContain('ui-entry ui-entry--noref');
    expect(none).not.toContain('ui-entry-ref');
  });
  it('keeps the reference column when there is a reference', () => {
    const some = renderToStaticMarkup(h(EntryList, null, h(Entry, { reference: 'Art. 5', title: 'Banned practices' }, 'Text')));
    expect(some).not.toContain('ui-entry--noref');
    expect(some).toContain('ui-entry-ref');
  });
});
