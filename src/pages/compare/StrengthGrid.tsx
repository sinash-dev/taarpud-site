import { motion } from 'framer-motion';
import { useRef, useState, type KeyboardEvent } from 'react';
import { COMPARE, TOPICS } from '../../data/compare';
import { FRAMEWORKS, FW_BY_ID, type FwId } from '../../data/frameworks';
import { useInView, url } from '../../lib/util';
import { Bars } from './Bars';
import { LEVEL } from './logic';
import './compare.css';
import { Icon } from '../../components/companies/icons';

/** Where an arrow key moves inside the grid: column 0 holds the topic names, columns 1..cols the frameworks. Null when the key does nothing. */
export function moveCell(key: string, r: number, c: number, rows: number, cols: number, ctrl = false, rtl = false): [number, number] | null {
  const right = rtl ? 'ArrowLeft' : 'ArrowRight';
  const left = rtl ? 'ArrowRight' : 'ArrowLeft';
  switch (key) {
    case right: return c < cols ? [r, c + 1] : null;
    case left: return c > 0 ? [r, c - 1] : null;
    case 'ArrowDown': return r < rows - 1 ? [r + 1, c] : null;
    case 'ArrowUp': return r > 0 ? [r - 1, c] : null;
    case 'Home': return ctrl ? [0, 0] : [r, 0];
    case 'End': return ctrl ? [rows - 1, cols] : [r, cols];
    default: return null;
  }
}

type Pos = { t: string; f: FwId };

/** Grid: topics x frameworks as a real table (role grid): one tab stop, arrow keys move between cells, the selected cell is read in the panel beside it. */
export function Grid({ topic, setTopic, fwHi }: { topic: string; setTopic: (t: string, scroll?: boolean) => void; fwHi?: FwId }) {
  const [ref, seen] = useInView<HTMLDivElement>();
  const [hover, setHover] = useState<Pos | null>(null);
  const [sel, setSel] = useState<Pos | null>(null);
  const [cur, setCur] = useState<[number, number]>([Math.max(0, TOPICS.findIndex((x) => x.id === topic)), 0]);
  const cells = useRef<Record<string, HTMLButtonElement | null>>({});
  const shown = hover ?? sel;
  const hv = shown ? COMPARE[shown.t][shown.f] : null;
  const key = (r: number, c: number) => `${r}:${c}`;

  const onKey = (e: KeyboardEvent<HTMLElement>, r: number, c: number) => {
    if (e.key === 'Escape' && sel) { setSel(null); return; }
    const to = moveCell(e.key, r, c, TOPICS.length, FRAMEWORKS.length, e.ctrlKey || e.metaKey, getComputedStyle(e.currentTarget).direction === 'rtl');
    if (!to) return;
    e.preventDefault();
    setCur(to);
    cells.current[key(to[0], to[1])]?.focus();
  };
  const choose = (r: number, c: number) => {
    setCur([r, c]);
    if (c > 0) setSel({ t: TOPICS[r].id, f: FRAMEWORKS[c - 1].id });
  };

  return (
    <div ref={ref} className="cmp-layout">
      <div className="scroll-x" tabIndex={0} role="region" aria-label="Strength grid, scrolls sideways">
        <table role="grid" aria-label="How firmly each framework addresses each topic" className="cmp-table">
          <thead>
            <tr>
              <th scope="col"><span className="sr-only">Topic</span></th>
              {FRAMEWORKS.map((f) => {
                const on = f.id === fwHi || shown?.f === f.id;
                return <th key={f.id} scope="col"><a href={url(`/rules/${f.id}`)} tabIndex={-1} className="grid-head" style={{ color: on ? 'var(--accent)' : 'var(--ink2)' }}>{f.short}</a></th>;
              })}
            </tr>
          </thead>
          <tbody>
            {TOPICS.map((t, r) => {
              const rowOn = t.id === topic;
              return (
                <tr key={t.id}>
                  <th scope="row">
                    <button ref={(el) => { cells.current[key(r, 0)] = el; }} type="button" className="row-label" tabIndex={cur[0] === r && cur[1] === 0 ? 0 : -1}
                      onClick={() => { setCur([r, 0]); setTopic(t.id, true); }} onFocus={() => setCur([r, 0])} onKeyDown={(e) => onKey(e, r, 0)}
                      aria-current={rowOn ? 'true' : undefined} style={{ color: rowOn || shown?.t === t.id ? 'var(--accent)' : 'var(--ink2)' }}>
                      {rowOn && <motion.span layoutId="topic-row" className="row-bg" transition={{ type: 'spring', stiffness: 420, damping: 36 }} />}
                      <span className="cmp-rel">{t.label}</span>
                    </button>
                  </th>
                  {FRAMEWORKS.map((f, i) => {
                    const c = i + 1;
                    const [lv] = COMPARE[t.id][f.id];
                    const isH = shown?.t === t.id && shown?.f === f.id;
                    const lit = rowOn || f.id === fwHi || shown?.f === f.id || shown?.t === t.id;
                    return (
                      <td key={f.id}>
                        <motion.button ref={(el: HTMLButtonElement | null) => { cells.current[key(r, c)] = el; }} type="button" className="cell" tabIndex={cur[0] === r && cur[1] === c ? 0 : -1}
                          onPointerEnter={(e) => { if (e.pointerType === 'mouse') setHover({ t: t.id, f: f.id }); }} onPointerLeave={() => setHover(null)}
                          onFocus={() => choose(r, c)} onClick={() => { choose(r, c); setTopic(t.id); }} onKeyDown={(e) => onKey(e, r, c)}
                          initial={{ opacity: 0, y: 6 }} animate={seen ? { opacity: shown ? (lit ? 1 : 0.45) : 1, y: 0 } : {}} transition={{ delay: seen && !shown ? 0.15 + (r + c) * 0.018 : 0, duration: 0.3 }}
                          style={{ borderColor: isH ? 'var(--accent)' : rowOn ? 'color-mix(in srgb, var(--accent-tint) 35%, transparent)' : 'var(--line)', background: `color-mix(in srgb, var(--accent-tint) ${Math.round((0.03 + lv * 0.07) * 100)}%, transparent)` }}
                          aria-label={`${t.label}, ${f.short}: ${LEVEL[lv]}`}>
                          <Bars lv={lv} delay={0.3 + (r + c) * 0.02} seen={seen} />
                        </motion.button>
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className={`grid-readout cmp-side${sel ? ' is-open' : ''}`} aria-live="polite">
        {shown && hv ? (
          <>
            <div className="small"><b>{FW_BY_ID[shown.f].short}</b> <span className="muted">on</span> <b>{TOPICS.find((x) => x.id === shown.t)!.label}</b> · <span className="accent">{LEVEL[hv[0]]}</span></div>
            <div className="muted small cmp-mt4">{hv[1]}</div>
            {sel && (
              <div className="cmp-side-actions">
                <button type="button" className="btn btn-sm" onClick={() => setTopic(sel.t, true)}>Compare all frameworks on this topic</button>
                <a className="small" href={url(`/rules/${sel.f}`)}>Read the guide to {FW_BY_ID[sel.f].short}<Icon name="arrow" size={16} className="ico-end" /></a>
                <button type="button" className="btn btn-sm cmp-close" onClick={() => setSel(null)}>Close</button>
              </div>
            )}
          </>
        ) : (
          <div className="dim small">Select a cell to read that framework’s answer here.</div>
        )}
      </div>
    </div>
  );
}
