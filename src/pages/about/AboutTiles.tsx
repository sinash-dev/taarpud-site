import { Icon } from '../../components/companies/icons';
import type { IconName } from '../../components/companies/types';
import './about.css';

export interface Tile { id: string; icon: IconName; /** A short label above the text; leave out when the text speaks for itself. */ head?: string; text: string }

/** Facts as a row or grid of icon tiles. The tile's text is the bullet's own text, word for word; the list stays a list. */
export function FactTiles({ tiles, label, cols = 4 }: { tiles: readonly Tile[]; label?: string; cols?: 2 | 4 }) {
  return (
    <ul className={`about-tiles about-tiles--${cols}`} aria-label={label}>
      {tiles.map((t) => (
        <li key={t.id} className="about-tile">
          <span className="about-tile-ico" aria-hidden="true"><Icon name={t.icon} size={24} /></span>
          <span className="about-tile-body">
            {t.head && <b className="about-tile-head">{t.head}</b>}
            <span className="about-tile-text">{t.text}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}
