/**
 * The guide's Markdown: headings, paragraphs, lists, check boxes, tables, quotes, question and answer pairs, and inside a
 * line bold, italic and links. Nothing else is in the text; content.test.ts and coverage.test.ts hold that all of it shows.
 */
export type Block =
  | { type: 'h2' | 'h3'; text: string; id: string }
  | { type: 'p'; text: string }
  /** a whole paragraph in italics: a quiet label */
  | { type: 'note'; text: string }
  /** a paragraph that is one link: a button */
  | { type: 'action'; label: string; href: string }
  | { type: 'qa'; q: string; a: string }
  | { type: 'ul' | 'ol' | 'check'; items: string[] }
  /** paragraphs of a quote, each a list of its lines */
  | { type: 'quote'; paragraphs: string[][] }
  | { type: 'table'; head: string[]; rows: string[][] };

export type Inline = { type: 'text' | 'strong' | 'em'; text: string } | { type: 'link'; text: string; href: string };

const slug = (text: string) =>
  text.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/ß/g, 'ss').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** "a **b** [c](/d)" -> parts. Square brackets without an address are placeholders and stay as they are. */
export function inline(text: string): Inline[] {
  const out: Inline[] = [];
  const mark = /\*\*(.+?)\*\*|\*([^*]+)\*|\[([^\]]+)\]\(([^)]+)\)/g;
  let at = 0;
  for (const m of text.matchAll(mark)) {
    if (m.index > at) out.push({ type: 'text', text: text.slice(at, m.index) });
    if (m[1] !== undefined) out.push({ type: 'strong', text: m[1] });
    else if (m[2] !== undefined) out.push({ type: 'em', text: m[2] });
    else out.push({ type: 'link', text: m[3], href: m[4] });
    at = m.index + m[0].length;
  }
  if (at < text.length) out.push({ type: 'text', text: text.slice(at) });
  return out;
}

/** the words of a line without its marks */
export const plain = (text: string): string => inline(text).map((p) => (p.type === 'strong' || p.type === 'em' ? plain(p.text) : p.text)).join('');

const cells = (line: string) => line.replace(/^\||\|$/g, '').split('|').map((c) => c.trim());

export function parseGuide(markdown: string) {
  let title = '';
  const blocks: Block[] = [];
  const lines = markdown.split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!line.trim()) continue;
    const heading = line.match(/^(#{1,3}) (.+)$/);
    const box = line.match(/^- \[ \] (.+)$/);
    const item = line.match(/^(-|\d+\.) (.+)$/);
    if (heading) {
      if (heading[1] === '#') title = heading[2];
      else blocks.push({ type: heading[1] === '##' ? 'h2' : 'h3', text: heading[2], id: slug(heading[2]) });
    } else if (line.startsWith('|')) {
      const head = cells(line);
      const rows: string[][] = [];
      // the second line is the rule under the header
      for (i += 2; lines[i]?.startsWith('|'); i++) rows.push(cells(lines[i]));
      i--;
      blocks.push({ type: 'table', head, rows });
    } else if (line.startsWith('>')) {
      const paragraphs: string[][] = [[]];
      for (; lines[i]?.startsWith('>'); i++) {
        const text = lines[i].replace(/^> ?/, '').trim();
        if (text) paragraphs[paragraphs.length - 1].push(text);
        else paragraphs.push([]);
      }
      i--;
      blocks.push({ type: 'quote', paragraphs: paragraphs.filter((p) => p.length) });
    } else if (box || item) {
      const type = box ? 'check' : item![1] === '-' ? 'ul' : 'ol';
      const text = box ? box[1] : item![2];
      const last = blocks.at(-1);
      if (last && last.type === type) last.items.push(text);
      else blocks.push({ type, items: [text] });
    } else {
      const action = line.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      const note = line.match(/^\*([^*].*)\*$/);
      // a bold line with the answer on the very next one is a question; an ordinary paragraph is one line
      const next = lines[i + 1];
      if (/^\*\*[^*]+\*\*$/.test(line) && next?.trim() && !/^([#>|-]|\d+\.|\*\*)/.test(next)) {
        blocks.push({ type: 'qa', q: line.slice(2, -2), a: next });
        i++;
      } else if (action) blocks.push({ type: 'action', label: action[1], href: action[2] });
      else if (note) blocks.push({ type: 'note', text: note[1] });
      else blocks.push({ type: 'p', text: line });
    }
  }
  return { title, blocks };
}

export const headingIds = (blocks: Block[]) => blocks.flatMap((b) => ('id' in b ? [b.id] : []));
