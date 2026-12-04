import { memo, useMemo } from 'react';
import type { LabDef } from '../../data/types';
import { LazyFigure } from './LazyFigure';
import { stackLayers } from './modelPics';
import './modelPics.css';

/**
 * The safeguards by stage, as five flat layers of equal size. Each safeguard shows whether it is on (the same state as its
 * switch) and the problems it fixes. A picture only: the switches in the list stay the control, and this list is text too.
 */
function Stack({ lab, s, m }: { lab: LabDef; s: Set<string>; m: Set<string> }) {
  const layers = useMemo(() => stackLayers(lab, s, m), [lab, s, m]);
  return (
    <LazyFigure minBlock={420}>
    <figure className="sk" aria-label="Safeguards by stage">
      <p className="sk-title">Safeguards by stage</p>
      <ol className="sk-layers">
        {layers.map((l) => (
          <li key={l.id} className="sk-layer">
            <p className="sk-stage">{l.label}</p>
            {l.items.length > 0 && (
              <ul className="sk-items">
                {l.items.map((it) => (
                  <li key={it.id} className={`sk-item${it.on ? ' on' : ''}`}>
                    <span className="sk-name">
                      <span className="sk-mark" aria-hidden="true">{it.on && <svg width="12" height="12" viewBox="0 0 12 12" focusable="false"><path d="M2.4 6.2l2.4 2.4 4.8-5" /></svg>}</span>
                      {it.label}
                      <span className="sk-state">{it.on ? 'On' : 'Off'}</span>
                    </span>
                    {it.fixes.length > 0 && (
                      <span className="sk-fixes">
                        <span className="sk-fixes-l">Fixes:</span>
                        {it.fixes.map((f) => (
                          <span key={f.id} className={`sk-fix${f.on ? ' on' : ''}`}>
                            {f.label}
                            {f.on && <span className="sk-fix-s">{f.handled ? 'handled' : 'not handled'}</span>}
                          </span>
                        ))}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ol>
    </figure>
    </LazyFigure>
  );
}

export const SafeguardStack = memo(Stack);
