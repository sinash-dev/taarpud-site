/** Framework guide pieces: bindingness meter and the sortable examples table. */
import { useMemo, useState } from 'react';
import type { Framework } from '../data/frameworks';
import { LABS, fwEntry } from '../data/labs';
import { setLens } from '../lib/lens';
import { url } from '../lib/util';
import { Icon } from './companies/icons';

const BIND_LABEL = ['Voluntary', 'Voluntary, with some binding parts', 'Partly binding', 'Binding law'];

export function BindMeter({ n, binding }: { n: 0 | 1 | 2 | 3; binding: string }) {
  return (
    <div className="bind" role="img" aria-label={`How binding: ${n} of 3. ${binding}`}>
      <span className="bind-segs" aria-hidden>
        {[1, 2, 3].map((i) => <i key={i} className={i <= n ? 'on' : ''} />)}
      </span>
      <span className="small muted">{BIND_LABEL[n]}</span>
    </div>
  );
}

type SortKey = 'example' | 'model' | 'category';
export function ExamplesTable({ f }: { f: Framework }) {
  const [sort, setSort] = useState<{ k: SortKey; dir: 1 | -1 }>({ k: 'category', dir: 1 });
  const [cat, setCat] = useState<string>('all');
  const catIdx = (id: string) => f.cats.findIndex((c) => c.id === id);
  const rows = useMemo(() => {
    const r = LABS.map((l) => ({ l, e: fwEntry(f.id, l.id) })).filter((x) => cat === 'all' || x.e.cat === cat);
    const val = (x: (typeof r)[number]) => (sort.k === 'example' ? x.l.app : sort.k === 'model' ? x.l.model : String(catIdx(x.e.cat)).padStart(2, '0') + x.l.app);
    return r.sort((a, b) => val(a).localeCompare(val(b)) * sort.dir);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [f, cat, sort]);
  const th = (k: SortKey, label: string) => (
    <th scope="col" aria-sort={sort.k === k ? (sort.dir === 1 ? 'ascending' : 'descending') : 'none'}>
      <button className="th-btn" onClick={() => setSort((s) => ({ k, dir: s.k === k ? (s.dir === 1 ? -1 : 1) : 1 }))}>
        {label}<Icon name={sort.k === k ? (sort.dir === 1 ? 'sortUp' : 'sortDown') : 'sort'} size={16} className="ico-end" />
      </button>
    </th>
  );
  const used = f.cats.filter((c) => LABS.some((l) => fwEntry(f.id, l.id).cat === c.id));
  return (
    <div>
      <div className="chips" role="group" aria-label="Filter by category">
        <button className={`chip-btn ${cat === 'all' ? 'on' : ''}`} aria-pressed={cat === 'all'} onClick={() => setCat('all')}>All ({LABS.length})</button>
        {used.map((c) => (
          <button key={c.id} className={`chip-btn ${cat === c.id ? 'on' : ''}`} aria-pressed={cat === c.id} onClick={() => setCat(c.id)}>
            <span className="swatch" style={{ background: c.color, marginInlineEnd: 6 }} />{c.label} ({LABS.filter((l) => fwEntry(f.id, l.id).cat === c.id).length})
          </button>
        ))}
      </div>
      <div className="card" tabIndex={0} role="region" aria-label="How it treats each example, scrolls sideways" style={{ overflowX: 'auto' }}>
        <table className="ex-table">
          <caption className="sr-only">How {f.short} treats each example: model, classification and a short summary</caption>
          <thead><tr>{th('example', 'Example')}{th('model', 'Model')}{th('category', 'Classification')}<th scope="col"><span className="label">In short</span></th></tr></thead>
          <tbody>
            {rows.map(({ l, e }) => {
              const c = f.cats.find((x) => x.id === e.cat)!;
              return (
                <tr key={l.id}>
                  <th scope="row" style={{ fontWeight: 400, borderBottom: 'none', borderTop: '1px solid var(--line)', verticalAlign: 'top', padding: '11px 14px' }}><a href={url(`/model/${l.id}`)} onClick={() => setLens(f.id)} style={{ display: 'inline-block', minHeight: 24, paddingBlock: 3 }}>{l.app}</a></th>
                  <td className="muted small">{l.model}</td>
                  <td style={{ whiteSpace: 'nowrap' }}><span className="tag"><span className="swatch" style={{ background: c.color }} />{c.label}</span></td>
                  <td className="muted small">{e.summary.split('. ')[0]}.</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="dim small" style={{ marginTop: 8 }}>Opening an example from this table switches the site’s view to {f.short}.</p>
    </div>
  );
}

/** The examples in the table's first order (by classification, then name): the first `n` for the visible part of the guide. */
export function firstExamples(f: Framework, n = 3) {
  const catIdx = (id: string) => f.cats.findIndex((c) => c.id === id);
  return LABS.map((l) => ({ l, e: fwEntry(f.id, l.id) }))
    .sort((a, b) => (String(catIdx(a.e.cat)).padStart(2, '0') + a.l.app).localeCompare(String(catIdx(b.e.cat)).padStart(2, '0') + b.l.app))
    .slice(0, n)
    .map(({ l, e }) => ({ l, e, cat: f.cats.find((c) => c.id === e.cat)! }));
}
