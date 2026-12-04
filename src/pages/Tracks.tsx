import { useEffect, useState } from 'react';
import { Icon } from '../components/companies/icons';
import { Breadcrumbs } from '../components/Nav';
import { Path, pathStates, type PathNode } from '../components/stage';
import { TRACKS, TRACK_KEY, loadTrackProgress as load, type Track } from '../data/tracks';
import { setLens } from '../lib/lens';
import { url } from '../lib/util';
import { Tabs } from '../components/ui/Tabs';
import '../components/ui/tools.css';
import { ProgressRing } from './learn/ProgressRing';
import { stepsDone, trackMinutes } from './learn/learnLogic';
import './learn/tracks.css';

export { TRACKS } from '../data/tracks';

/** The steps of one track as a path: each keeps its checkbox, its link and its text; the path adds done, next and to do. */
function TrackPath({ tr, ticked, toggle }: { tr: Track; ticked: number[]; toggle: (i: number) => void }) {
  const ids = tr.steps.map((_, i) => String(i));
  const states = pathStates(ids, ticked.filter((i) => i >= 0 && i < tr.steps.length).map(String));
  const nodes: PathNode[] = tr.steps.map((s, i) => ({
    id: ids[i],
    state: states[i],
    meta: <>{s.min} min{s.lens ? ' · view set to this framework' : ''}</>,
    label: (
      <span className="tk-step">
        <label className="step-check tk-check">
          <input type="checkbox" checked={ticked.includes(i)} onChange={() => toggle(i)} />
          <span className="sr-only">Mark step {i + 1} as done</span>
        </label>
        <a href={url(s.to)} onClick={() => { if (s.lens) setLens(s.lens); }}><b>{i + 1}. {s.t}</b></a>
      </span>
    ),
  }));
  return <Path nodes={nodes} label={`Steps: ${tr.title}`} className="tk-path" />;
}

export default function Tracks() {
  const [done, setDone] = useState<Record<string, number[]>>(load);
  const [open, setOpen] = useState<string>(TRACKS[0].id);
  useEffect(() => { try { localStorage.setItem(TRACK_KEY, JSON.stringify(done)); } catch { /* ignore */ } }, [done]);
  const toggle = (t: string, i: number) => setDone((d) => { const cur = d[t] ?? []; return { ...d, [t]: cur.includes(i) ? cur.filter((x) => x !== i) : [...cur, i] }; });

  return (
    <div className="wrap" style={{ padding: '30px 0 44px' }}>
      <div className="narrow stack">
        <Breadcrumbs trail={[{ label: 'Learn' }, { label: 'Learning tracks' }]} />
        <h1>Learning tracks</h1>
        <p className="lead">Seven routes through the site, one per role. Each step opens the right page, often with a problem already switched on, and ends with a quiz.</p>
      </div>
      <div className="tracks">
        <Tabs
          label="Tracks"
          className="track-tabs track-picker"
          panelClassName="card card-pad track-panel"
          active={open}
          onChange={setOpen}
          tabs={TRACKS.map((tr) => {
            const k = stepsDone(tr, done[tr.id]);
            const total = tr.steps.length;
            return {
              id: tr.id,
              label: (
                <>
                  <span className="tp-ico"><Icon name={tr.icon ?? 'route'} size={22} /></span>
                  <ProgressRing fill={k / total} size={44}><span className="tp-count">{k}/{total}</span></ProgressRing>
                  <span className="tp-title">{`${tr.title}${k ? ` · ${k}/${total}` : ''}`}</span>
                  <span className="tp-meta">{trackMinutes(tr)} min</span>
                </>
              ),
              panel: (
                <div className="track-grid">
                  <div className="track-head">
                    <h2 style={{ fontSize: 'var(--fs-h2)' }}>{tr.title}</h2>
                    <p className="muted">{tr.who}</p>
                    <span className="tag">About {trackMinutes(tr)} minutes</span>
                    <div className="track-goals">
                      <span className="label">By the end you will be able to</span>
                      <ul>{tr.goals.map((g) => <li key={g}>{g}</li>)}</ul>
                    </div>
                  </div>
                  <div className="track-steps">
                    <TrackPath tr={tr} ticked={done[tr.id] ?? []} toggle={(i) => toggle(tr.id, i)} />
                    <p className="dim small">Progress is saved in this browser only.</p>
                  </div>
                </div>
              ),
            };
          })}
        />
      </div>
    </div>
  );
}
