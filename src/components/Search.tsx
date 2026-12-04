/** Command-palette search (⌘K / Ctrl K / "/"). Modal dialog with the ARIA combobox + listbox pattern. */
import { motion, useReducedMotion } from 'framer-motion';
import { useEffect, useMemo, useRef, useState } from 'react';
import { POPULAR, TYPE_ICON, TYPE_LABEL, buildGroups, buildIndex, rankItems, type SearchItem } from '../lib/searchIndex';
import { closeSearch } from '../lib/searchStore';
import { Icon } from './companies/icons';
import { navigate } from '../lib/util';

const RECENT_KEY = 'are-recent-searches';
const NOTHING_FOUND_LINKS = [
  { title: 'Start here', to: '/start' },
  { title: 'Glossary', to: '/glossary' },
  { title: 'Sector guides', to: '/sectors' },
];

type Row = { kind: 'hit'; item: SearchItem } | { kind: 'more'; count: number };

function readRecent(): string[] {
  try { return JSON.parse(localStorage.getItem(RECENT_KEY) ?? '[]').slice(0, 5); } catch { return []; }
}
function saveRecent(q: string) {
  try { localStorage.setItem(RECENT_KEY, JSON.stringify([q, ...readRecent().filter((x) => x !== q)].slice(0, 5))); } catch { /* ignore */ }
}

export default function Search() {
  // the pages and guides are searchable at once; the larger sources (questions, rule changes, templates ...) join when their chunk has loaded
  const [sources, setSources] = useState(0);
  useEffect(() => {
    let on = true;
    void import('../lib/searchSources').then((m) => m.loadSearchSources()).then(() => { if (on) setSources((n) => n + 1); });
    return () => { on = false; };
  }, []);
  const items = useMemo(buildIndex, [sources]);
  const reduce = useReducedMotion();
  const [q, setQ] = useState('');
  const [active, setActive] = useState(0);
  const [allClauses, setAllClauses] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const dialog = useRef<HTMLDivElement>(null);
  const recent = useMemo(readRecent, []);

  const groups = useMemo(() => buildGroups(items, q.trim(), allClauses), [items, q, allClauses]);
  // one flat list so arrow keys and aria-activedescendant walk every row, including "Show all clauses"
  const rows: Row[] = useMemo(() => groups.flatMap((g) => [
    ...g.items.map((item): Row => ({ kind: 'hit', item })),
    ...(g.hidden > 0 ? [{ kind: 'more', count: g.hidden } as Row] : []),
  ]), [groups]);

  const total = useMemo(() => rankItems(items, q.trim()).length, [items, q]);
  // announced by the live region below, so a screen reader hears the count while typing
  const status = q.trim().length < 2 ? '' : total === 0 ? `No results for “${q.trim()}”` : `${total} result${total === 1 ? '' : 's'}`;

  useEffect(() => { setActive(0); setAllClauses(false); }, [q]);
  useEffect(() => {
    input.current?.focus();
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = prev; };
  }, []);
  useEffect(() => {
    document.getElementById(`sr-${active}`)?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  const open = (it: { to: string }) => {
    if (rows.length > 0) saveRecent(q.trim());
    closeSearch();
    navigate(it.to);
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Tab') {
      // keep focus inside the dialog
      const f = dialog.current?.querySelectorAll<HTMLElement>('input, button');
      if (!f || f.length === 0) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      return;
    }
    if (!rows.length) return;
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => (a + 1) % rows.length); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => (a - 1 + rows.length) % rows.length); }
    else if (e.key === 'Enter') { e.preventDefault(); activate(rows[active]); }
  };
  const activate = (r: Row) => { if (r.kind === 'more') setAllClauses(true); else open(r.item); };

  let n = 0;
  return (
    <div className="palette-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) closeSearch(); }}>
      <motion.div
        ref={dialog}
        className="palette"
        role="dialog"
        aria-modal="true"
        aria-label="Search the site"
        onKeyDown={onKey}
        initial={reduce ? false : { opacity: 0, y: -8, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.22 }}
      >
        <div className="palette-in">
          <Icon name="search" size={22} className="palette-mag" />
          <input
            ref={input}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search pages, examples, frameworks, terms…"
            role="combobox"
            aria-expanded={rows.length > 0}
            aria-controls={rows.length > 0 ? 'search-results' : undefined}
            aria-autocomplete="list"
            aria-activedescendant={rows.length ? `sr-${active}` : undefined}
            aria-label="Search"
          />
          <button className="palette-esc" onClick={closeSearch} aria-label="Esc: close search">Esc</button>
        </div>
        <div className="sr-only" role="status">{status}</div>
        <div className="palette-body" role="region" aria-label="Search results" tabIndex={0}>
          {q.trim().length < 2 ? (
            <div className="palette-empty">
              {recent.length > 0 && (
                <>
                  <div className="label">Recent searches</div>
                  <div className="palette-chips">{recent.map((r) => <button key={r} className="tag" onClick={() => setQ(r)}>{r}</button>)}</div>
                </>
              )}
              <div className="label" style={{ marginTop: recent.length ? 16 : 0 }}>Popular</div>
              <ul className="palette-pop">
                {POPULAR.map((p) => <li key={p.to}><button onClick={() => open(p)}>{p.title}<Icon name="arrow" size={16} /></button></li>)}
              </ul>
            </div>
          ) : rows.length === 0 ? (
            <div className="palette-empty">
              <p className="muted" style={{ margin: 0 }}>Nothing was found for “{q.trim()}”. Try a different word, or go to one of these.</p>
              <ul className="palette-pop">
                {NOTHING_FOUND_LINKS.map((p) => <li key={p.to}><button onClick={() => open(p)}>{p.title}<Icon name="arrow" size={16} /></button></li>)}
              </ul>
            </div>
          ) : (
            <ul id="search-results" role="listbox" aria-label="Results" className="palette-list">
              {groups.map((g) => (
                <li key={g.key} role="presentation">
                  <div className="palette-group" role="presentation">{g.label}</div>
                  <ul role="presentation" className="palette-list">
                    {g.items.map((r) => {
                      const i = n++;
                      return (
                        <li key={r.type + r.to + r.title} role="presentation">
                          <div
                            id={`sr-${i}`}
                            role="option"
                            aria-selected={i === active}
                            className={`palette-item ${i === active ? 'on' : ''}`}
                            onMouseMove={() => setActive(i)}
                            onClick={() => open(r)}
                          >
                            <span className="palette-ic" aria-hidden><Icon name={TYPE_ICON[r.type]} size={16} /></span>
                            <span>
                              <span className="palette-t">{r.title}<span className="sr-only">, {TYPE_LABEL[r.type]}</span></span>
                              <span className="palette-s">{r.snippet}</span>
                            </span>
                          </div>
                        </li>
                      );
                    })}
                    {g.hidden > 0 && (() => {
                      const i = n++;
                      return (
                        <li role="presentation">
                          <div
                            id={`sr-${i}`}
                            role="option"
                            aria-selected={i === active}
                            className={`palette-item ${i === active ? 'on' : ''}`}
                            onMouseMove={() => setActive(i)}
                            onClick={() => setAllClauses(true)}
                          >
                            <span className="palette-ic" aria-hidden><Icon name="plus" size={16} /></span>
                            <span><span className="palette-t">Show all clauses ({g.hidden} more)</span></span>
                          </div>
                        </li>
                      );
                    })()}
                  </ul>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="palette-foot" aria-hidden>
          <span><kbd>↑</kbd><kbd>↓</kbd> move</span><span><kbd>Enter</kbd> open</span><span><kbd>Esc</kbd> close</span>
        </div>
      </motion.div>
    </div>
  );
}
