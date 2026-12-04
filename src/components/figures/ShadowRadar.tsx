import { useMemo, useState } from 'react';
import { APPS, COUNTS, DOMAINS, matchesFilter, type FilterKey, type ShadowApp } from '../../data/shadowAi';
import './shadow-radar.css';

/* Geometry (SVG user units). Rings encode status, sectors encode business domain. */
const C = 280;
const BANDS = {
  risk: [22, 54],
  flagged: [68, 122],
  declared: [136, 158],
  none: [172, 246],
} as const;
type Band = keyof typeof BANDS;
const bandOf = (a: ShadowApp): Band => (a.risk === 'prohibited' || a.risk === 'high' ? 'risk' : a.status === 'flagged' ? 'flagged' : a.status === 'declared' ? 'declared' : 'none');

const SECTOR = 360 / DOMAINS.length;
const PAD = 3.5;
const rad = (deg: number) => (deg * Math.PI) / 180;
const frac = (v: number) => v - Math.floor(v);

interface Dot { app: ShadowApp; x: number; y: number; r: number }

/** Deterministic sunflower placement inside each (domain, band) wedge. */
function layout(): Dot[] {
  const groups = new Map<string, ShadowApp[]>();
  APPS.forEach((a) => {
    const k = `${a.domain}|${bandOf(a)}`;
    groups.set(k, [...(groups.get(k) ?? []), a]);
  });
  const dots: Dot[] = [];
  groups.forEach((list, key) => {
    const [domain, band] = key.split('|') as [string, Band];
    const si = DOMAINS.indexOf(domain as (typeof DOMAINS)[number]);
    const a0 = -90 + si * SECTOR + PAD;
    const span = SECTOR - PAD * 2;
    const [r0, r1] = BANDS[band];
    list.forEach((app, i) => {
      const t = (i + 0.5) / list.length;
      const radius = Math.sqrt(r0 * r0 + (r1 * r1 - r0 * r0) * t);
      const ang = a0 + (list.length === 1 ? span / 2 : frac(i * 0.6180339887 + 0.13) * span);
      const r = app.risk === 'prohibited' ? 6.5 : app.risk === 'high' ? 5.5 : app.status === 'none' ? 2.4 : 3.6;
      dots.push({ app, x: C + radius * Math.cos(rad(ang)), y: C + radius * Math.sin(rad(ang)), r });
    });
  });
  return dots;
}

const FILTERS: { key: FilterKey; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'declared', label: 'Declared' },
  { key: 'flagged', label: 'Flagged' },
  { key: 'high', label: 'High-risk' },
  { key: 'prohibited', label: 'Prohibited' },
];

const RANK: Record<string, number> = { prohibited: 0, high: 1, art50: 2, minimal: 3, declared: 4, none: 5 };

const LEGEND: { cls: string; label: string; count: number }[] = [
  { cls: 'sr-k-none', label: 'No AI feature found', count: COUNTS.all - COUNTS.declared - COUNTS.flagged },
  { cls: 'sr-k-declared', label: 'Declared in register', count: COUNTS.declared },
  { cls: 'sr-k-flagged', label: 'Flagged, undeclared', count: COUNTS.flagged - COUNTS.high - COUNTS.prohibited },
  { cls: 'sr-k-high', label: 'High-risk candidate', count: COUNTS.high },
  { cls: 'sr-k-prohibited', label: 'Prohibited practice', count: COUNTS.prohibited },
];

export function ShadowRadar() {
  const [filter, setFilter] = useState<FilterKey>('all');
  const [active, setActive] = useState<number | null>(null);
  const dots = useMemo(layout, []);

  const rows = useMemo(
    () =>
      APPS.filter((a) => a.status !== 'none' && matchesFilter(a, filter)).sort(
        (a, b) => RANK[a.risk] - RANK[b.risk] || a.domain.localeCompare(b.domain) || a.name.localeCompare(b.name),
      ),
    [filter],
  );
  const activeDot = active == null ? null : dots.find((d) => d.app.id === active) ?? null;
  const listed = rows.length;
  const hidden = filter === 'all' ? COUNTS.all - listed : 0;

  return (
    <div className="stage shadow-radar" data-filter={filter}>
      <div className="stage-bar">
        <span className="stage-label">Shadow AI radar · 420-app inventory (illustrative)</span>
        <div className="seg" role="group" aria-label="Filter applications">
          {FILTERS.map((f) => (
            <button key={f.key} type="button" aria-pressed={filter === f.key} onClick={() => setFilter(f.key)}>
              {f.label} <span className="sr-count">{COUNTS[f.key]}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="stage-body sr-body">
        <div className="sr-radar">
          <div className="sr-plot">
            <svg viewBox="0 0 560 560" aria-hidden="true" focusable="false" onMouseLeave={() => setActive(null)}>
              {/* ring guides */}
              {[61, 129, 165].map((r) => (
                <circle key={r} className="sr-ring" cx={C} cy={C} r={r} />
              ))}
              <circle className="sr-ring sr-ring-outer" cx={C} cy={C} r={254} />
              {/* sector rays */}
              {DOMAINS.map((_, i) => {
                const a = rad(-90 + i * SECTOR);
                return <line key={i} className="sr-ray" x1={C + 14 * Math.cos(a)} y1={C + 14 * Math.sin(a)} x2={C + 254 * Math.cos(a)} y2={C + 254 * Math.sin(a)} />;
              })}
              {/* domain labels */}
              {DOMAINS.map((d, i) => {
                const a = rad(-90 + (i + 0.5) * SECTOR);
                return (
                  <text key={d} className="sr-domain" x={C + 270 * Math.cos(a)} y={C + 270 * Math.sin(a)} textAnchor="middle" dominantBaseline="central">
                    {d.toUpperCase()}
                  </text>
                );
              })}
              <g className="sr-sweep"><line x1={C} y1={C} x2={C} y2={C - 254} /></g>
              {/* dots */}
              {dots.map((d) => {
                const on = matchesFilter(d.app, filter);
                return (
                  <circle
                    key={d.app.id}
                    className={`sr-dot sr-${d.app.risk}${on ? '' : ' is-dim'}${active === d.app.id ? ' is-active' : ''}`}
                    cx={d.x}
                    cy={d.y}
                    r={d.r}
                    onMouseEnter={() => on && setActive(d.app.id)}
                  />
                );
              })}
              {/* prohibited marker */}
              {dots
                .filter((d) => d.app.risk === 'prohibited')
                .map((d) => (
                  <g key={d.app.id} className={`sr-mark${matchesFilter(d.app, filter) ? '' : ' is-dim'}`}>
                    <circle cx={d.x} cy={d.y} r={13} />
                    <line x1={d.x - 19} y1={d.y} x2={d.x - 15} y2={d.y} />
                    <line x1={d.x + 15} y1={d.y} x2={d.x + 19} y2={d.y} />
                    <line x1={d.x} y1={d.y - 19} x2={d.x} y2={d.y - 15} />
                    <line x1={d.x} y1={d.y + 15} x2={d.x} y2={d.y + 19} />
                  </g>
                ))}
            </svg>
            {activeDot && (
              <div
                className="sr-tip"
                role="presentation"
                style={{ left: `${(activeDot.x / 560) * 100}%`, top: `${(activeDot.y / 560) * 100}%` }}
                data-flip={activeDot.x > 330 ? 'left' : 'right'}
              >
                <strong>{activeDot.app.name}</strong>
                <span>{activeDot.app.domain} · {activeDot.app.feature}</span>
                {activeDot.app.cls !== '—' && <span className="sr-tip-cls">{activeDot.app.cls}</span>}
              </div>
            )}
          </div>

          <ul className="sr-legend" aria-label="Legend">
            {LEGEND.map((l) => (
              <li key={l.label}>
                <i className={`sr-key ${l.cls}`} aria-hidden="true" />
                <span>{l.label}</span>
                <b>{l.count}</b>
              </li>
            ))}
          </ul>
        </div>

        <div className="sr-list">
          <div className="table-scroll sr-scroll" tabIndex={0} role="region" aria-label="Applications matching the filter, scrollable">
            <table className="spec-table sr-table">
              <caption className="sr-only">Applications with AI features, filtered: {filter}</caption>
              <thead>
                <tr>
                  <th scope="col">Application</th>
                  <th scope="col">AI feature</th>
                  <th scope="col">Class</th>
                  <th scope="col">Action</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((a) => (
                  <tr key={a.id} className={`sr-row sr-r-${a.risk}${active === a.id ? ' is-active' : ''}`} onMouseEnter={() => setActive(a.id)} onMouseLeave={() => setActive(null)}>
                    <th scope="row">
                      <span className="sr-name">{a.name}</span>
                      <span className="sr-dom">{a.domain}</span>
                    </th>
                    <td className="sr-feature">{a.feature}</td>
                    <td className="sr-class"><span className="cite">{a.cls}</span></td>
                    <td className="sr-action">
                      <span className={`tag ${a.risk === 'prohibited' || a.risk === 'high' ? 'tag-bad' : a.risk === 'declared' ? 'tag-accent' : ''}`}>{a.action}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="sr-count-line" aria-live="polite">
            {listed} {listed === 1 ? 'application' : 'applications'} listed
            {hidden > 0 ? `; ${hidden} with no AI feature found are not shown` : ''}.
          </p>
        </div>
      </div>

      <p className="stage-caption">Illustrative portfolio with fictional app names. Real results depend on your inventory.</p>
    </div>
  );
}
