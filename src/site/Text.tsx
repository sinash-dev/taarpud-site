import { Fragment } from 'react';
import { BEST_EFFORT } from '../content/finding';

/** Approved copy as written; the legal status line inside it stays English and is marked so. */
export function Text({ children }: { children: string }) {
  const parts = children.split(BEST_EFFORT);
  return (
    <>
      {parts.map((part, i) => (
        <Fragment key={i}>
          {i > 0 && <span lang="en">{BEST_EFFORT}</span>}
          {part}
        </Fragment>
      ))}
    </>
  );
}
