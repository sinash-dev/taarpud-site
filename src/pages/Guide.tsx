/**
 * The guide as a reference work, straight from the copy file. A dark head with the ten parts as ten blocks, then one
 * column of text beside a contents list whose blocks show where the reader is. On a phone the list is a bar that opens.
 * Without scripts all of it is there and the contents list shows every section.
 */
import { Fragment, type MouseEvent, type ReactNode, useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { CopyButton } from '../components/page/CopyButton';
import { SimplePage } from '../components/page/SimplePage';
import { Blocks } from '../components/scene/Picture';
import { type Block as Cuboid, COLORS, FRAME_DEG, type Frame, bounds } from '../components/scene/scene';
import { guide } from '../content/guidePage';
import { type Block, inline, plain } from '../content/guideText';
import { scanHref } from '../data/site';
import type { Lang } from '../i18n';
import { extProps, pageHref } from '../site/links';

const WORDS = {
  en: { parts: (n: number) => `${n} parts`, link: 'Copy link to', copied: 'Link copied' },
  de: { parts: (n: number) => `${n} Teile`, link: 'Link kopieren zu', copied: 'Link kopiert' },
};

/** an address as written in the text: the scan is its own app, the others are pages of this site */
const to = (path: string, lang: Lang) => (path === '/scan/' ? scanHref() : pageHref(path.split('#')[0], lang, path.includes('#') ? `#${path.split('#')[1]}` : ''));

/* ---------- the blocks ---------- */
const VIEW = { yaw: 24 * FRAME_DEG, pitch: 32 * FRAME_DEG };
const cuboid = (x: number, h: number, color: number): Cuboid => ({ x, y: 0, z: 0, w: 1, h, split: 0, color, shadow: 0, fill: 1, edge: 1 });
/** where the reader is: this part stands up, the ones read are low and blue, the ones ahead are pale */
const look = (n: number, at: number) => (n === at ? { h: 1.5, color: 0x3b5ad6 } : { h: 0.4, color: n < at ? COLORS.logo : 0xdbe2fb });
/** the view of the tallest block, so that rising moves nothing else */
const ONE = bounds({ view: VIEW, blocks: [cuboid(0, 1.5, 0)] });

function Cube({ h, color }: { h: number; color: number }) {
  return <Blocks frame={{ view: VIEW, blocks: [cuboid(0, h, color)] }} box={ONE} className="g-cube" />;
}

/** all parts in a row above the heading of one of them */
function Strip({ count, at }: { count: number; at: number }) {
  const frame: Frame = {
    view: { yaw: 12 * FRAME_DEG, pitch: 30 * FRAME_DEG },
    blocks: Array.from({ length: count }, (_, i) => { const l = look(i, at); return cuboid(i * 1.45, l.h, l.color); }),
  };
  return <Blocks frame={frame} className="g-strip" />;
}

/* ---------- the text ---------- */
function Line({ text, lang }: { text: string; lang: Lang }) {
  return (
    <>
      {inline(text).map((p, i) =>
        p.type === 'strong' ? <strong key={i}><Line text={p.text} lang={lang} /></strong>
        : p.type === 'em' ? <em key={i}>{p.text}</em>
        : p.type === 'link' ? <a key={i} href={to(p.href, lang)} {...extProps(to(p.href, lang))}>{p.text}</a>
        : <Fragment key={i}>{p.text}</Fragment>,
      )}
    </>
  );
}

/** a line of a template: the places to fill in are marked */
function Template({ text, lang }: { text: string; lang: Lang }) {
  return (
    <>
      {text.split(/(\[[^\]]+\](?!\())/).map((part, i) => (i % 2 ? <span key={i} className="g-gap">{part}</span> : <Line key={i} text={part} lang={lang} />))}
    </>
  );
}

function Table({ block, lang }: { block: Extract<Block, { type: 'table' }>; lang: Lang }) {
  const wide = block.head.length > 4;
  return (
    <table className={wide ? 'g-matrix' : 'g-stack'}>
      <thead>
        <tr>{block.head.map((h, i) => (h ? <th key={i} scope="col"><span><Line text={h} lang={lang} /></span></th> : <td key={i} />))}</tr>
      </thead>
      <tbody>
        {block.rows.map((row, r) => (
          <tr key={r}>
            {row.map((c, i) => (i === 0
              ? <th key={i} scope="row"><Line text={c} lang={lang} /></th>
              : <td key={i} data-label={plain(block.head[i])} data-mark={wide ? c.charAt(0) : undefined}><Line text={c} lang={lang} /></td>))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

type Qa = Extract<Block, { type: 'qa' }>;

function Piece({ block, lang, part }: { block: Block; lang: Lang; part: number }) {
  switch (block.type) {
    case 'h2':
    case 'h3': return null;
    case 'p': {
      const title = /^\*\*[^*]+\*\*$/.test(block.text);
      return <p className={title ? 'g-group' : undefined}><Line text={block.text} lang={lang} /></p>;
    }
    case 'note': return <p className="g-note">{block.text}</p>;
    case 'action': {
      const href = to(block.href, lang);
      return <p className="g-action"><a className="bp-btn bp-btn-blue" href={href} {...extProps(href)}>{block.label}</a></p>;
    }
    case 'qa': return null;
    case 'ul':
    case 'ol': {
      const List = block.type;
      return <List>{block.items.map((i) => <li key={i}><Line text={i} lang={lang} /></li>)}</List>;
    }
    case 'check':
      return (
        <ul className="g-check">
          {block.items.map((i) => <li key={i}><label><input type="checkbox" /><span><Line text={i} lang={lang} /></span></label></li>)}
        </ul>
      );
    case 'quote':
      // the first part's quote is the line for the board; the others are texts to send
      return (
        <figure className={part === 0 ? 'g-board' : 'g-template'}>
          <blockquote>
            {block.paragraphs.map((lines, i) => (
              <p key={i}>{lines.map((l, k) => <Fragment key={k}>{k > 0 && <br />}<Template text={l} lang={lang} /></Fragment>)}</p>
            ))}
          </blockquote>
          <CopyButton lang={lang} text={block.paragraphs.map((p) => p.map(plain).join('\n')).join('\n\n')} />
        </figure>
      );
    case 'table': return <Table block={block} lang={lang} />;
  }
}

/** consecutive questions are one list */
function pieces(blocks: Block[], lang: Lang, part: number) {
  const out: ReactNode[] = [];
  for (let i = 0; i < blocks.length; i++) {
    if (blocks[i].type !== 'qa') {
      out.push(<Piece key={i} block={blocks[i]} lang={lang} part={part} />);
      continue;
    }
    const list: Qa[] = [];
    for (; blocks[i]?.type === 'qa'; i++) list.push(blocks[i] as Qa);
    i--;
    out.push(
      <dl key={i} className="g-qa">
        {list.map((b) => <div key={b.q}><dt><Line text={b.q} lang={lang} /></dt><dd><Line text={b.a} lang={lang} /></dd></div>)}
      </dl>,
    );
  }
  return out;
}

type Heading = Extract<Block, { type: 'h2' | 'h3' }>;
interface Section { head?: Heading; blocks: Block[]; part: number }

/** the text cut at its headings */
function sections(blocks: Block[]) {
  const out: Section[] = [{ blocks: [], part: -1 }];
  let part = -1;
  for (const b of blocks) {
    if (b.type === 'h2' || b.type === 'h3') {
      if (b.type === 'h2') part++;
      out.push({ head: b, blocks: [], part });
    } else out.at(-1)!.blocks.push(b);
  }
  return out;
}

/** an example of invented data is told by its note; the checklist is the section with several lists to tick */
const kind = (s: Section) => (s.blocks[0]?.type === 'note' ? ' g-example' : s.blocks.filter((b) => b.type === 'check').length > 1 ? ' g-sheet' : '');

function Head({ head, lang, onCopy, fold }: {
  head: Heading;
  lang: Lang;
  onCopy: (e: MouseEvent<HTMLAnchorElement>) => void;
  /** on a phone a part's title opens and closes it */
  fold?: { open: boolean; controls: string; toggle: () => void };
}) {
  const Tag = head.type;
  return (
    <div className="g-h" data-level={head.type}>
      <Tag id={head.id}>
        {fold ? <button type="button" aria-expanded={fold.open} aria-controls={fold.controls} onClick={fold.toggle}>{head.text}</button> : head.text}
      </Tag>
      <a className="g-anchor" href={`#${head.id}`} aria-label={`${WORDS[lang].link} ${head.text}`} onClick={onCopy}>#</a>
    </div>
  );
}

/* ---------- where the reader is ---------- */
/** The id of the last heading that has come up to the place a jump to it would leave it. */
function useCurrent(ids: string[], layout: unknown) {
  const [current, setCurrent] = useState<string>();
  useEffect(() => {
    const read = () => {
      const padding = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
      let at = ids[0];
      for (const id of ids) {
        const el = document.getElementById(id);
        // a heading inside a folded part is nowhere
        if (el && !el.getClientRects().length) continue;
        if (!el || el.getBoundingClientRect().top > padding + parseFloat(getComputedStyle(el).scrollMarginTop) + 24) break;
        at = id;
      }
      setCurrent(at);
    };
    read();
    window.addEventListener('scroll', read, { passive: true });
    window.addEventListener('resize', read);
    return () => {
      window.removeEventListener('scroll', read);
      window.removeEventListener('resize', read);
    };
  }, [ids.join(), layout]);
  return current;
}

const WIDE = '(min-width: 960px)';
const PHONE = '(max-width: 719px)';

export function Guide({ lang }: { lang: Lang }) {
  const t = guide(lang);
  const words = WORDS[lang];
  const list = sections(t.blocks);
  const parts = list.filter((s) => s.head?.type === 'h2').map((s) => ({
    ...s.head!,
    sub: list.filter((x) => x.part === s.part && x.head?.type === 'h3').map((x) => x.head!),
  }));
  /** on a phone, with scripts, a part shows its title until it is opened; before that, and on paper, everything shows */
  const [folding, setFolding] = useState(false);
  const [opened, setOpened] = useState<ReadonlySet<string>>(new Set());
  const current = useCurrent(list.flatMap((s) => (s.head ? [s.head.id] : [])), `${folding}${[...opened]}`);
  /** the part a section belongs to */
  const partOf = (id: string | undefined) => parts.find((p) => p.id === id || p.sub.some((s) => s.id === id))?.id;
  const toggle = (id: string) => setOpened((now) => { const next = new Set(now); if (!next.delete(id)) next.add(id); return next; });
  useEffect(() => {
    const phone = window.matchMedia(PHONE);
    const open = (id: string) => setOpened((now) => (now.has(id) ? now : new Set(now).add(id)));
    const fromHash = () => partOf(location.hash.slice(1));
    const set = () => {
      if (!phone.matches) { setFolding(false); return; }
      // the part under the reader's eyes stays open and in its place, whatever folds above it
      const seen = Array.from(document.querySelectorAll<HTMLElement>('.g-part')).filter((p) => p.getBoundingClientRect().top < window.innerHeight / 3).pop();
      const id = fromHash() ?? seen?.id.replace(/-part$/, '') ?? parts[0].id;
      const moved = window.scrollY > 1 ? seen : undefined;
      const was = moved?.getBoundingClientRect().top ?? 0;
      flushSync(() => { open(id); setFolding(true); });
      if (moved) window.scrollBy({ top: moved.getBoundingClientRect().top - was, behavior: 'instant' });
    };
    // a link to a section opens its part before the browser looks for the place
    const onClick = (e: globalThis.MouseEvent) => {
      const a = (e.target as Element).closest?.('a[href*="#"]') as HTMLAnchorElement | null;
      const id = a && a.pathname === location.pathname ? partOf(a.hash.slice(1)) : undefined;
      if (id) flushSync(() => open(id));
    };
    // an address typed by hand: the browser looked before the part was open. One already open it has found itself
    const onHash = () => {
      const id = fromHash();
      const target = document.getElementById(location.hash.slice(1));
      if (!id || !target) return;
      const hidden = !target.getClientRects().length || !!target.closest('[data-folded]');
      flushSync(() => open(id));
      if (hidden) target.scrollIntoView({ behavior: 'instant' });
    };
    set();
    phone.addEventListener('change', set);
    document.addEventListener('click', onClick, true);
    window.addEventListener('hashchange', onHash);
    return () => {
      phone.removeEventListener('change', set);
      document.removeEventListener('click', onClick, true);
      window.removeEventListener('hashchange', onHash);
    };
  }, []);
  // above the first heading nothing is current yet, but the first block stands
  const at = Math.max(0, parts.findIndex((p) => p.id === current || p.sub.some((s) => s.id === current)));

  // the head takes the first sentence of the text, the text goes on from the second
  const intro = list[0].blocks[0];
  const [, lead, rest] = (intro?.type === 'p' && intro.text.match(/^(.+?\.) (.+)$/)) || [undefined, undefined, undefined];
  if (lead && rest) list[0] = { ...list[0], blocks: [{ type: 'p', text: rest }, ...list[0].blocks.slice(1)] };

  const menu = useRef<HTMLDetailsElement>(null);
  // a wide screen has the list open, a narrow one has it closed until asked
  useEffect(() => {
    const wide = window.matchMedia(WIDE);
    const set = () => { menu.current!.open = wide.matches; };
    const escape = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || wide.matches || !menu.current!.open) return;
      menu.current!.open = false;
      menu.current!.querySelector('summary')!.focus();
    };
    set();
    wide.addEventListener('change', set);
    document.addEventListener('keydown', escape);
    return () => {
      wide.removeEventListener('change', set);
      document.removeEventListener('keydown', escape);
    };
  }, []);
  // an address with a section: the page may have been drawn after the browser looked for it
  // Only for a reader who has not moved: the page is at its top, or where the browser's own jump left it. After a reload
  // or Back the browser brings them to where they were, and that is where they stay.
  const jump = useRef<boolean | null>(null);
  useEffect(() => {
    const target = location.hash ? document.getElementById(location.hash.slice(1)) : null;
    if (!target) return;
    jump.current ??= (() => {
      const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
      // a page reached inside the site is not the one that was loaded
      const loaded = !nav || new URL(nav.name).pathname === location.pathname;
      if (loaded && (nav?.type === 'reload' || nav?.type === 'back_forward')) return false;
      const rest = (parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0) + parseFloat(getComputedStyle(target).scrollMarginTop);
      return window.scrollY < 2 || Math.abs(target.getBoundingClientRect().top - rest) < 8;
    })();
    if (jump.current) target.scrollIntoView({ behavior: 'instant' });
  }, [folding]);

  // the contents list keeps the current entry in sight, without moving the page
  const reveal = () => {
    const box = menu.current?.querySelector<HTMLElement>('.g-list');
    const a = box?.querySelector<HTMLElement>('[aria-current]');
    if (!box || !a) return;
    const [outer, inner] = [box.getBoundingClientRect(), a.getBoundingClientRect()];
    if (inner.top < outer.top || inner.bottom > outer.bottom) box.scrollTop += inner.top - outer.top - outer.height / 2;
  };
  useEffect(reveal, [current]);

  const [copied, setCopied] = useState(false);
  const copyLink = (e: MouseEvent<HTMLAnchorElement>) => {
    // the link still does what a link does: it jumps, and the address bar has it
    void navigator.clipboard?.writeText(e.currentTarget.href).then(() => {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }, () => {});
  };

  const link = (e: { id: string; text: string }, children?: ReactNode) => (
    <a
      href={`#${e.id}`}
      aria-current={e.id === current ? 'location' : undefined}
      onClick={() => { if (!window.matchMedia(WIDE).matches) menu.current!.open = false; }}
    >
      {children}
      <span>{e.text}</span>
    </a>
  );

  return (
    <SimplePage
      lang={lang}
      page="/guide"
      title={t.title}
      head={(
        <div className="g-intro">
          {lead && <p className="g-lead">{lead}</p>}
          <div className="g-blocks">
            {/* a shortcut for the mouse: the same links are in the contents list, which the keyboard reaches */}
            <div className="g-row" aria-hidden="true">
              {parts.map((p, i) => (
                <a key={p.id} href={`#${p.id}`} tabIndex={-1} title={p.text} data-here={i === at || undefined}>
                  <Cube h={i === at ? 1.5 : 0.55} color={i === at ? COLORS.askLit : 0x2442b8} />
                  <span>{i + 1}</span>
                </a>
              ))}
            </div>
            <p className="g-aid">{words.parts(parts.length)}</p>
          </div>
        </div>
      )}
    >
      <div className="bp-wrap guide">
        <nav className="guide-toc" aria-label={t.contents} data-live={current ? true : undefined}>
          <details ref={menu} onToggle={reveal}>
            <summary>
              <span>{t.contents}</span>
              <span className="g-where">{parts[at]?.text}</span>
            </summary>
            <ul className="g-list">
              {parts.map((p, i) => (
                <li key={p.id} data-here={(current && i === at) || undefined}>
                  {link(p, <Cube {...look(i, current ? at : parts.length)} />)}
                  {p.sub.length > 0 && <ul>{p.sub.map((s) => <li key={s.id}>{link(s)}</li>)}</ul>}
                </li>
              ))}
            </ul>
          </details>
        </nav>
        <div className="guide-body">
          {[-1, ...parts.map((_, i) => i)].map((part) => {
            const own = parts[part];
            const inside = list.map((s, n) => ({ s, n })).filter(({ s }) => s.part === part).map(({ s, n }) => (
              <div key={s.head?.id ?? n} className={`g-sec${kind(s)}`}>
                {s.head?.type === 'h2' && <Strip count={parts.length} at={s.part} />}
                {s.head && (
                  <Head head={s.head} lang={lang} onCopy={copyLink}
                    fold={folding && s.head.type === 'h2' ? { open: opened.has(s.head.id), controls: `${s.head.id}-part`, toggle: () => toggle(s.head!.id) } : undefined} />
                )}
                {pieces(s.blocks, lang, s.part)}
              </div>
            ));
            return own ? (
              <div key={own.id} id={`${own.id}-part`} className="g-part" data-folded={(folding && !opened.has(own.id)) || undefined}>{inside}</div>
            ) : <Fragment key="intro">{inside}</Fragment>;
          })}
        </div>
        <p className="g-toast" role="status">{copied ? words.copied : ''}</p>
      </div>
    </SimplePage>
  );
}
