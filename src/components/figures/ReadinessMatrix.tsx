/**
 * AI-BOM & 145-Question Procurement Readiness Matrix.
 * A grid of 145 questionnaire cells that flips between an unanswered spreadsheet and the 5-day evidence pack.
 * Roving tabindex: one tab stop, arrow keys move between cells (geometry based, so it follows wrapping).
 */
import { useId, useMemo, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { copy } from '../../content/copy';
import { BOM, CELLS, DOMAINS, TOTAL, summarize } from '../../data/dealUnblocker';
import type { Lang } from '../../i18n';
import type { Cell, CellStatus, MatrixState } from '../../data/dealUnblocker';
import './readiness-matrix.css';

const GLYPH: Record<CellStatus, string> = { tbd: '', partial: '~', blocking: '!', answered: '\u2713', gap: 'G' };
const TAG: Record<CellStatus, string> = { tbd: '', partial: 'tag-accent', blocking: 'tag-bad', answered: 'tag-good', gap: 'tag-accent' };

const statusOf = (c: Cell, s: MatrixState): CellStatus => (s === 'before' ? c.before : c.after);

/** one count, with the sign its squares carry: the counts are the grid's legend */
function Counter({ label, value, status, of, tone }: { label: string; value: number; status: CellStatus; of?: number; tone?: string }) {
  return (
    <div className={`rm-count ${tone ?? ''}`}>
      <span className="rm-sw" data-s={status} aria-hidden="true">{GLYPH[status]}</span>
      <span className="rm-count-v mono">
        {value}
        {of != null && <span className="rm-count-of"> / {of}</span>}
      </span>
      <span className="rm-count-l">{label}</span>
    </div>
  );
}

/** Words: the figures copy file. Which question sits in which cell, and its states: data/dealUnblocker.ts. */
export function ReadinessMatrix({ lang }: { lang: Lang }) {
  const uid = useId();
  const c = copy(lang, 'figures');
  const M = 'Question matrix';
  const t = (key: string, vars?: Record<string, string | number>) => c.get(M, key, vars);
  const statusWords = c.all(M, 'Status');
  const WORD = Object.fromEntries((['tbd', 'partial', 'blocking', 'answered', 'gap'] as const).map((s, i) => [s, statusWords[i]])) as Record<CellStatus, string>;
  const [answeredL, partialL, blockingL, tbdL, gapsL] = c.all(M, 'Counter');
  const [beforeButton, afterButton] = c.all(M, 'Button');
  const [beforeHeading, afterHeading] = c.all(M, 'Panel heading');
  const topic = (id: string) => c.get(`${M}/Topics`, id);
  const q = (cell: Cell, part: 'question' | 'partial' | 'after' | 'gap') => {
    const nth = (CELLS.filter((o) => o.domain === cell.domain).indexOf(cell) % cell.domain.qs.length) + 1;
    return c.get(`${M}/Questions`, `${cell.domain.id} ${nth} ${part}`);
  };
  const [state, setState] = useState<MatrixState>('before');
  const [sel, setSel] = useState(0);
  const [roving, setRoving] = useState(0);
  const gridRef = useRef<HTMLDivElement>(null);

  const sum = useMemo(() => summarize(state), [state]);
  const cell = CELLS[sel];
  const bs = cell.before;
  const as = cell.after;

  const focusCell = (i: number) => {
    setRoving(i);
    gridRef.current?.querySelector<HTMLButtonElement>(`[data-i="${i}"]`)?.focus();
  };

  const onKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const last = CELLS.length - 1;
    let next = -1;
    if (e.key === 'ArrowRight') next = Math.min(last, i + 1);
    else if (e.key === 'ArrowLeft') next = Math.max(0, i - 1);
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = last;
    else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      const btns = Array.from(gridRef.current?.querySelectorAll<HTMLButtonElement>('[data-i]') ?? []);
      const cur = btns[i]?.getBoundingClientRect();
      if (!cur) return;
      const dir = e.key === 'ArrowDown' ? 1 : -1;
      let best = Infinity;
      btns.forEach((b, j) => {
        const r = b.getBoundingClientRect();
        const dy = (r.top - cur.top) * dir;
        if (dy < cur.height * 0.5) return;
        const score = dy * 4 + Math.abs(r.left - cur.left);
        if (score < best) { best = score; next = j; }
      });
    } else return;
    e.preventDefault();
    if (next >= 0 && next !== i) focusCell(next);
  };

  const bomId = `${uid}-bom`;

  return (
    <section className="stage rm" data-state={state} aria-label={t('Figure title', { total: TOTAL })}>
      <div className="stage-bar">
        <span className="stage-label">{t('Figure title', { total: TOTAL })}</span>
        <div className="seg" role="group" aria-label={t('Switch label')}>
          <button type="button" aria-pressed={state === 'before'} onClick={() => setState('before')}>{beforeButton}</button>
          <button type="button" aria-pressed={state === 'after'} onClick={() => setState('after')}>{afterButton}</button>
        </div>
      </div>

      <div className="stage-body rm-body">
        <div className="rm-main">
          <div className="rm-counts" role="status" aria-live="polite">
            <Counter status="answered" label={answeredL} value={sum.answered} of={TOTAL} tone={state === 'after' ? 'is-good' : ''} />
            <Counter status="partial" label={partialL} value={sum.partial} />
            <Counter status="blocking" label={blockingL} value={sum.blocking} tone={sum.blocking ? 'is-bad' : ''} />
            <Counter status="tbd" label={tbdL} value={sum.tbd} />
            <Counter status="gap" label={gapsL} value={sum.gaps} tone={sum.gaps ? 'is-accent' : ''} />
          </div>

          <div className="rm-domains" ref={gridRef} role="group" aria-label={t('Group label')}>
            {DOMAINS.map((d) => {
              const cells = CELLS.filter((c) => c.domain === d);
              return (
                <div className="rm-domain" key={d.id}>
                  <div className="rm-domain-h">
                    <span className="rm-domain-n">{topic(d.id)}</span>
                    <span className="rm-domain-c mono">{cells.length}</span>
                  </div>
                  <div className="rm-cells">
                    {cells.map((c2) => {
                      const i = c2.n - 1;
                      const st = statusOf(c2, state);
                      return (
                        <button
                          key={c2.n}
                          type="button"
                          className="rm-cell"
                          data-i={i}
                          data-s={st}
                          aria-pressed={sel === i}
                          aria-label={`${c2.qid}, ${topic(d.id)}: ${WORD[st]}`}
                          tabIndex={roving === i ? 0 : -1}
                          style={{ ['--i' as string]: i }}
                          onClick={() => { setSel(i); setRoving(i); }}
                          onKeyDown={(e) => onKey(e, i)}
                        >
                          <span aria-hidden="true">{GLYPH[st]}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <aside className="rm-side">
          <div className="rm-detail" aria-label={t('Panel label')}>
            <div className="rm-detail-h">
              <span className="mono rm-qid">{cell.qid}</span>
              <span className="rm-detail-d">{topic(cell.domain.id)}</span>
            </div>
            <p className="rm-q">{q(cell, 'question')}</p>

            <div className="rm-ans" data-active={state === 'before'}>
              <div className="rm-ans-h">
                <span className="rm-ans-l">{beforeHeading}</span>
                <span className={`tag ${TAG[bs]}`}>{WORD[bs]}</span>
              </div>
              <p>{bs === 'tbd' ? t('Before text, unanswered') : bs === 'blocking' ? t('Before text, blocking') : bs === 'partial' ? q(cell, 'partial') : `${q(cell, 'after').split('.')[0]}.`}</p>
              <p className="rm-ev mono">{t('Evidence line, before')}</p>
            </div>

            <div className="rm-ans" data-active={state === 'after'}>
              <div className="rm-ans-h">
                <span className="rm-ans-l">{afterHeading}</span>
                <span className={`tag ${TAG[as]}`}>{WORD[as]}</span>
              </div>
              <p>{q(cell, as === 'gap' ? 'gap' : 'after')}</p>
              <p className="rm-ev mono">{t('Evidence line, after', { id: cell.q.ev, title: c.get(`${M}/Evidence titles`, cell.q.ev) })}</p>
            </div>
          </div>

          <details className="rm-more">
            <summary>{t('Bill of materials label')}</summary>
          <div className="rm-bom" aria-labelledby={bomId}>
            <div className="rm-bom-h">
              <span id={bomId} className="mono">ai-bom.cdx.json</span>
              <span className="rm-bom-s mono">{t(state === 'after' ? 'Bill of materials state, after' : 'Bill of materials state, before')}</span>
            </div>
            <pre className="rm-code" translate="no" key={state} role="region" tabIndex={0} aria-label={t('Bill of materials label')}><code>
              {BOM.map((l, idx) => {
                const val = state === 'after' ? l.after : l.before ?? l.after;
                const empty = !l.plain && state === 'before' && l.before !== undefined && (l.before === 'null' || l.before === '[]');
                return (
                  <span className="rm-line" key={idx} style={{ ['--l' as string]: idx }}>
                    {'  '.repeat(l.indent)}
                    {l.k && <span className="rm-k">"{l.k}"</span>}
                    {l.k && ': '}
                    <span className={empty ? 'rm-v rm-null' : l.plain ? 'rm-p' : 'rm-v'}>{val}</span>
                    {!l.plain && ','}
                    {'\n'}
                  </span>
                );
              })}
            </code></pre>
          </div>
          </details>
        </aside>
      </div>

      <div className="stage-caption">{t('Caption')}</div>
    </section>
  );
}
