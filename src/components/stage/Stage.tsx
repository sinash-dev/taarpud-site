import { useId, type CSSProperties, type ReactNode } from 'react';
import { TIERS, RISKS } from '../../data/risks';
import { usePausedChoice } from './useStageMotion';
import './stage.css';

/**
 * A dark display panel for a figure that needs depth (the "stage" register: the dark islands stay dark in both themes,
 * with a `--line-strong` border). The figure sits in `children`; `caption` is always visible below it; `alternative` is
 * the same information as text and is always in the page (screen-reader only unless `showAlternative`). With
 * `pausable` a "Pause motion" button stops any CSS animation inside (`[data-paused]`), and the choice is shared with the
 * 3D scenes for the browser session.
 */
export function Stage({ title, caption, alternative, showAlternative = false, pausable = false, minHeight, className, children }: {
  /** Short visible name of the figure (a paragraph, not a heading, so it never breaks the page's heading order). */
  title?: ReactNode;
  caption: ReactNode;
  alternative?: ReactNode;
  showAlternative?: boolean;
  pausable?: boolean;
  /** Height reserved before the figure loads, so nothing jumps. A CSS length. */
  minHeight?: string;
  className?: string;
  children: ReactNode;
}) {
  const capId = useId();
  const [paused, setPaused] = usePausedChoice();
  const style = minHeight ? ({ '--stg-min': minHeight } as CSSProperties) : undefined;
  return (
    <figure className={['stage', 'stg', className].filter(Boolean).join(' ')} aria-labelledby={capId} data-paused={pausable && paused ? 'true' : undefined} style={style}>
      {title != null && <p className="stg-title">{title}</p>}
      <div className="stg-view">
        {children}
        {pausable && (
          <button type="button" className="stg-pause" aria-pressed={paused} onClick={() => setPaused(!paused)}>
            {paused ? 'Play motion' : 'Pause motion'}
          </button>
        )}
      </div>
      <figcaption id={capId} className="stg-caption">{caption}</figcaption>
      {alternative != null && <div className={showAlternative ? 'stg-alt' : 'sr-only'}>{alternative}</div>}
    </figure>
  );
}

/** One colour key for the four AI families (the colours of the home map, the cases and the examples). Colour is never alone: every swatch has its name. */
export function FamilyKey({ label = 'AI families', className }: { label?: string; className?: string }) {
  return (
    <ul className={['stg-key', className].filter(Boolean).join(' ')} aria-label={label}>
      {TIERS.map((t) => (
        <li key={t.id}><span className="stg-sw swatch" style={{ background: t.color }} aria-hidden="true" />{t.label}</li>
      ))}
    </ul>
  );
}

/** The same for the eight kinds of harm. */
export function HarmKey({ label = 'Kinds of harm', className }: { label?: string; className?: string }) {
  return (
    <ul className={['stg-key', className].filter(Boolean).join(' ')} aria-label={label}>
      {RISKS.map((r) => (
        <li key={r.key}><span className="stg-sw swatch" style={{ background: r.color }} aria-hidden="true" />{r.label}</li>
      ))}
    </ul>
  );
}
