/**
 * AI-BOM & 145-Question Procurement Readiness Matrix.
 * A grid of 145 questionnaire cells that flips between an unanswered spreadsheet and the 5-day evidence pack.
 * Roving tabindex: one tab stop, arrow keys move between cells (geometry based, so it follows wrapping).
 */
import { useId, useMemo, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { BOM, CELLS, DOMAINS, EVIDENCE, TOTAL, summarize } from '../../data/dealUnblocker';
import type { Cell, CellStatus, MatrixState } from '../../data/dealUnblocker';
import './readiness-matrix.css';

const GLYPH: Record<CellStatus, string> = { tbd: '', partial: '~', blocking: '!', answered: '\u2713', gap: 'G' };
const WORD: Record<CellStatus, string> = {
  tbd: 'Unanswered',
  partial: 'Partially answered',
  blocking: 'Blocking',
  answered: 'Answered with evidence',
  gap: 'Gap disclosed with plan',
};
const TAG: Record<CellStatus, string> = { tbd: '', partial: 'tag-accent', blocking: 'tag-bad', answered: 'tag-good', gap: 'tag-accent' };

const statusOf = (c: Cell, s: MatrixState): CellStatus => (s === 'before' ? c.before : c.after);

function Counter({ label, value, of, tone }: { label: string; value: number; of?: number; tone?: string }) {
  return (
    <div className={`rm-count ${tone ?? ''}`}>
      <span className="rm-count-v mono">
        {value}
        {of != null && <span className="rm-count-of"> / {of}</span>}
      </span>
      <span className="rm-count-l">{label}</span>
    </div>
  );
}

export function ReadinessMatrix() {
  const uid = useId();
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
    <section className="stage rm" data-state={state} aria-label="AI-BOM and procurement readiness matrix">
      <div className="stage-bar">
        <span className="stage-label">AI-BOM &amp; {TOTAL}-question readiness matrix</span>
        <div className="seg" role="group" aria-label="Questionnaire state">
          <button type="button" aria-pressed={state === 'before'} onClick={() => setState('before')}>Unanswered spreadsheet</button>
          <button type="button" aria-pressed={state === 'after'} onClick={() => setState('after')}>Taarpud 5-day evidence pack</button>
        </div>
      </div>

      <div className="stage-body rm-body">
        <div className="rm-main">
          <div className="rm-counts" role="status" aria-live="polite">
            <Counter label="Answered" value={sum.answered} of={TOTAL} tone={state === 'after' ? 'is-good' : ''} />
            <Counter label="Partial" value={sum.partial} />
            <Counter label="Blocking" value={sum.blocking} tone={sum.blocking ? 'is-bad' : ''} />
            <Counter label="Unanswered" value={sum.tbd} />
            <Counter label="Gaps disclosed" value={sum.gaps} tone={sum.gaps ? 'is-accent' : ''} />
          </div>

          <ul className="rm-legend" aria-hidden="true">
            {(['answered', 'gap', 'partial', 'blocking', 'tbd'] as CellStatus[]).map((s) => (
              <li key={s}><span className="rm-sw" data-s={s}>{GLYPH[s]}</span>{WORD[s]}</li>
            ))}
          </ul>

          <div className="rm-domains" ref={gridRef} role="group" aria-label="Questions by domain. Use arrow keys to move between questions.">
            {DOMAINS.map((d) => {
              const cells = CELLS.filter((c) => c.domain === d);
              return (
                <div className="rm-domain" key={d.id}>
                  <div className="rm-domain-h">
                    <span className="rm-domain-n">{d.label}</span>
                    <span className="rm-domain-c mono">{cells.length}</span>
                  </div>
                  <div className="rm-cells">
                    {cells.map((c) => {
                      const i = c.n - 1;
                      const st = statusOf(c, state);
                      return (
                        <button
                          key={c.n}
                          type="button"
                          className="rm-cell"
                          data-i={i}
                          data-s={st}
                          aria-pressed={sel === i}
                          aria-label={`${c.qid}, ${d.label}: ${WORD[st]}`}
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
          <div className="rm-detail" aria-label="Selected question">
            <div className="rm-detail-h">
              <span className="mono rm-qid">{cell.qid}</span>
              <span className="rm-detail-d">{cell.domain.label}</span>
            </div>
            <p className="rm-q">{cell.q.q}</p>

            <div className="rm-ans" data-active={state === 'before'}>
              <div className="rm-ans-h">
                <span className="rm-ans-l">Before</span>
                <span className={`tag ${TAG[bs]}`}>{WORD[bs]}</span>
              </div>
              <p>{bs === 'tbd' ? 'No answer yet.' : bs === 'blocking' ? 'Cannot be answered today: no owner and no evidence.' : bs === 'partial' ? cell.q.partial : `${cell.q.after.split('.')[0]}.`}</p>
              <p className="rm-ev mono">Evidence: none</p>
            </div>

            <div className="rm-ans" data-active={state === 'after'}>
              <div className="rm-ans-h">
                <span className="rm-ans-l">After</span>
                <span className={`tag ${TAG[as]}`}>{WORD[as]}</span>
              </div>
              <p>{as === 'gap' ? cell.q.gap : cell.q.after}</p>
              <p className="rm-ev mono">Evidence: {cell.q.ev} · {EVIDENCE[cell.q.ev]}</p>
            </div>
          </div>

          <div className="rm-bom" aria-labelledby={bomId}>
            <div className="rm-bom-h">
              <span id={bomId} className="mono">ai-bom.cdx.json</span>
              <span className="rm-bom-s mono">{state === 'after' ? 'populated' : 'empty fields'}</span>
            </div>
            <pre className="rm-code" key={state} aria-label="AI-BOM excerpt"><code>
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
        </aside>
      </div>

      <div className="stage-caption">Illustrative questionnaire. Question count and mix vary by buyer.</div>
    </section>
  );
}
