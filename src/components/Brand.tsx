import { BRAND_NAME, BRAND_URL } from '../data/site';

/** "by Name", linked to the brand site when there is one. Renders nothing when no brand is set. */
export function BrandBy({ name = BRAND_NAME, href = BRAND_URL, className = 'brand-by' }: { name?: string; href?: string; className?: string }) {
  if (!name) return null;
  return (
    <span className={className}>
      by{' '}
      {href ? <a href={href} target="_blank" rel="noopener noreferrer"><span className="brand-name">{name}</span><span className="sr-only"> (opens in a new tab)</span></a> : <span className="brand-name">{name}</span>}
    </span>
  );
}
