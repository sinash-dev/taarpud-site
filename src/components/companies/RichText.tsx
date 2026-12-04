import { Fragment } from 'react';
import { Link } from '../Link';
import { parseRich, type Inline } from './rich';

function Inlines({ items }: { items: Inline[] }) {
  return (
    <>
      {items.map((i, n) => {
        switch (i.k) {
          case 'text': return <Fragment key={n}>{i.v}</Fragment>;
          case 'code': return <code key={n} className="fc-code">{i.v}</code>;
          case 'b': return <strong key={n}><Inlines items={i.children} /></strong>;
          case 'a':
            if (i.kind === 'internal') return <Link key={n} to={i.href}>{i.v}</Link>;
            if (i.kind === 'anchor') return <a key={n} href={i.href}>{i.v}</a>;
            return <a key={n} href={i.href} target="_blank" rel="noopener noreferrer">{i.v}<span className="sr-only"> (opens in a new tab)</span></a>;
        }
      })}
    </>
  );
}

/**
 * Renders a `Rich` string: paragraphs, bullet lists, bold, code and safe links.
 * `inline` renders paragraphs as spans, for use inside table cells and other phrasing contexts.
 */
export function RichText({ text, inline = false, className }: { text: string; inline?: boolean; className?: string }) {
  const blocks = parseRich(text);
  if (!blocks.length) return null;
  const cls = ['fc-rt', className].filter(Boolean).join(' ');
  if (inline) {
    return (
      <span className={cls}>
        {blocks.map((b, n) => (b.k === 'p'
          ? <span key={n} className="fc-rt-line"><Inlines items={b.inlines} /></span>
          : <ul key={n}>{b.items.map((it, j) => <li key={j}><Inlines items={it} /></li>)}</ul>))}
      </span>
    );
  }
  return (
    <div className={cls}>
      {blocks.map((b, n) => (b.k === 'p'
        ? <p key={n}><Inlines items={b.inlines} /></p>
        : <ul key={n}>{b.items.map((it, j) => <li key={j}><Inlines items={it} /></li>)}</ul>))}
    </div>
  );
}
