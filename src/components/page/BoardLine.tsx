/** The one sentence a reader repeats in a meeting: large, on its own, one click to copy. */
import type { Lang } from '../../i18n';
import { CopyButton } from './CopyButton';

export function BoardLine({ lang, label, line }: { lang: Lang; label: string; line: string }) {
  return (
    <figure className="board">
      <figcaption>{label}</figcaption>
      <blockquote><p>{line}</p></blockquote>
      <CopyButton lang={lang} text={line} />
    </figure>
  );
}
