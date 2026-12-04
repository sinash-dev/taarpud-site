import { useMemo, useState } from 'react';
import { Disclosure, DISCLOSURE_GROUP, OpenAll } from '../../components/ui/Disclosure';
import { holdsKeyFact } from '../../components/ui/logic';
import { copyText, toast } from '../../components/Toast';
import { FRAMEWORKS, FW_BY_ID, type FwId } from '../../data/frameworks';
import { LEVEL, gapParts, gapText, levelSentence, pairRows, rowWords, type PairRow } from './logic';
import './compare.css';

/** A and B are told apart by shape and letter (circle "A", square "B"), never by colour alone. */
function Mark({ which }: { which: 'a' | 'b' }) {
  return <span className={`cmp-mk cmp-mk--${which}`} aria-hidden>{which === 'a' ? 'A' : 'B'}</span>;
}

function Axis({ row }: { row: PairRow }) {
  return (
    <div className="cmp-axis" aria-hidden>
      {LEVEL.map((l, step) => (
        <span key={l} className="cmp-step">
          {row.a[0] === step && <Mark which="a" />}
          {row.b[0] === step && <Mark which="b" />}
        </span>
      ))}
    </div>
  );
}

function RowProse({ row, have, extra }: { row: PairRow; have: FwId; extra: FwId }) {
  if (row.gap) {
    const p = gapParts(row, have, extra);
    return (
      <>
        <p>{p.ask}</p>
        <p className="muted">{p.have}</p>
      </>
    );
  }
  return (
    <>
      <p>{levelSentence(have, row.a)}</p>
      <p>{levelSentence(extra, row.b)}</p>
    </>
  );
}

function FrameworkSelect({ value, onChange, label }: { value: FwId; onChange: (f: FwId) => void; label: string }) {
  return (
    <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value as FwId)}>
      {FRAMEWORKS.map((f) => <option key={f.id} value={f.id}>{f.short}</option>)}
    </select>
  );
}

/** Gap finder as paired marks: one row per topic (11), rows with a gap first, the sentences in the row, a table as the text version. */
export function PairedRows({ initial }: { initial: FwId }) {
  const [extra, setExtra] = useState<FwId>(initial);
  const [have, setHave] = useState<FwId>(initial === 'nist' ? 'eu' : 'nist');
  const rows = useMemo(() => pairRows(have, extra), [have, extra]);
  const gapCount = rows.filter((r) => r.gap).length;
  const haveName = FW_BY_ID[have].short;
  const extraName = FW_BY_ID[extra].short;

  return (
    <div className="gap cmp-pair" {...{ [DISCLOSURE_GROUP]: '' }}>
      <div className="gap-pick">
        <label>If you already comply with <FrameworkSelect value={have} onChange={setHave} label="Framework you already comply with (A)" /></label>
        <label>what extra does <FrameworkSelect value={extra} onChange={setExtra} label="Framework that may ask more (B)" /> ask?</label>
        <button type="button" className="btn" onClick={async () => { if (await copyText(`${extraName} compared with ${haveName}\n\n${gapText(have, extra)}\n`)) toast('Gaps copied'); }}>Copy</button>
        <OpenAll openLabel="Open all rows" closeLabel="Close all rows" className="btn" />
      </div>

      <p className="cmp-key">
        <span className="cmp-key-i"><Mark which="a" /> <b>A</b> {haveName}, the one you already follow</span>
        <span className="cmp-key-i"><Mark which="b" /> <b>B</b> {extraName}, the one that may ask more</span>
      </p>
      <p className="cmp-status" role="status" aria-live="polite">
        {gapCount === 0
          ? `No topic where ${extraName} is two or more levels firmer than ${haveName}.`
          : `${gapCount === 1 ? '1 topic' : `${gapCount} topics`} where ${extraName} is two or more levels firmer than ${haveName}, listed first.`}
      </p>

      <figure className="cmp-fig">
        <div className="cmp-scale" aria-hidden>
          <span className="cmp-scale-sp" />
          <div className="cmp-scale-in">{LEVEL.map((l) => <span key={l}>{l}</span>)}</div>
        </div>
        <ol className="cmp-rows">
          {rows.map((r) => (
            <li key={r.id} className={`cmp-row${r.gap ? ' is-gap' : ''}`}>
              <div className="cmp-head">
                <h3 className="cmp-topic">{r.label}</h3>
                {r.gap && <span className="cmp-flag">Gap: B asks for more</span>}
              </div>
              <Axis row={r} />
              <p className="cmp-words">{rowWords(r.a[0], r.b[0])}</p>
              <Disclosure as="h4" summary={r.gap ? 'What the gap is' : 'What each says'} open={r.gap || holdsKeyFact(r.a[1], r.b[1])} className="cmp-disc">
                <RowProse row={r} have={have} extra={extra} />
              </Disclosure>
            </li>
          ))}
        </ol>
        <figcaption className="small muted">
          Each row is one topic. A and B mark how firmly the two frameworks address it, on the four steps of the rubric above; nothing is added up. The strength scores are our editorial judgement to support learning, not a legal assessment.
        </figcaption>
      </figure>

      <Disclosure as="h3" summary="View as a table" className="cmp-tab-disc">
        <div className="scroll-x" tabIndex={0} role="region" aria-label="Topics, levels and gaps for A and B, scrolls sideways">
          <table className="cmp-eq">
            <caption className="sr-only">Level of A and of B for each topic, with the gap sentence where B is two or more levels firmer</caption>
            <thead><tr><th scope="col">Topic</th><th scope="col">A: {haveName}</th><th scope="col">B: {extraName}</th><th scope="col">Gap</th></tr></thead>
            <tbody>
              {rows.map((r) => {
                const p = gapParts(r, have, extra);
                return (
                  <tr key={r.id}>
                    <th scope="row">{r.label}</th>
                    <td>{LEVEL[r.a[0]]} ({r.a[0]})</td>
                    <td>{LEVEL[r.b[0]]} ({r.b[0]})</td>
                    <td>{r.gap ? `${p.ask} ${p.have}` : 'No gap of two levels or more.'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Disclosure>
    </div>
  );
}
