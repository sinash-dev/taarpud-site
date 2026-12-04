/** Inline glossary term: dotted underline, definition on click or tap (and on mouse hover). Esc or a click outside closes it. */
import { useEffect, useId, useReducer, useRef, type ReactNode } from 'react';
import { GLOSSARY_BY_ID } from '../data/glossary';
import { url } from '../lib/util';
import './ui/tools.css';
import { Icon } from './companies/icons';

export interface TermState { pinned: boolean; hover: boolean }
export type TermAction = 'enter' | 'leave' | 'click' | 'close';

/** Mouse hover previews the definition; a click pins it open; the next click, Esc or a click outside closes it. A click never closes a hover preview. */
export function termReducer(s: TermState, a: TermAction): TermState {
  switch (a) {
    case 'enter': return { ...s, hover: true };
    case 'leave': return { ...s, hover: false };
    case 'click': return s.pinned ? { pinned: false, hover: false } : { ...s, pinned: true };
    case 'close': return { pinned: false, hover: false };
  }
}

export function Term({ id, children }: { id: string; children: ReactNode }) {
  const g = GLOSSARY_BY_ID[id];
  const [st, send] = useReducer(termReducer, { pinned: false, hover: false });
  const open = st.pinned || st.hover;
  const tip = useId();
  const box = useRef<HTMLSpanElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const off = (e: Event) => { if (!box.current?.contains(e.target as Node)) send('close'); };
    const esc = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (box.current?.contains(document.activeElement)) btn.current?.focus();
      send('close');
    };
    document.addEventListener('pointerdown', off);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('pointerdown', off); document.removeEventListener('keydown', esc); };
  }, [open]);
  if (!g) return <>{children}</>;
  return (
    <span
      className="term"
      ref={box}
      onPointerEnter={(e) => { if (e.pointerType === 'mouse') send('enter'); }}
      onPointerLeave={(e) => { if (e.pointerType === 'mouse') send('leave'); }}
      onBlur={(e) => { if (!box.current?.contains(e.relatedTarget as Node | null)) send('close'); }}
    >
      <button ref={btn} type="button" className="term-btn" aria-expanded={open} aria-controls={open ? tip : undefined} onClick={() => send('click')}>
        {children}
      </button>
      {open && (
        <span id={tip} className="term-pop">
          <b>{g.term}</b>
          <span>{g.def}</span>
          <a href={url(`/glossary#${g.id}`)}>In the glossary<Icon name="arrow" size={16} className="ico-end" /></a>
        </span>
      )}
    </span>
  );
}
