/** Accessible tabs (WAI-ARIA): tablist, tab and tabpanel roles, one tab stop, Left/Right/Up/Down/Home/End move and select.
 *  The key handling is the one from pages/company/Api.tsx. Panels stay in the DOM and are hidden, so `aria-controls` always resolves.
 *  `shared` renders one panel that follows the selected tab (for tabs that only switch a view of the same data). */
import { useId, useRef, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react';
import './tools.css';

/** Which tab a key press moves to, or null when the key does nothing. Arrow keys wrap. */
export function nextTab(key: string, current: number, count: number, rtl = false): number | null {
  if (count <= 0) return null;
  const fwd = rtl ? 'ArrowLeft' : 'ArrowRight';
  const back = rtl ? 'ArrowRight' : 'ArrowLeft';
  switch (key) {
    case fwd: case 'ArrowDown': return (current + 1) % count;
    case back: case 'ArrowUp': return (current - 1 + count) % count;
    case 'Home': return 0;
    case 'End': return count - 1;
    default: return null;
  }
}

export interface TabItem { id: string; label: ReactNode; panel?: ReactNode }

interface TabsProps {
  /** accessible name of the tablist */
  label: string;
  tabs: TabItem[];
  active: string;
  onChange: (id: string) => void;
  /** one panel for all tabs, with the content of the selected one */
  shared?: ReactNode;
  className?: string;
  style?: CSSProperties;
  panelClassName?: string;
  panelStyle?: CSSProperties;
}

export function Tabs({ label, tabs, active, onChange, shared, className = '', style, panelClassName, panelStyle }: TabsProps) {
  const uid = useId();
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const sel = Math.max(0, tabs.findIndex((t) => t.id === active));
  const tabId = (id: string) => `${uid}-tab-${id}`;
  const panelId = (id: string) => (shared !== undefined ? `${uid}-panel` : `${uid}-panel-${id}`);

  const onKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const n = nextTab(e.key, i, tabs.length, getComputedStyle(e.currentTarget).direction === 'rtl');
    if (n === null) return;
    e.preventDefault();
    onChange(tabs[n].id);
    refs.current[n]?.focus();
  };

  return (
    <>
      <div role="tablist" aria-label={label} className={`tabs ${className}`.trim()} style={style}>
        {tabs.map((t, i) => (
          <button
            key={t.id}
            ref={(el) => { refs.current[i] = el; }}
            type="button"
            role="tab"
            id={tabId(t.id)}
            aria-selected={i === sel}
            aria-controls={panelId(t.id)}
            tabIndex={i === sel ? 0 : -1}
            className={i === sel ? 'on' : ''}
            onClick={() => onChange(t.id)}
            onKeyDown={(e) => onKey(e, i)}
          >
            {t.label}
          </button>
        ))}
      </div>
      {shared !== undefined ? (
        <div role="tabpanel" id={`${uid}-panel`} aria-labelledby={tabId(tabs[sel].id)} className={panelClassName} style={panelStyle}>{shared}</div>
      ) : (
        tabs.map((t, i) => (
          <div key={t.id} role="tabpanel" id={panelId(t.id)} aria-labelledby={tabId(t.id)} hidden={i !== sel} className={panelClassName} style={panelStyle}>{t.panel}</div>
        ))
      )}
    </>
  );
}
