import { Figure } from './shared';
import './dataModel.css';

export interface DataModelDiagramProps {
  caption?: string;
}

interface Entity { id: string; name: string; plain: string; fields: string[] }

/** Field names follow the graph schema. Nothing here is a rule fact. */
export const CHAIN: readonly Entity[] = [
  { id: 'instrument', name: 'Instrument', plain: 'A law, regulation or standard.', fields: ['id', 'name', 'jurisdiction', 'bindingness', 'markets', 'review status'] },
  { id: 'obligation', name: 'Obligation', plain: 'One duty inside an instrument.', fields: ['id', 'title', 'roles', 'effectiveFrom', 'effectiveUntil', 'provisionRefs', 'sourceUrl'] },
  { id: 'control', name: 'Control', plain: 'Something you do that meets duties, mapped as full or partial cover.', fields: ['id', 'name', 'category', 'mapped obligations'] },
  { id: 'evidence', name: 'Evidence type', plain: 'The kind of proof that shows a control works.', fields: ['id', 'name', 'artifactKinds'] },
];

export const SIDE: readonly Entity[] = [
  { id: 'change', name: 'Change event', plain: 'A dated record that a law was adopted, delayed, amended or replaced.', fields: ['id', 'date', 'effectiveDate', 'kind', 'affects'] },
  { id: 'version', name: 'Version', plain: 'A numbered snapshot of the whole graph, so you can ask what the rules said on a given date.', fields: ['graphVersion', 'asOf'] },
];

export const RELATIONS: readonly { from: string; relation: string; to: string }[] = [
  { from: 'Instrument', relation: 'contains many', to: 'Obligation' },
  { from: 'Obligation', relation: 'is met by (full or partial)', to: 'Control' },
  { from: 'Control', relation: 'is shown by', to: 'Evidence type' },
  { from: 'Change event', relation: 'touches', to: 'Instrument and Obligation' },
  { from: 'Version', relation: 'holds a snapshot of', to: 'every record above' },
];

const ARROWS = ['contains', 'met by', 'shown by'];

/** The change event is a layer above Instrument and Obligation (it touches both); every other side record is the base layer. */
export const isOverlay = (e: Entity) => e.id === 'change';

function Card({ e, num }: { e: Entity; num?: number }) {
  return (
    <div className="fcv-dm-card fcv-dmx-card">
      <span className="fcv-dm-head">{num !== undefined && <span className="fcv-j-num" aria-hidden="true">{num}</span>}<b>{e.name}</b></span>
      <span className="fcv-dm-plain">{e.plain}</span>
      <span className="fcv-dm-fields">{e.fields.map((f) => <code key={f}>{f}</code>)}</span>
    </div>
  );
}

/**
 * The data model as layers. The four-step chain is the middle layer; the change event is a plate above it (it touches the
 * instrument and the obligation) and the version is the base plate under all of it. From the container width of 760 px
 * the slabs carry a little isometric depth (offset edges, skewed plates, no motion); below that it is a plain list. Print
 * is flat. Every entity, field and relation comes from CHAIN, SIDE and RELATIONS, and the table alternative is unchanged.
 */
export function DataModelDiagram({ caption }: DataModelDiagramProps) {
  const text = caption ?? 'How the Obligation Graph connects: an instrument holds obligations, controls meet them, evidence types show the controls work. Change events and versions track how all of it moves over time.';
  return (
    <Figure
      title="The Obligation Graph data model"
      caption={text}
      className="fcv-dm"
      table={(
        <table className="fcv-table">
          <thead><tr><th scope="col">From</th><th scope="col">Relation</th><th scope="col">To</th></tr></thead>
          <tbody>{RELATIONS.map((r) => <tr key={r.from + r.to}><th scope="row">{r.from}</th><td>{r.relation}</td><td>{r.to}</td></tr>)}</tbody>
        </table>
      )}
      tableLabel="Data model relations"
    >
      <div className="fcv-dmx">
        <ol className="fcv-dmx-chain">
          {CHAIN.map((e, i) => (
            <li key={e.id} className="fcv-dmx-item">
              <Card e={e} num={i + 1} />
              {i < CHAIN.length - 1 && <span className="fcv-dmx-arrow" aria-hidden="true"><span>{ARROWS[i]}</span></span>}
            </li>
          ))}
        </ol>
        <p className="fcv-dmx-time"><span>over time, across all four</span></p>
        <ul className="fcv-dmx-plates fcv-dmx-over">
          {SIDE.filter(isOverlay).map((e) => <li key={e.id} className="fcv-dmx-plate fcv-dmx-plate--change"><Card e={e} /></li>)}
        </ul>
        <ul className="fcv-dmx-plates fcv-dmx-base">
          {SIDE.filter((e) => !isOverlay(e)).map((e) => <li key={e.id} className="fcv-dmx-plate fcv-dmx-plate--base"><Card e={e} /></li>)}
        </ul>
      </div>
    </Figure>
  );
}
