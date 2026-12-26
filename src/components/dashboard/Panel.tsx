/** The one dialog: an application's detail, the email to its BPO, or the register update file. */
import { useEffect, useRef, type ReactNode } from 'react';
import type { Row } from './data';
import { AS_OF, bpoOf, canContact, emailOf, evidenceOf, historyOf, isRedFlag, nextStep, registerLine, whatText } from './records';
import { AREAS, CLASSES, DETAIL, EMAIL, ORIGINS, REGISTER, RULES, STATUS } from './text';

export type Open = { view: 'detail' | 'email'; name: string } | { view: 'export' };

export function Panel({ title, view, onClose, status, children }: {
  title: string;
  view: string;
  onClose: () => void;
  status: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  // showModal gives the focus trap, Escape and the way back to what opened it
  useEffect(() => {
    if (!ref.current!.open) ref.current!.showModal();
  }, []);
  // another view in the same dialog: what was focused is gone, so start at its heading
  useEffect(() => {
    heading.current!.focus();
  }, [view]);
  return (
    <dialog ref={ref} className="dash-dialog" data-view={view} aria-labelledby="dash-dialog-h" onClose={onClose}
      onClick={(e) => { if (e.target === ref.current) ref.current.close(); }}>
      <div className="dash-dialog-body">
        <div className="dash-dialog-head">
          <h3 id="dash-dialog-h" ref={heading} tabIndex={-1}>{title}</h3>
          <button type="button" className="dash-btn" onClick={() => ref.current!.close()}>{DETAIL.close}</button>
        </div>
        <p role="status" className="dash-said">{status}</p>
        {children}
      </div>
    </dialog>
  );
}

export function Detail({ row: r, sent, confirmed, added, onConfirm, onContact, onRegister }: {
  row: Row;
  sent: number;
  confirmed: boolean;
  added: boolean;
  onConfirm: () => void;
  onContact: () => void;
  onRegister: () => void;
}) {
  const evidence = evidenceOf(r);
  return (
    <>
      <p className="dash-meta">{[r.id, r.vendor || ORIGINS.inhouse, AREAS[r.area], bpoOf(r)].join(' · ')}</p>
      <p className="dash-tags">
        <span className="dash-cls" data-cls={r.cls}>{CLASSES[r.cls]}</span>
        <span className="dash-pill">{ORIGINS[r.origin]}</span>
        {r.ai && <span className="dash-pill">{r.declared ? DETAIL.declared : DETAIL.undeclared}</span>}
        {r.cls !== 'none' && <span className="dash-pill">{DETAIL.attestation(STATUS.attestation[r.attestation])}</span>}
        {r.inRegister && <span className="dash-pill">{STATUS.inRegister}</span>}
      </p>
      <div className="dash-next">
        <h4>{DETAIL.next}</h4>
        <p>{nextStep(r)}</p>
        {isRedFlag(r) && <p>{DETAIL.owner(bpoOf(r))}</p>}
        <div className="dash-actions">
          {isRedFlag(r) && (
            <button type="button" className="dash-btn dash-btn-solid" aria-disabled={confirmed} onClick={onConfirm}>
              {confirmed ? STATUS.flagConfirmed : STATUS.confirmFlag}
            </button>
          )}
          {canContact(r) && (
            <button type="button" className="dash-btn dash-btn-solid" onClick={onContact}>
              {r.attestation === 'requested' ? STATUS.remind : STATUS.contact}
            </button>
          )}
          {r.ai && (
            <button type="button" className="dash-btn" aria-disabled={r.inRegister} onClick={onRegister}>
              {r.inRegister ? STATUS.inRegister : STATUS.addToRegister}
            </button>
          )}
        </div>
      </div>
      <h4>{DETAIL.what}</h4>
      <p>{whatText(r)}</p>
      <h4>{DETAIL.why}</h4>
      <p>{RULES[r.cls]}</p>
      <h4>{DETAIL.evidence}</h4>
      {evidence.length ? (
        <ul className="dash-evidence">
          {evidence.map((e) => (
            <li key={e.source}>
              <p><strong>{e.source}</strong> <span>{e.date}</span></p>
              <p>{e.summary}</p>
              <p className="dash-meta">{e.by ?? DETAIL.notVerified}</p>
            </li>
          ))}
        </ul>
      ) : <p>{DETAIL.noEvidence}</p>}
      <h4>{DETAIL.history}</h4>
      <ol className="dash-history">
        {historyOf(r, { sent, confirmed, added }).map(([date, event], i) => (
          <li key={`${i}${event}`}><span>{date}</span> {event}</li>
        ))}
      </ol>
    </>
  );
}

export function Email({ row: r, onSend, onBack }: { row: Row; onSend: () => void; onBack: () => void }) {
  const m = emailOf(r);
  return (
    <>
      <p className="dash-meta">{EMAIL.intro}</p>
      <dl className="dash-mail-head">
        <div><dt>{EMAIL.to}</dt><dd>{m.to}</dd></div>
        <div><dt>{EMAIL.subject}</dt><dd>{m.subject}</dd></div>
      </dl>
      <div className="dash-mail-body">{m.body}</div>
      <div className="dash-actions">
        <a className="dash-btn dash-btn-solid" href={m.href} onClick={onSend}>{EMAIL.open}</a>
        <button type="button" className="dash-btn" onClick={onBack}>{EMAIL.back}</button>
      </div>
    </>
  );
}

/** three rows of the file, the newest entries first */
const PREVIEW = 3;
export function RegisterFile({ entries }: { entries: readonly Row[] }) {
  const more = entries.length - PREVIEW;
  return (
    <>
      <p className="dash-meta">{REGISTER.dialogText}</p>
      <p className="dash-file">{REGISTER.fileName(AS_OF)}</p>
      <table className="dash-rows">
        <thead>
          <tr>{REGISTER.columns.map((c) => <th key={c} scope="col">{c}</th>)}</tr>
        </thead>
        <tbody>
          {entries.slice(0, PREVIEW).map((r) => {
            const [id, value] = registerLine(r);
            return <tr key={id}><td>{id}</td><td>{value}</td></tr>;
          })}
        </tbody>
      </table>
      {more > 0 && <p className="dash-meta">{REGISTER.more(more)}</p>}
      <p>{REGISTER.alongside}</p>
    </>
  );
}
