import { ComparisonTable, RichText } from '../../../components/companies';
import type { ComparisonContent } from '../../../components/companies/types';
import { Status, type StatusTone } from '../../../components/ui/Status';

/** The words in an availability cell ("**Available now.**", "**Early access.** ...") and the tone each gets. */
const TONES: Record<string, StatusTone> = { 'Available now': 'now', 'Early access': 'next' };

/** Splits "**Word.** rest" into the status word and the rest; null when the cell is not a status cell. */
export function splitStatus(cell: string): { word: string; tone: StatusTone; rest: string } | null {
  const m = /^\*\*([^*]+?)\.\*\*\s*([\s\S]*)$/.exec(cell);
  if (!m || !TONES[m[1]]) return null;
  return { word: m[1], tone: TONES[m[1]], rest: m[2] };
}

/**
 * The offers compared (V-08). The shared `ComparisonTable`; the only difference is that the availability row
 * shows the shared `Status` mark with its word.
 */
export function CompareOffers({ table }: { table: ComparisonContent }) {
  return (
    <ComparisonTable
      table={table}
      renderCell={(cell, rowId) => {
        const st = rowId === 'availability' ? splitStatus(cell) : null;
        return st ? <><Status tone={st.tone} label={st.word} />{st.rest && <> <RichText text={st.rest} inline /></>}</> : null;
      }}
    />
  );
}
