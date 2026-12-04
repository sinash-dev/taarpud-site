import type { CSSProperties } from 'react';
import { Icon } from '../../components/companies/icons';
import type { LearnerRecord } from '../../lib/team';
import { CELL_WORD, groupByPlan, heatCell, heatColumns, type CellState } from './teamLogic';
import './team.css';

/** The mark in a cell. Every state has its own shape, so the grid reads without colour. */
function Mark({ state }: { state: CellState }) {
  if (state === 'full') return <Icon name="check" size={14} />;
  if (state === 'part') return <Icon name="partial" size={14} />;
  if (state === 'zero') return <Icon name="circle" size={14} />;
  return null;
}

function Grid({ records, plan, label }: { records: LearnerRecord[]; plan: LearnerRecord['plan']; label: string }) {
  const cols = heatColumns(plan);
  if (!cols.length) return null;
  const style = { '--hg-cols': cols.length } as CSSProperties;
  return (
    <div className="hg-scroll" role="region" aria-label={`${label}, scrolls sideways`} tabIndex={0}>
      <div className="hg" role="table" aria-label={label} style={style}>
        <div className="hg-row hg-head" role="row">
          <div className="hg-name" role="columnheader"><span className="sr-only">Name</span></div>
          {cols.map((c) => (
            <div key={c.kind + c.id} className="hg-colh" role="columnheader">
              <span className="hg-kind">{c.kind === 'track' ? 'Track' : 'Quiz'}</span>
              <span className="hg-title">{c.title}</span>
            </div>
          ))}
        </div>
        {records.map((r) => (
          <div key={r.planId + r.name} className="hg-row" role="row">
            <div className="hg-name" role="rowheader"><b>{r.name}</b>{r.role && <span className="muted small">{r.role}</span>}</div>
            {cols.map((c) => {
              const cell = heatCell(r, c);
              return (
                <div key={c.kind + c.id} className={`hg-cell hg-${cell.state}`} role="cell">
                  <Mark state={cell.state} />
                  <span>{cell.text}</span>
                  <span className="sr-only">. {CELL_WORD[cell.state]}</span>
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Who has done what, one row per person and one column per track and quiz of the plan. Every cell says it in words
 * (steps done of steps, Passed, Best, Not taken) and has its own mark; the fill only backs that up. The table below keeps
 * the same facts. Records of different plans get a grid each, because their columns differ.
 */
export function HeatGrid({ records }: { records: LearnerRecord[] }) {
  const groups = groupByPlan(records);
  return (
    <div className="hg-wrap">
      <ul className="hg-key" aria-label="Key to the grid">
        <li><span className="hg-cell hg-full"><Mark state="full" />Complete</span></li>
        <li><span className="hg-cell hg-part"><Mark state="part" />Started</span></li>
        <li><span className="hg-cell hg-zero"><Mark state="zero" />Not started</span></li>
      </ul>
      {groups.map((g) => (
        <div key={g.planId} className="hg-plan">
          {groups.length > 1 && <h3 className="hg-planh">{g.plan.team || 'Team'}{g.plan.org ? `, ${g.plan.org}` : ''}</h3>}
          <Grid records={g.records} plan={g.plan} label={groups.length > 1 ? `Completion grid, ${g.plan.team || 'Team'}` : 'Completion grid'} />
        </div>
      ))}
    </div>
  );
}

/** Nothing added yet: a ghost of the grid, drawn so you can see what will appear. Decoration only. */
export function GhostGrid() {
  return (
    <div className="hg-ghost" aria-hidden="true">
      {[0, 1, 2].map((r) => (
        <div key={r} className="hg-ghost-row">
          <span className="hg-ghost-name" />
          {[0, 1, 2, 3, 4].map((c) => <span key={c} className="hg-ghost-cell" />)}
        </div>
      ))}
    </div>
  );
}
