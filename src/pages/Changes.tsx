import { useEffect, useMemo, useState } from 'react';
import { ReviewBadge } from '../components/ReviewBadge';
import { SHOW_DRAFT_LABELS } from '../lib/draftLabels';
import { Disclosure, DISCLOSURE_GROUP, OpenAll } from '../components/ui/Disclosure';
import { Entry, EntryList } from '../components/ui/Entry';
import { PageHeader } from '../components/ui/PageHeader';
import { countOf } from '../components/ui/logic';
import { BRAND_NAME, fmtDate } from '../data/site';
import { changes, byId, graphMeta, instruments } from '../lib/graph';
import type { GraphChange, GraphObligation } from '../lib/graph';
import { jurisdictionOptions, kindLabel, matchesJurisdiction, whatThisMeans } from '../lib/changeText';
import { todayUtc } from '../lib/graphCore';
import { useMarkGraphSeen } from '../lib/useGraphSeen';
import { BASE, url } from '../lib/util';
import { groupChanges, groupOf } from './changes/logic';
import { ChangeLanes } from './changes/ChangeLanes';
import { leadWithNewest } from './changes/lanesLogic';
import './changes/changes.css';
import { Icon } from '../components/companies/icons';

const NARROW = '(max-width: 639px)';
/** Below 640 px the figure is not drawn; the list then starts with the three newest entries. */
function useNarrow(): boolean {
  const [narrow, setNarrow] = useState(() => typeof matchMedia === 'function' && matchMedia(NARROW).matches);
  useEffect(() => {
    if (typeof matchMedia !== 'function') return;
    const mq = matchMedia(NARROW);
    const on = () => setNarrow(mq.matches);
    on();
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return narrow;
}

const obligationAnchor = (changeId: string, obligationId: string) => `${changeId}__${obligationId}`;

function Affected({ change, items }: { change: GraphChange; items: { o: GraphObligation; short: string }[] }) {
  if (!items.length) return null;
  return (
    <Disclosure as="h4" watchId={change.id} summary={`Affected obligations (${items.length})`} count={countOf(items.length, 'duty', 'duties')} className="chg-det">
      <ul className="chg-ob">
        {items.map(({ o, short }) => (
          <li key={o.id} id={obligationAnchor(change.id, o.id)}>
            <b>{o.title}</b>
            <span className="muted"> {short}{o.provisionRefs.length ? `, ${o.provisionRefs.join('; ')}` : ''}. </span>
            <a href={o.sourceUrl} target="_blank" rel="noopener noreferrer">Source<span className="sr-only"> for {o.title} (opens in a new tab)</span><Icon name="external" size={16} className="ico-end" /></a>
          </li>
        ))}
      </ul>
    </Disclosure>
  );
}

export default function Changes() {
  const meta = graphMeta();
  const changedBefore = useMarkGraphSeen();
  const [filter, setFilter] = useState('all');
  const today = todayUtc();

  const inst = useMemo(() => new Map(instruments().map((i) => [i.id, i])), []);
  const all = useMemo(() => changes(), []);
  const options = useMemo(() => jurisdictionOptions([...new Set(all.map((c) => inst.get(c.instrumentId)?.jurisdiction).filter((j): j is string => !!j))]), [all, inst]);
  const shown = all.filter((c) => matchesJurisdiction(inst.get(c.instrumentId)?.jurisdiction ?? '', filter));
  const narrow = useNarrow();
  const groups = useMemo(() => {
    if (!narrow || shown.length <= 3) return groupChanges(shown, today);
    const { lead, rest } = leadWithNewest(shown);
    return [{ id: 'newest', label: 'Newest', items: lead }, ...groupChanges(rest, today)];
  }, [shown, today, narrow]);
  const upcoming = all.filter((c) => groupOf(c, today) === 'upcoming').length;

  // the page loads late, so jump to a linked item (feed links use #<change id>) once it exists
  useEffect(() => {
    const id = decodeURIComponent(location.hash.slice(1));
    if (id) document.getElementById(id)?.scrollIntoView();
  }, []);

  return (
    <div className="wrap chg-page" style={{ padding: '30px 0 44px' }} {...{ [DISCLOSURE_GROUP]: '' }}>
      <PageHeader
        trail={[{ label: 'About' }, { label: 'What changed' }]}
        title="What changed"
        lead={(
          <>
            {changedBefore && <p><span className="pill new-badge">Changed since your last visit</span></p>}
            <p>Changes to AI rules, newest first. The data comes from the <a href={url('/about')}>operator</a>’s AI Obligation Graph. {SHOW_DRAFT_LABELS ? 'Items that a person has not yet checked are labelled as drafts.' : 'Its items were drafted with AI help and have not yet been checked by a person.'}</p>
          </>
        )}
        facts={[
          { label: 'Changes listed', value: all.length },
          { label: 'Upcoming', value: upcoming, note: upcoming === 1 ? 'change takes effect after today' : 'changes take effect after today' },
          { label: 'Latest change', value: <time dateTime={all[0]?.date}>{fmtDate(all[0]?.date)}</time> },
          { label: 'Data as of', value: <time dateTime={meta.asOf}>{fmtDate(meta.asOf)}</time> },
        ]}
        factsLabel="What changed in numbers"
        note={<p>Graph version <span className="mono">{meta.graphVersion}</span>, data as of <time dateTime={meta.asOf}>{fmtDate(meta.asOf)}</time>. Feeds: <a href={`${BASE}changes.xml`}>RSS</a>, <a href={`${BASE}changes.json`}>JSON Feed</a>.{BRAND_NAME ? ` Operator: ${BRAND_NAME}.` : ''}</p>}
      />

      <div className="chg-filter">
        <label htmlFor="chg-j">Jurisdiction</label>
        <select id="chg-j" value={filter} onChange={(e) => setFilter(e.target.value)}>
          {options.map((o) => <option key={o.value} value={o.value}>{o.indent ? '  ' : ''}{o.label}</option>)}
        </select>
        <OpenAll openLabel="Open all affected obligations" closeLabel="Close all affected obligations" className="btn btn-sm" />
        <p role="status" aria-live="polite">{shown.length === 1 ? '1 change shown' : `${shown.length} changes shown`}{filter !== 'all' ? ` of ${all.length}` : ''}.</p>
      </div>

      {shown.length > 0 && <ChangeLanes items={shown} all={all} today={today} shortName={(id) => inst.get(id)?.shortName ?? id} />}

      {groups.map((g) => (
        <section key={g.id} className="chg-group" aria-labelledby={`chg-g-${g.id}`}>
          <h2 id={`chg-g-${g.id}`} className="chg-gh">{g.label} <span className="chg-gn">({g.items.length})</span></h2>
          <EntryList ordered className="chg">
            {g.items.map((c) => {
              const i = inst.get(c.instrumentId);
              const items = c.affects.flatMap((id) => {
                const r = byId(id);
                return r?.type === 'obligation' ? [{ o: r.item, short: inst.get(r.item.instrumentId)?.shortName ?? r.item.instrumentId }] : [];
              });
              return (
                <Entry
                  key={c.id}
                  id={c.id}
                  date
                  reference={<time dateTime={c.date}>{fmtDate(c.date)}</time>}
                  title={c.title}
                  status={SHOW_DRAFT_LABELS ? <ReviewBadge status={c.review.status} /> : undefined}
                >
                  <p className="chg-meta">
                    <span className="tag">{i?.shortName ?? c.instrumentId}</span>
                    <span className="tag">{kindLabel(c.kind)}</span>
                  </p>
                  <p>{c.summary}</p>
                  <p className="chg-mean"><b>What this means:</b> {whatThisMeans(c, today)}</p>
                  <Affected change={c} items={items} />
                  <p>
                    <a href={c.sourceUrl} target="_blank" rel="noopener noreferrer">Source<span className="sr-only"> for {c.title} (opens in a new tab)</span><Icon name="external" size={16} className="ico-end" /></a>
                  </p>
                </Entry>
              );
            })}
          </EntryList>
        </section>
      ))}
    </div>
  );
}
