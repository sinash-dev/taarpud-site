/**
 * The home page's compliance dashboard over the one sample list. Every figure is computed from the rows on each render.
 * The prerendered page is the start state; controls appear once the script runs, and nothing is ever sent.
 */
import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { home } from '../../content/pages';
import { exampleHref, scanHref } from '../../data/site';
import type { Lang } from '../../i18n';
import { extProps } from '../../site/links';
import { flushSync } from 'react-dom';
import { ROWS, figures, worklist, type Filter, type Origin, type Row, type Sort } from './data';
import { Detail, Email, Panel, RegisterFile, type Open } from './Panel';
import { RiskPicture } from './RiskPicture';
import { SCREENED, bpoOf, canContact, evidenceOf, isVerified, useText } from './records';
import { AREAS, CLASSES, EMAIL, HEAD, KPI, LIST, ORIGINS, REGISTER, STATUS } from './text';
import './dashboard.css';

const FIRST = 8;

/** Heading, lead, callouts and buttons are the approved copy of the home page; the screen's own words are in text.ts. */
export function Dashboard({ lang, text }: { lang: Lang; text: ReturnType<typeof home>['dashboard'] }) {
  const [live, setLive] = useState(false);
  const [rows, setRows] = useState<readonly Row[]>(ROWS);
  const [filter, setFilter] = useState<Filter>(null);
  const [origin, setOrigin] = useState<Origin | ''>('');
  const [all, setAll] = useState(false);
  const [sort, setSort] = useState<Sort>('risk');
  const [long, setLong] = useState(false);
  const [open, setOpen] = useState<Open | null>(null);
  /** what the visitor did, newest first */
  const [asked, setAsked] = useState<readonly string[]>([]);
  const [added, setAdded] = useState<readonly string[]>([]);
  const [said, setSaid] = useState('');
  const [confirmed, setConfirmed] = useState<readonly string[]>([]);
  const view = useRef<HTMLButtonElement>(null);
  useEffect(() => setLive(true), []);

  const f = figures(rows);
  const list = worklist(rows, filter, all, sort, origin);
  // the short list: the red flags first, whatever the sorting
  const flags = list.filter((r) => r.state === 'flag');
  const ordered = long || filter ? list : [...flags, ...list.filter((r) => r.state !== 'flag')];
  const shown = long || filter ? ordered : ordered.slice(0, FIRST);
  // a phone's is shorter: the red flags and one row to contact a BPO from. The style sheet hides the others, so the list
  // is as long before the script runs as after it.
  const contact = shown.find((r) => canContact(r) && r.attestation === 'open');
  const onPhone = new Set(flags.length ? [...flags, ...(contact ? [contact] : [])] : shown);
  const short = !long && !filter;
  const phoneCount = shown.filter((r) => !short || onPhone.has(r)).length;
  const row = open && open.view !== 'export' ? rows.find((r) => r.name === open.name)! : null;
  /** the register's entries, those just added first */
  const entries = [
    ...added.map((n) => rows.find((r) => r.name === n)!),
    ...worklist(rows, null, true, 'risk').filter((r) => r.inRegister && !added.includes(r.name)),
  ];
  const change = (name: string, to: Partial<Row>) => setRows((now) => now.map((r) => (r.name === name ? { ...r, ...to } : r)));
  const show = (next: Open) => { setSaid(''); setOpen(next); };
  const addToRegister = (r: Row) => {
    if (r.inRegister) return;
    change(r.name, { inRegister: true });
    setAdded((a) => [r.name, ...a]);
    setSaid(REGISTER.added(r.name, f.registered + 1, f.uses));
  };
  const request = (r: Row) => {
    if (r.attestation !== 'requested') change(r.name, { attestation: 'requested' });
    setAsked((a) => [r.name, ...a]);
    setSaid(EMAIL.requested);
  };

  const kpis: [key: string, label: string, value: ReactNode, note?: string][] = [
    ['screened', KPI.screened, f.screened],
    ['uses', KPI.uses, f.uses],
    ['undeclared', KPI.undeclared(f.uses), f.undeclared, KPI.inHouse(f.undeclaredInHouse)],
    ['attested', KPI.attested, f.attested, KPI.of(f.uses)],
    ['register', KPI.register, `${f.share}%`, KPI.registerOf(f.registered, f.uses)],
  ];
  const example = { href: exampleHref(), ...extProps(exampleHref()) };
  const scan = { href: scanHref(), ...extProps(scanHref()) };

  return (
    <section className="dash" id="dashboard" data-tone="black" aria-labelledby="dash-h">
      {/* the screen's words are English only; the German page says so to a screen reader */}
      <div className="bp-wrap" lang={lang === 'en' ? undefined : 'en'}>
        <h2 id="dash-h" className="dash-h">{text.heading}</h2>
        <p className="dash-lead">{text.lead}</p>

        <div className="dash-screen" data-live={live || undefined}>
          <div className="dash-head">
            <div>
              <p className="dash-title">{HEAD.title}</p>
              <p className="dash-inventory">{HEAD.inventory}</p>
            </div>
            <ul>
              <li className="dash-pill">{HEAD.source}</li>
              <li>{HEAD.screened} {SCREENED}</li>
              <li>{HEAD.coverage(f.assessed, f.screened)}</li>
              <li className="dash-pill dash-sample">{text.sample}</li>
            </ul>
          </div>

          <ul className="dash-kpis" aria-label={KPI.label}>
            {kpis.map(([key, label, value, note]) => (
              <li key={key} data-kpi={key}>
                <span>{label}</span>
                <b>{value}</b>
                {note && <small>{note}</small>}
                {key === 'register' && <i className="dash-progress" aria-hidden="true"><i style={{ width: `${f.share}%` }} /></i>}
              </li>
            ))}
          </ul>

          <RiskPicture rows={rows} filter={filter} onFilter={setFilter} live={live} />

          <div className="dash-work">
            <div className="dash-bar">
              <h3>{LIST.heading}</h3>
              <p className="dash-hint dash-count" aria-live="polite">
                <span className="dash-wide">{LIST.count(shown.length, rows.length)}</span>
                <span className="dash-narrow">{LIST.count(phoneCount, rows.length)}</span>
              </p>
              {live && (
                <div className="dash-tools">
                  {filter ? (
                    <p className="dash-filter">
                      <span>{LIST.filtered(filter.by === 'cls' ? CLASSES[filter.value] : AREAS[filter.value])}</span>
                      <button type="button" className="dash-btn" onClick={() => {
                        // this button goes with the filter: the keyboard moves to what takes its place
                        flushSync(() => setFilter(null));
                        view.current!.focus();
                      }}>{LIST.clear}</button>
                    </p>
                  ) : (
                    <div className="dash-seg" role="group" aria-label={LIST.view}>
                      <button type="button" ref={view} aria-pressed={!all} onClick={() => setAll(false)}>{LIST.attention} {f.attention}</button>
                      <button type="button" aria-pressed={all} onClick={() => setAll(true)}>{LIST.all} {f.screened}</button>
                    </div>
                  )}
                  <label>
                    <span>{LIST.origin}</span>
                    <select name="origin" value={origin} onChange={(e) => setOrigin(e.target.value as Origin | '')}>
                      <option value="">{LIST.anyOrigin}</option>
                      {Object.entries(ORIGINS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                    </select>
                  </label>
                  <label>
                    <span>{LIST.sort}</span>
                    <select name="sort" value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
                      {Object.entries(LIST.sorts).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                    </select>
                  </label>
                </div>
              )}
            </div>
            {/* the roles are written out because the narrow layout turns rows into cards */}
            <table className="dash-table" role="table">
              <caption className="sr-only">{LIST.caption}</caption>
              <thead role="rowgroup">
                <tr role="row">
                  {Object.values(LIST.columns).map((c) => <th key={c} scope="col" role="columnheader">{c}</th>)}
                </tr>
              </thead>
              <tbody role="rowgroup">
                {shown.map((r) => (
                  <tr key={r.name} role="row" data-app={r.name} data-cls={r.cls} data-more={(short && !onPhone.has(r)) || undefined}
                    onClick={live ? (e) => {
                      if ((e.target as Element).closest('button')) return;
                      e.currentTarget.querySelector<HTMLElement>('.dash-name')!.focus();
                      show({ view: 'detail', name: r.name });
                    } : undefined}>
                    <th scope="row" role="rowheader">
                      {live ? (
                        <button type="button" className="dash-name" aria-haspopup="dialog" onClick={() => show({ view: 'detail', name: r.name })}>{r.name}</button>
                      ) : <span className="dash-name">{r.name}</span>}
                      <small>{AREAS[r.area]}</small>
                    </th>
                    <td role="cell" data-label={LIST.columns.origin}>
                      <span className="dash-origin" data-origin={r.origin}>{ORIGINS[r.origin]}</span>
                    </td>
                    <td role="cell" data-label={LIST.columns.use}>{useText(r)}</td>
                    <td role="cell" data-label={LIST.columns.cls}><span className="dash-cls" data-cls={r.cls}>{CLASSES[r.cls]}</span></td>
                    <td role="cell" data-label={LIST.columns.evidence}>
                      <span className="dash-ev" data-verified={isVerified(r) || undefined}>{STATUS.evidence(evidenceOf(r).length, isVerified(r))}</span>
                    </td>
                    <td role="cell" data-label={LIST.columns.attest}>
                      {r.cls === 'none' ? <small>{STATUS.nothingToAttest}</small> : (
                        <>
                          <span className="dash-att-row">
                          <span className="dash-att" data-att={r.attestation}>{STATUS.attestation[r.attestation]}</span>
                          {live && canContact(r) && (
                            <button type="button" className="dash-act" aria-haspopup="dialog" onClick={() => show({ view: 'email', name: r.name })}
                              aria-label={`${r.attestation === 'requested' ? STATUS.remind : STATUS.contact}: ${r.name}`}>
                              {r.attestation === 'requested' ? STATUS.remind : STATUS.contact}
                            </button>
                          )}
                          </span>
                        </>
                      )}
                    </td>
                    <td role="cell" data-label={LIST.columns.register}>
                      {!r.ai ? <small>{r.cls === 'none' ? STATUS.noAction : STATUS.afterAnswer}</small> : live ? (
                        // one button before and after, so the keyboard stays where it is
                        <button type="button" className="dash-act" aria-disabled={r.inRegister} onClick={() => addToRegister(r)}
                          aria-label={`${r.inRegister ? STATUS.inRegister : STATUS.addToRegister}: ${r.name}`}>
                          {r.inRegister ? STATUS.inRegister : STATUS.addToRegister}
                        </button>
                      ) : <span>{r.inRegister ? STATUS.inRegister : STATUS.notInRegister}</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!shown.length && <p className="dash-empty">{LIST.empty(!!origin)}</p>}
            {live && !filter && list.length > phoneCount && (
              <button type="button" className={`dash-btn dash-more${list.length > FIRST ? '' : ' dash-narrow'}`} aria-expanded={long} onClick={() => setLong(!long)}>
                {long ? LIST.fewer : LIST.showAll(list.length)}
              </button>
            )}
          </div>

          <div className="dash-register">
            <div>
              <h3>{REGISTER.heading}</h3>
              <p>{REGISTER.text}</p>
            </div>
            <div className="dash-register-count">
              <p><b>{KPI.registerOf(f.registered, f.uses)}</b></p>
              <div className="dash-progress" role="progressbar" aria-label={KPI.register} aria-valuemin={0} aria-valuemax={f.uses} aria-valuenow={f.registered}>
                <i style={{ width: `${f.share}%` }} />
              </div>
            </div>
            {live && <button type="button" className="dash-btn dash-btn-solid" aria-haspopup="dialog" onClick={() => show({ view: 'export' })}>{REGISTER.export}</button>}
          </div>
          <p role="status" className="sr-only">{open ? '' : said}</p>
        </div>

        <div className="dash-after">
          <p>{text.signOff}</p>
          <a className="bp-btn bp-btn-solid" {...scan}>{text.button}</a>
          <a className="bp-btn bp-btn-line" {...example}>{text.second}</a>
        </div>
      </div>

      {open && (
        <Panel view={open.view} status={said} onClose={() => setOpen(null)}
          title={!row ? REGISTER.dialog : open.view === 'email' ? EMAIL.heading(bpoOf(row)) : row.name}>
          {!row ? <RegisterFile entries={entries} />
            : open.view === 'email' ? <Email row={row} onSend={() => request(row)} onBack={() => show({ view: 'detail', name: row.name })} />
              : <Detail row={row} sent={asked.filter((n) => n === row.name).length} added={added.includes(row.name)}
                  confirmed={confirmed.includes(row.name)}
                  onConfirm={() => { if (!confirmed.includes(row.name)) { setConfirmed((c) => [...c, row.name]); setSaid(STATUS.confirmedSaid); } }}
                  onContact={() => show({ view: 'email', name: row.name })} onRegister={() => addToRegister(row)} />}
        </Panel>
      )}
    </section>
  );
}
