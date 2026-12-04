/**
 * Dev-only sample page for the stage building blocks (never part of the production build: it is not linked and
 * `vite build` builds only index.html). Open it with `npm run dev` at /ai-risk-observatory/dev/stage-kit.html.
 * Use it to look at a block in light, dark and right-to-left before using it on a page.
 */
import '@fontsource-variable/manrope';
import '@fontsource-variable/source-serif-4';
import '@fontsource-variable/vazirmatn';
import '@fontsource/ibm-plex-mono/400.css';
import '@fontsource/ibm-plex-mono/500.css';
import { useState } from 'react';
import ReactDOM from 'react-dom/client';
import '../styles.css';
import { DateRail, FamilyKey, HarmKey, Path, ReviewLadder, Stage, pathStates, type PathNode, type RailMark } from '../components/stage';

const STEPS: [string, string, string][] = [
  ['list', 'List your AI systems', '5 min'],
  ['classify', 'Classify each one', '10 min'],
  ['report', 'Send the report to your manager', '5 min'],
  ['watch', 'Stay current as rules change', 'ongoing'],
];
const states = pathStates(STEPS.map((s) => s[0]), ['list']);
const NODES: PathNode[] = STEPS.map(([id, label, meta], i) => ({ id, label, meta, state: states[i], who: i === 1 ? 'together' : i === 3 ? 'us' : 'you' }));

const MARKS: RailMark[] = [
  { key: 'a', from: '2025-02-02', title: 'EU AI Act', detail: 'banned practices apply', kind: 'starts' },
  { key: 'b', from: '2025-08-02', title: 'EU AI Act', detail: 'general-purpose AI duties', kind: 'starts' },
  { key: 'c', from: '2026-12-01', to: '2026-12-31', dateText: 'Dec 2026', title: 'Example law', kind: 'event' },
  { key: 'd', from: '2027-01-01', title: 'Colorado ADMT law (SB 26-189)', detail: '7 duties start', kind: 'starts' },
  { key: 'e', from: '2027-12-02', title: 'EU AI Act', detail: '46 duties start', kind: 'starts' },
  { key: 'f', from: '2028-08-02', title: 'EU AI Act', detail: '39 duties start', kind: 'ends' },
];

function Demo() {
  const [theme, setTheme] = useState<'light' | 'dark'>(document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark');
  const [dir, setDir] = useState<'ltr' | 'rtl'>('ltr');
  const set = (t: 'light' | 'dark') => { document.documentElement.setAttribute('data-theme', t); setTheme(t); };
  const setD = (d: 'ltr' | 'rtl') => { document.documentElement.setAttribute('dir', d); setDir(d); };
  return (
    <main className="wrap" style={{ paddingBlock: 32, display: 'grid', gap: 40 }}>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <button className="btn" onClick={() => set(theme === 'light' ? 'dark' : 'light')}>Theme: {theme}</button>
        <button className="btn" onClick={() => setD(dir === 'ltr' ? 'rtl' : 'ltr')}>Direction: {dir}</button>
      </div>
      <section><h2>Path, vertical</h2><Path nodes={NODES} label="Your first steps" /></section>
      <section><h2>Path, horizontal (from 860 px)</h2><Path nodes={NODES} label="Your first steps" orientation="horizontal" /></section>
      <section><h2>Path, sequence (a process, not progress)</h2><Path variant="sequence" orientation="horizontal" label="How it works" nodes={NODES.map(({ state: _s, ...n }) => n)} /></section>
      <section><h2>Review ladder</h2><ReviewLadder current="human_reviewed" /></section>
      <section><h2>Date rail</h2><DateRail marks={MARKS} today="2026-12-02" label="Dates" caption="Time runs from left to right." /></section>
      <section>
        <h2>Stage with keys</h2>
        <Stage title="A figure that needs depth" caption="Each ring is an AI family. Caption and text alternative are always in the page." alternative="Four rings, from classical machine learning to AI agents." pausable minHeight="180px">
          <svg viewBox="0 0 400 180" width="100%" height="180" aria-hidden="true"><circle cx="200" cy="90" r="22" fill="var(--stage-glow)" opacity=".8" />{[40, 62, 84, 106].map((r, i) => <ellipse key={r} cx="200" cy="90" rx={r * 1.6} ry={r * 0.7} fill="none" stroke={['var(--tier-classical)', 'var(--tier-deep)', 'var(--tier-genai)', 'var(--tier-agentic)'][i]} strokeDasharray="4 6" />)}</svg>
        </Stage>
        <div style={{ display: 'grid', gap: 12, marginBlockStart: 16 }}><FamilyKey /><HarmKey /></div>
      </section>
    </main>
  );
}

ReactDOM.createRoot(document.getElementById('root')!).render(<Demo />);
