import { useMemo, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { FamilyKey, Stage } from '../../components/stage';
import { Icon } from '../../components/companies/icons';
import { OUTCOME_LABEL, type Case } from '../../data/cases';
import { TIER_BY_ID } from '../../data/risks';
import { url } from '../../lib/util';
import { stepIndex, tallestStack, yearColumns } from './timelineLogic';
import './timeline.css';

/**
 * The cases on a true time axis: one column for every year (so spacing is in proportion), one dot for every case
 * stacked in its year, coloured by AI family. Left to right is earlier to later, whatever the page direction.
 * Each dot is a button: it shows its card on hover or focus, and opens the case's row in the list when activated
 * (on a touch screen the first tap shows the card and the second opens the row). Below 860 px the years run down the page.
 * `all` is the whole library: it sets the plot's height, so the figure does not change size when filters do.
 */
export function Timeline({ shown, all, min, max, onOpen }: { shown: Case[]; all: readonly Case[]; min: number; max: number; onOpen: (c: Case) => void }) {
  const cols = useMemo(() => yearColumns(shown, min, max), [shown, min, max]);
  const rows = useMemo(() => tallestStack(all), [all]);
  const flat = useMemo(() => cols.flatMap((c) => c.items), [cols]);
  const [card, setCard] = useState<Case | null>(null);
  const [cur, setCur] = useState<string | null>(null);
  const btns = useRef<Record<string, HTMLButtonElement | null>>({});
  const how = useRef<string>('key');
  const wasShown = useRef(false);

  const shownCard = card && flat.includes(card) ? card : null;
  const tab = cur && flat.some((c) => c.title === cur) ? cur : flat[0]?.title;

  const onKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    how.current = 'key';
    const to = stepIndex(e.key, i, flat.length);
    if (to == null) return;
    e.preventDefault();
    const c = flat[to];
    setCur(c.title);
    btns.current[c.title]?.focus();
  };

  return (
    <Stage
      className="tlx"
      title="Cases by year"
      caption="One dot is one case. Colour shows the AI family. Time runs left to right, earliest first."
    >
      <FamilyKey className="tlx-key" />
      <div className="tlx-scroll scroll-x">
        <ol className="tlx-plot" aria-label="Cases by year" style={{ '--rows': rows, '--years': cols.length } as CSSProperties}>
          {cols.map(({ year, items }) => (
            <li key={year} className={`tlx-year${items.length ? '' : ' is-empty'}`} aria-hidden={items.length ? undefined : true}>
              <span className="tlx-yr">{year}</span>
              <ul className="tlx-dots" aria-label={items.length ? `${year}, ${items.length === 1 ? '1 case' : `${items.length} cases`}` : undefined}>
                {items.map((c) => {
                  const i = flat.indexOf(c);
                  const fam = TIER_BY_ID[c.family];
                  return (
                    <li key={c.title}>
                      <button
                        ref={(el) => { btns.current[c.title] = el; }}
                        type="button"
                        className={`tlx-dot${shownCard === c ? ' on' : ''}`}
                        tabIndex={tab === c.title ? 0 : -1}
                                                onPointerDown={(e) => { how.current = e.pointerType; wasShown.current = shownCard === c; }}
                        onPointerEnter={(e) => { if (e.pointerType === 'mouse') setCard(c); }}
                        onFocus={() => { setCard(c); setCur(c.title); }}
                        onKeyDown={(e) => onKey(e, i)}
                        onClick={() => { if (how.current === 'touch' && !wasShown.current) { setCard(c); return; } onOpen(c); }}
                      >
                        <span className="sr-only">{c.title}, {c.year}, {fam.label}</span>
                        <span className="tlx-pip" style={{ background: fam.color }} aria-hidden="true" />
                      </button>
                    </li>
                  );
                })}
              </ul>
            </li>
          ))}
        </ol>
      </div>
      <div className="tlx-card">
        {shownCard ? (
          <>
            <p className="tlx-card-h">
              <span className="tlx-card-y mono">{shownCard.year}</span>
              <span className="tlx-card-t">{shownCard.title}</span>
            </p>
            <p className="tlx-card-m">
              <span className="swatch" style={{ background: TIER_BY_ID[shownCard.family].color }} aria-hidden="true" />
              {TIER_BY_ID[shownCard.family].label}
              <span className="tlx-card-sep" aria-hidden="true"> · </span>{OUTCOME_LABEL[shownCard.type]}
              <span className="tlx-card-sep" aria-hidden="true"> · </span>{shownCard.jur}
            </p>
            <p className="tlx-card-x">{shownCard.text}</p>
            <div className="tlx-card-a">
              <button type="button" className="btn btn-sm" onClick={() => onOpen(shownCard)}>Show in the list<span className="sr-only">: {shownCard.title}</span></button>
              <a href={url(`/model/${shownCard.lab.id}`)}>See it in: {shownCard.lab.app}<Icon name="arrow" size={16} className="ico-end" /></a>
            </div>
          </>
        ) : (
          <p className="tlx-card-x">Point at a dot to read the case.</p>
        )}
      </div>
    </Stage>
  );
}
