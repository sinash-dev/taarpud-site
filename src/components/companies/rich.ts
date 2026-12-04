/**
 * Parser for the small safe inline format used by `Rich` text fields. Pure, no React.
 * Link limits: the URL cannot contain spaces or ")" and the label cannot contain "]". Allowed targets are
 * "/site/path", "#anchor" and http(s) URLs; any other target (mailto:, javascript:, "//host", empty) leaves
 * just the label as plain text. Unclosed "**" or "`" stay literal. Bold cannot nest; links may sit inside bold.
 */

export type Inline =
  | { k: 'text'; v: string }
  | { k: 'code'; v: string }
  | { k: 'b'; children: Inline[] }
  | { k: 'a'; v: string; href: string; kind: 'internal' | 'anchor' | 'external' };

export type Block = { k: 'p'; inlines: Inline[] } | { k: 'ul'; items: Inline[][] };

export type HrefKind = 'internal' | 'anchor' | 'external' | 'invalid';

/** Only site paths, in-page anchors and http(s) URLs are links. Anything else (javascript:, mailto:, //host) renders as plain text. */
export function classifyHref(href: string): HrefKind {
  if (/^\/(?!\/)/.test(href)) return 'internal';
  if (/^#[\w-]+$/.test(href)) return 'anchor';
  if (/^https?:\/\/[^\s]+$/i.test(href)) return 'external';
  return 'invalid';
}

const INLINE = /\[([^\]]+)\]\(([^)\s]+)\)|\*\*([^*]+)\*\*|`([^`]+)`/g;

export function parseInline(src: string, allowBold = true): Inline[] {
  const out: Inline[] = [];
  let last = 0;
  const re = new RegExp(INLINE.source, 'g');
  for (let m = re.exec(src); m; m = re.exec(src)) {
    if (m.index > last) out.push({ k: 'text', v: src.slice(last, m.index) });
    if (m[1] !== undefined) {
      const kind = classifyHref(m[2]);
      if (kind === 'invalid') out.push({ k: 'text', v: m[1] });
      else out.push({ k: 'a', v: m[1], href: m[2], kind });
    } else if (m[3] !== undefined) {
      if (allowBold) out.push({ k: 'b', children: parseInline(m[3], false) });
      else out.push({ k: 'text', v: m[3] });
    } else if (m[4] !== undefined) {
      out.push({ k: 'code', v: m[4] });
    }
    last = m.index + m[0].length;
  }
  if (last < src.length) out.push({ k: 'text', v: src.slice(last) });
  return out;
}

/** Paragraphs are separated by a blank line; consecutive lines starting with "- " form a list. */
export function parseRich(src: string): Block[] {
  const blocks: Block[] = [];
  const chunks = src.replace(/\r\n?/g, '\n').split(/\n{2,}/);
  for (const chunk of chunks) {
    let para: string[] = [];
    let list: string[] = [];
    const flushPara = () => { if (para.length) blocks.push({ k: 'p', inlines: parseInline(para.join(' ').trim()) }); para = []; };
    const flushList = () => { if (list.length) blocks.push({ k: 'ul', items: list.map((l) => parseInline(l)) }); list = []; };
    for (const raw of chunk.split('\n')) {
      const line = raw.trim();
      if (!line) continue;
      if (/^- /.test(line)) { flushPara(); list.push(line.slice(2).trim()); } else { flushList(); para.push(line); }
    }
    flushPara();
    flushList();
  }
  return blocks;
}

/** Plain text of a Rich string (links and emphasis removed), used for search. */
export function stripRich(src: string): string {
  const text = (ins: Inline[]): string => ins.map((i) => (i.k === 'b' ? text(i.children) : i.v)).join('');
  return parseRich(src).map((b) => (b.k === 'p' ? text(b.inlines) : b.items.map(text).join(' '))).join(' ');
}
