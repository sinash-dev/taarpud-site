import { expect, it } from 'vitest';
import { buildIndex, rankItems } from '../searchIndex';
import { loadSearchSources } from '../searchSources';

// The large sources join the index after the dialog opens: the first hit must be the same before and after.
it('a clause of the law comes before the same clause in a sector guide, whenever the sources arrive', async () => {
  expect(rankItems(buildIndex(), 'Art. 27')[0].title).toBe('EU AI Act Art. 27');
  await loadSearchSources();
  expect(rankItems(buildIndex(), 'Art. 27')[0].title).toBe('EU AI Act Art. 27');
});
