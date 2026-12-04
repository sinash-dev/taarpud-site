/**
 * Taarpud mark: a square frame with a gap cut in one corner ("scope removed") around a solid T core.
 * Uses currentColor, so it follows the text colour. Crisp at 16-32px (all edges sit on whole units of a 32 grid).
 */
export function BrandMark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 32 32" fill="none" aria-hidden="true" focusable="false">
      <path d="M29 20V3H3v26h17" stroke="currentColor" strokeWidth="2" strokeLinejoin="miter" />
      <path d="M9 9h14v4h-5v10h-4V13H9z" fill="currentColor" />
    </svg>
  );
}
