import { useScrollable } from '../../components/companies/useDeepLink';
import { SECTORS, type Level } from '../../data/sectors';
import { url } from '../../lib/util';
import './matrix.css';

export const COLS = [
  { k: 'banned' as const, label: 'Banned practice to watch', sub: 'Art. 5' },
  { k: 'high' as const, label: 'High-risk uses', sub: 'Annex III' },
  { k: 'fria' as const, label: 'Fundamental-rights impact assessment', sub: 'Art. 27' },
  { k: 'product' as const, label: 'Product safety route', sub: 'Annex I' },
];
/** The word beside every mark. Unchanged from the screen-reader words the table had before. */
export const LEVEL: Record<Level, string> = { yes: 'Applies', some: 'In some cases', no: 'Not usually' };
export const MATRIX_CAPTION = 'Sectors by EU AI Act rule: applies, in some cases, or not usually';

/** One mark per level, told apart by shape (filled, half, empty) so it reads in greyscale; the word always follows. */
export function LevelMark({ level }: { level: Level }) {
  return (
    <svg className={`sx-mark sx-mark-${level}`} width="18" height="18" viewBox="0 0 18 18" aria-hidden="true" focusable="false">
      <circle cx="9" cy="9" r="7.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
      {level === 'yes' && <><circle cx="9" cy="9" r="7.5" fill="currentColor" /><path d="M5.2 9.3l2.6 2.5 5-5.2" fill="none" stroke="var(--paper)" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" /></>}
      {level === 'some' && <path d="M9 1.5a7.5 7.5 0 010 15z" fill="currentColor" />}
      {level === 'no' && <path d="M5.6 9h6.8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />}
    </svg>
  );
}

export function SectorMatrix() {
  const { ref, tabIndex } = useScrollable<HTMLDivElement>();
  return (
    <>
      <div className="sec-matrix-scroll" role="region" aria-label={MATRIX_CAPTION} ref={ref} tabIndex={tabIndex}>
        <table className="sec-matrix">
          <caption className="sx-cap">{MATRIX_CAPTION}</caption>
          <thead>
            <tr><th scope="col">Sector</th>{COLS.map((c) => <th key={c.k} scope="col">{c.label}<span>{c.sub}</span></th>)}</tr>
          </thead>
          <tbody>
            {SECTORS.map((s) => (
              <tr key={s.id}>
                <th scope="row"><a href={url(`/sectors/${s.id}`)}>{s.name}</a></th>
                {COLS.map((c) => {
                  const cell = s.matrix[c.k];
                  return (
                    <td key={c.k} data-label={c.label} className={`sx-${cell.level}`}>
                      <span className="sx-body"><span className="sx-state"><LevelMark level={cell.level} /><b className="sx-word">{LEVEL[cell.level]}</b></span>
                      <span className="sx-note">{cell.note}</span></span>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="small muted mx-key">
        <span className="sx-keyitem"><LevelMark level="yes" /> Applies across the sector</span>{' '}
        <span className="sx-keyitem"><LevelMark level="some" /> Applies to some uses or organisations</span>{' '}
        <span className="sx-keyitem"><LevelMark level="no" /> Not usually relevant. Open a sector for the details and sources.</span>
      </p>
    </>
  );
}
