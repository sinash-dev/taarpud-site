/**
 * Open Graph cards (1200x630 PNG), the logo for structured data (512x512) and the apple-touch-icon (180x180),
 * rendered from SVG with resvg.
 *
 * Fonts are loaded from the @fontsource static Manrope .woff files and converted to plain sfnt (TTF/OTF), because
 * resvg reads only sfnt. System fonts are switched off, so the output is identical on Windows, macOS and Linux CI.
 */
import { Resvg } from '@resvg/resvg-js';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { inflateSync } from 'node:zlib';
import type { RouteMeta } from '../src/data/routes';
import { CUBES } from '../src/components/logo-hub/layout';

/* ---------- fonts: WOFF1 -> sfnt ---------- */
export function woffToSfnt(woff: Buffer): Buffer {
  if (woff.toString('latin1', 0, 4) !== 'wOFF') throw new Error('not a WOFF1 file');
  const flavor = woff.readUInt32BE(4);
  const numTables = woff.readUInt16BE(12);
  const dirSize = 12 + 16 * numTables;
  const tables: { tag: Buffer; sum: number; data: Buffer }[] = [];
  for (let i = 0; i < numTables; i++) {
    const e = 44 + 20 * i;
    const offset = woff.readUInt32BE(e + 4);
    const compLength = woff.readUInt32BE(e + 8);
    const origLength = woff.readUInt32BE(e + 12);
    const raw = woff.subarray(offset, offset + compLength);
    tables.push({ tag: woff.subarray(e, e + 4), sum: woff.readUInt32BE(e + 16), data: compLength < origLength ? inflateSync(raw) : Buffer.from(raw) });
  }
  const pad4 = (n: number) => (n + 3) & ~3;
  const out = Buffer.alloc(dirSize + tables.reduce((n, t) => n + pad4(t.data.length), 0));
  let es = 0;
  while (1 << (es + 1) <= numTables) es++;
  const searchRange = (1 << es) * 16;
  out.writeUInt32BE(flavor, 0);
  out.writeUInt16BE(numTables, 4);
  out.writeUInt16BE(searchRange, 6);
  out.writeUInt16BE(es, 8);
  out.writeUInt16BE(numTables * 16 - searchRange, 10);
  let pos = dirSize;
  tables.forEach((t, i) => {
    const d = 12 + 16 * i;
    t.tag.copy(out, d);
    out.writeUInt32BE(t.sum, d + 4);
    out.writeUInt32BE(pos, d + 8);
    out.writeUInt32BE(t.data.length, d + 12);
    t.data.copy(out, pos);
    pos += pad4(t.data.length);
  });
  return out;
}

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const FONT_FILES = [500, 700].map((w) => `@fontsource/manrope/files/manrope-latin-${w}-normal.woff`);
/** resvg-js (2.6) takes font files by path, so the converted fonts go to a temp folder for the length of a render. */
function withFonts<T>(fn: (render: (svg: string, width: number) => Buffer) => T): T {
  const dir = mkdtempSync(join(tmpdir(), 'taarpud-fonts-'));
  try {
    const fontFiles = FONT_FILES.map((f, i) => {
      const p = join(dir, `${i}.ttf`);
      writeFileSync(p, woffToSfnt(readFileSync(join(ROOT, 'node_modules', f))));
      return p;
    });
    const render = (svg: string, width: number) =>
      new Resvg(svg, { font: { fontFiles, loadSystemFonts: false, defaultFontFamily: 'Manrope' }, fitTo: { mode: 'width', value: width } })
        .render()
        .asPng();
    return fn(render);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

/* ---------- design: the hub's blue-to-black field with the mark as isometric blocks ---------- */
const BLUE = '#1C39BB';
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** The BrandMark geometry (32 grid): frame with a gap in one corner around a solid T. */
const mark = (x: number, y: number, size: number, color: string) =>
  `<g transform="translate(${x} ${y}) scale(${size / 32})" fill="none"><path d="M29 20V3H3v26h17" stroke="${color}" stroke-width="2"/><path d="M9 9h14v4h-5v10h-4V13H9z" fill="${color}"/></g>`;

/** The hub's cluster, drawn flat: each cube as three faces, back to front. */
function blocks(cx: number, cy: number, u: number): string {
  const p = (x: number, y: number, z: number) => `${(cx + (x - z) * u * 0.87).toFixed(1)},${(cy + ((x + z) * 0.5 - y) * u).toFixed(1)}`;
  return [...CUBES]
    .sort((a, b) => a.x + a.z - (b.x + b.z))
    .map(({ x, z, height: h }) => {
      const s = 0.43;
      const face = (pts: string[], fill: string) => `<polygon points="${pts.join(' ')}" fill="${fill}" stroke="#ffffff" stroke-opacity=".6" stroke-width="1"/>`;
      return (
        face([p(x - s, h, z - s), p(x + s, h, z - s), p(x + s, h, z + s), p(x - s, h, z + s)], '#1a2f94') +
        face([p(x - s, h, z + s), p(x + s, h, z + s), p(x + s, 0, z + s), p(x - s, 0, z + s)], '#0f1f66') +
        face([p(x + s, h, z - s), p(x + s, h, z + s), p(x + s, 0, z + s), p(x + s, 0, z - s)], '#0a1547')
      );
    })
    .join('');
}

function wrap(text: string, max = 24): string[] {
  const lines: string[] = [];
  for (const word of text.split(' ')) {
    const last = lines.at(-1);
    if (last !== undefined && `${last} ${word}`.length <= max) lines[lines.length - 1] = `${last} ${word}`;
    else lines.push(word);
  }
  return lines;
}

function cardSvg(heading: string): string {
  const lines = wrap(heading);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${BLUE}"/><stop offset=".5" stop-color="#12267F"/><stop offset="1" stop-color="#000000"/></linearGradient></defs>
  <rect width="1200" height="630" fill="url(#g)"/>
  ${blocks(910, 340, 27)}
  ${mark(72, 58, 40, '#ffffff')}
  <text x="124" y="90" font-family="Manrope" font-weight="700" font-size="32" fill="#ffffff">Taarpud</text>
  ${lines.map((l, i) => `<text x="70" y="${230 + i * 62}" font-family="Manrope" font-weight="700" font-size="50" letter-spacing="-1.5" fill="#ffffff">${esc(l)}</text>`).join('')}
</svg>`;
}

/** Square mark on white, for the JSON-LD logo (512) and the apple-touch-icon (180). */
function iconSvg(size: number): string {
  const m = size * 0.56;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"><rect width="${size}" height="${size}" fill="#ffffff"/>${mark((size - m) / 2, (size - m) / 2, m, BLUE)}</svg>`;
}

/**
 * Writes <outDir>/<og>.png for every route (plus "default" for the 404 page), og/logo.png, and apple-touch-icon.png
 * next to the og folder. Returns the number of files written.
 */
export async function renderOgImages(routes: RouteMeta[], outDir: string): Promise<number> {
  mkdirSync(outDir, { recursive: true });
  const cards = new Map([['default', routes[0].heading], ...routes.map((r) => [r.og, r.heading] as [string, string])]);
  return withFonts((render) => {
    for (const [slug, heading] of cards) writeFileSync(join(outDir, `${slug}.png`), render(cardSvg(heading), 1200));
    writeFileSync(join(outDir, 'logo.png'), render(iconSvg(512), 512));
    writeFileSync(join(dirname(outDir), 'apple-touch-icon.png'), render(iconSvg(180), 180));
    return cards.size + 2;
  });
}
