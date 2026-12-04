import { useId, useMemo, useState, type ReactNode } from 'react';
import { useHashTarget } from './useDeepLink';
import { Icon } from './icons';
import { ALL_CATEGORIES, applyFaqDeepLink, faqAnchor, faqCategories, faqCountLabel, filterFaq, idsKey, resolveAnchor } from './logic';
import { RichText } from './RichText';
import { Disclosure, DISCLOSURE_GROUP, OpenAll } from '../ui/Disclosure';
import { holdsKeyFact } from '../ui/logic';
import type { FaqItem } from './types';

const GROUP = { [DISCLOSURE_GROUP]: '' };

/**
 * Searchable, filterable FAQ. Each question is a native `<details>` (the `Disclosure`): every answer is in the DOM,
 * opens on find-in-page, on its `#faq-<id>` link and before printing, and "Open all" opens the shown ones. An item
 * that holds a price, date, fine or caveat starts open, so none sits only inside a closed panel. A deep link (on first
 * load or on hashchange) clears the filters first, so the item exists; the Disclosure then opens and scrolls to it.
 */
export function FaqAccordion({ items, label = 'Frequently asked questions', commonLink }: { items: FaqItem[]; label?: string; commonLink?: ReactNode }) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState(ALL_CATEGORIES);
  const uid = useId();
  const categories = useMemo(() => faqCategories(items), [items]);
  const shown = useMemo(() => filterFaq(items, { query, category }), [items, query, category]);

  useHashTarget(
    (hash) => resolveAnchor(hash, items.map((i) => ({ id: i.id, anchor: faqAnchor(i.id) }))),
    idsKey(items.map((i) => i.id)),
    (id) => {
      const next = applyFaqDeepLink({ query, category, open: new Set<string>() }, id);
      setQuery(next.query); setCategory(next.category);
    },
  );

  const filtering = query.trim() !== '' || category !== ALL_CATEGORIES;
  const clear = () => { setQuery(''); setCategory(ALL_CATEGORIES); };

  return (
    <div className="fc-faq" {...GROUP}>
      <div className="fc-faq-tools no-print">
        <div className="fc-search">
          <label htmlFor={`${uid}-q`} className="sr-only">Search the questions</label>
          <Icon name="search" size={18} className="fc-search-ico" />
          <input id={`${uid}-q`} type="search" value={query} placeholder="Search the questions" autoComplete="off" onChange={(e) => setQuery(e.target.value)} />
        </div>
        {categories.length > 1 && (
          <div className="fc-chips" role="group" aria-label="Filter by topic">
            {[ALL_CATEGORIES, ...categories].map((c) => (
              <button key={c} type="button" className="fc-chip" aria-pressed={category === c} onClick={() => setCategory(c)}>{c}</button>
            ))}
          </div>
        )}
        <div className="fc-faq-row">
          <p className="small muted" role="status" aria-live="polite">{faqCountLabel(shown.length, items.length)}</p>
          <div className="co-actions">
            {filtering && <button type="button" className="btn" onClick={clear}>Clear filters</button>}
            {shown.length > 0 && <OpenAll className="btn fc-expand" />}
          </div>
        </div>
      </div>
      {shown.length === 0 ? (
        <p className="fc-faq-none">No question matches your search. Try fewer words, or clear the filters.</p>
      ) : (
        <ul className="fc-faq-list" aria-label={label}>
          {shown.map((i) => (
            <li key={i.id} className="fc-faq-item">
              <Disclosure id={faqAnchor(i.id)} summary={i.q} open={holdsKeyFact(i.q, i.a)} className="fc-faq-d">
                <div className="fc-faq-a">
                  <RichText text={i.a} />
                  <p className="small muted fc-faq-meta no-print">
                    {i.category} · <a href={`#${faqAnchor(i.id)}`}>Link to this answer<span className="sr-only">: {i.q}</span></a>
                  </p>
                </div>
              </Disclosure>
            </li>
          ))}
        </ul>
      )}
      {commonLink != null && <p className="fc-faq-common">{commonLink}</p>}
    </div>
  );
}
