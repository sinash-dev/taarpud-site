/** The guide, straight from the copy file: a contents list and one column of 66 characters. */
import { guide, type Block } from '../content/pages';
import type { Lang } from '../i18n';
import { SimplePage } from '../components/page/SimplePage';
import { Text } from '../site/Text';

function Part({ block }: { block: Block }) {
  if ('items' in block) {
    const List = block.type;
    return <List>{block.items.map((i) => <li key={i}><Text>{i}</Text></li>)}</List>;
  }
  if (block.type === 'p') return <p><Text>{block.text}</Text></p>;
  const Heading = block.type;
  return <Heading id={block.id}>{block.text}</Heading>;
}

export function Guide({ lang }: { lang: Lang }) {
  const t = guide(lang);
  return (
    <SimplePage lang={lang} page="/guide" title={t.title}>
      <div className="bp-wrap guide">
        <nav className="guide-toc" aria-labelledby="contents-h">
          <p id="contents-h" className="guide-contents">{t.contents}</p>
          <ul>
            {t.blocks.map((b) => (b.type === 'h2' || b.type === 'h3' ? <li key={b.id} data-level={b.type}><a href={`#${b.id}`}>{b.text}</a></li> : null))}
          </ul>
        </nav>
        <div className="guide-body">{t.blocks.map((b, i) => <Part key={i} block={b} />)}</div>
      </div>
    </SimplePage>
  );
}
