import type { CSSProperties } from 'react';
import { STAGES, TEMPLATES, type Template } from '../../data/templates';
import { packTone } from './thumbKind';
import './toolkit.css';

/** "3 templates" for a stage: the number of chips under it, counted from the same list the chips come from. */
export const stageCount = (n: number) => `${n} ${n === 1 ? 'template' : 'templates'}`;

/**
 * "Which template, at which stage": five stages in order, drawn as a chevron path from left to right (from top to bottom
 * below 860 px; the chevrons mirror in right-to-left pages, because the path follows the reading direction). Each
 * stage heads its own list of templates; every template is a real button that opens its preview. Nothing here moves.
 */
export function StageMap({ onOpen }: { onOpen: (t: Template) => void }) {
  return (
    <ol className="tkm" aria-label="Stages">
      {STAGES.map((st, i) => {
        const items = TEMPLATES.filter((t) => t.stage === st.id);
        return (
          <li key={st.id} className="tk-stage tkm-st">
            <div className="tkm-h">
              <span className="tkm-n" aria-hidden="true">{i + 1}</span>
              <span className="tkm-t"><b>{st.title}</b><span className="tkm-ct">{stageCount(items.length)}</span></span>
            </div>
            <div className="tkm-body">
              <p className="small muted">{st.q}</p>
              <ul>
                {items.map((t) => (
                  <li key={t.file}><button type="button" className={`tk-chip ${t.pack ? 'pack' : ''}`} style={t.pack ? ({ '--tk-c': packTone(t.pack) } as CSSProperties) : undefined} onClick={() => onOpen(t)}>{t.title}{t.pack && <span className="tk-chip-p">{t.pack}</span>}</button></li>
                ))}
              </ul>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
