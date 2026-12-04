import { memo, useMemo } from 'react';
import type { Lens } from '../../data/frameworks';
import { LazyFigure } from './LazyFigure';
import { classificationFacts, frameworkOrder } from './modelLogic';
import './modelPics.css';

/** All ten frameworks in one strip: the name, the colour of its category and the classification, as written in the data. */
function Strip({ labId, lens }: { labId: string; lens: Lens }) {
  const facts = useMemo(() => { const order = frameworkOrder(lens); return classificationFacts(order, labId, order.length); }, [labId, lens]);
  return (
    <LazyFigure minBlock={300}>
    <ul className="cs" aria-label="Classification in every framework">
      {facts.map((f) => (
        <li key={f.id} className="cs-pill" style={{ borderInlineStartColor: f.color }}>
          <span className="cs-fw"><span className="swatch" style={{ background: f.color }} aria-hidden="true" />{f.label}</span>
          <span className="cs-status">{f.status}</span>
        </li>
      ))}
    </ul>
    </LazyFigure>
  );
}

export const ClassificationStrip = memo(Strip);
