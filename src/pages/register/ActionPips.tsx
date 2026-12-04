import { Pips } from './Pip';
import { actionPips, actionsText } from './pips';

/** The Actions cell of the register table: one pip per action, the count as text beside it. */
export function ActionPips({ done, total }: { done: number; total: number }) {
  return (
    <span className="rp">
      {total > 0 && <Pips kinds={actionPips({ done, total })} />}
      <span className="rp-text mono small">{actionsText({ done, total })}</span>
    </span>
  );
}
