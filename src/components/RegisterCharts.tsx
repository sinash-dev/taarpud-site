/** The category bar of the AI register overview. It has a text equivalent next to it. The dated list is pages/register/ComingUp.tsx. */

/** One bar split by category, 2px gaps between segments, legend with counts underneath. */
export function CategoryBar({ items }: { items: { key: string; label: string; color: string; n: number }[] }) {
  const total = items.reduce((a, x) => a + x.n, 0);
  if (!total) return null;
  const shown = items.filter((x) => x.n > 0);
  return (
    <div className="cat-bar-wrap">
      <div className="cat-bar" role="img" aria-label={shown.map((x) => `${x.label}: ${x.n}`).join(', ')}>
        {shown.map((x) => <span key={x.key} style={{ flexGrow: x.n, background: x.color }} title={`${x.label}: ${x.n} of ${total}`} />)}
      </div>
      <ul className="cat-legend">
        {shown.map((x) => <li key={x.key}><span className="swatch" style={{ background: x.color }} />{x.label} <b>{x.n}</b></li>)}
      </ul>
    </div>
  );
}
