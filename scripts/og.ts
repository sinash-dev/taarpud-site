/**
 * Open Graph cards (1200x630 PNG), the logo for structured data (512x512) and the apple-touch-icon (180x180),
 * rendered from SVG with resvg.
 *
 * Fonts are loaded from the @fontsource static .woff files and converted to plain sfnt (TTF/OTF), because
 * resvg reads only sfnt. System fonts are switched off, so the output is identical on Windows, macOS and Linux CI.
 */
import { Resvg } from '@resvg/resvg-js';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { inflateSync } from 'node:zlib';
import type { RouteMeta } from '../src/data/routes';
import { PRICES, fmtEur } from '../src/data/site';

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
const FONT_FILES = [
  '@fontsource/manrope/files/manrope-latin-700-normal.woff',
  '@fontsource/manrope/files/manrope-latin-800-normal.woff',
  '@fontsource/manrope/files/manrope-latin-500-normal.woff',
  '@fontsource/manrope/files/manrope-latin-600-normal.woff',
  '@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-400-normal.woff',
  '@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-500-normal.woff',
];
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
      new Resvg(svg, {
        font: { fontFiles, loadSystemFonts: false, defaultFontFamily: 'Manrope Medium' },
        fitTo: { mode: 'width', value: width },
      }).render().asPng();
    return fn(render);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

/* ---------- design ---------- */
// White card, royal-blue headline; mirrors the tokens in src/styles/tokens.css.
const PAPER = '#ffffff';

const LINE = '#e3e7ee';
const LINE_STRONG = '#c5ccd8';
const INK = '#0a0f1c';
const INK2 = '#1b2333';
const MUTED = '#4a5468';
const COBALT = '#0040a1';
const EMERALD = '#17695a';
const TERRA = '#a63a34';
// The fontsource static files carry the weight in the family name (name ID 1), so the family is what selects the weight.
// The 700 file is family "Manrope" style Bold, so it is selected by font-weight, not by name.
const DISPLAY = 'Manrope';
const BRAND = 'Manrope ExtraBold';
const SANS = 'Manrope Medium';
const MONO = 'IBM Plex Mono';
const MONO_M = 'IBM Plex Mono Medium';
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** The BrandMark geometry (32 grid): frame with a gap in one corner around a solid T. */
const mark = (x: number, y: number, size: number, color: string, stroke = 2) =>
  `<g transform="translate(${x} ${y}) scale(${size / 32})" fill="none"><path d="M29 20V3H3v26h17" stroke="${color}" stroke-width="${stroke}" stroke-linejoin="miter"/><path d="M9 9h14v4h-5v10h-4V13H9z" fill="${color}"/></g>`;

/* ---------- motifs, drawn in the right-hand zone (x 770..1130, y 130..520) ---------- */
function motifHome(): string {
  const cx = 950, cy = 318;
  const r = rng(46);
  const core = Array.from({ length: 6 }, (_, i) => {
    const a = (Math.PI / 3) * i - Math.PI / 2;
    return [cx + Math.cos(a) * 62, cy + Math.sin(a) * 62] as const;
  });
  // 40 pruned obligations: muted dots scattered on the outside, each tied by a faint line to the nearest core node
  const out: string[] = [];
  const dots: (readonly [number, number])[] = [];
  while (dots.length < 40) {
    const a = r() * Math.PI * 2;
    const d = 118 + r() * 112;
    const p = [cx + Math.cos(a) * d * 1.05, cy + Math.sin(a) * d * 0.9] as const;
    if (p[0] < 790 || p[0] > 1120 || p[1] < 140 || p[1] > 478) continue;
    if (dots.some((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) < 26)) continue;
    dots.push(p);
  }
  for (const p of dots) {
    const n = core.reduce((b, c) => (Math.hypot(c[0] - p[0], c[1] - p[1]) < Math.hypot(b[0] - p[0], b[1] - p[1]) ? c : b));
    out.push(`<line x1="${p[0].toFixed(1)}" y1="${p[1].toFixed(1)}" x2="${n[0].toFixed(1)}" y2="${n[1].toFixed(1)}" stroke="${TERRA}" stroke-opacity=".3" stroke-width="1" stroke-dasharray="2 5"/>`);
  }
  for (const p of dots) out.push(`<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="3.4" fill="none" stroke="${TERRA}" stroke-opacity=".85" stroke-width="1.4"/>`);
  const ring = core.map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' ');
  out.push(`<polygon points="${ring}" fill="${COBALT}" fill-opacity=".06" stroke="${COBALT}" stroke-width="1.6"/>`);
  for (const [i, p] of core.entries()) for (const q of core.slice(i + 2, i === 0 ? 5 : 6)) out.push(`<line x1="${p[0].toFixed(1)}" y1="${p[1].toFixed(1)}" x2="${q[0].toFixed(1)}" y2="${q[1].toFixed(1)}" stroke="${COBALT}" stroke-opacity=".4" stroke-width="1"/>`);
  for (const p of core) out.push(`<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="8" fill="${EMERALD}"/>`);
  out.push(`<g font-family="${MONO}" font-size="17" letter-spacing="1.5"><text x="790" y="540" fill="${MUTED}">46 OBLIGATIONS</text><path d="M984 535H1008M1001 529l7 6-7 6" fill="none" stroke="${COBALT}" stroke-width="1.8"/><text x="1020" y="540" fill="${EMERALD}">6 CONTROLS</text></g>`);
  return out.join('\n');
}

function motifDeal(): string {
  const cols = 6, rows = 5, s = 42, gap = 12;
  const x0 = 790, y0 = 168;
  // answered (evidence), partial, gap
  const state = ['aaaaag', 'aapaaa', 'apaaga', 'aaagaa', 'paaaap'];
  const out: string[] = [`<text x="${x0}" y="${y0 - 22}" font-family="${MONO}" font-size="17" fill="${MUTED}" letter-spacing="1.5">QUESTIONNAIRE · ALL ANSWERED</text>`];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = x0 + c * (s + gap), y = y0 + r * (s + gap);
      const st = state[r][c];
      if (st === 'a') out.push(`<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="3" fill="${EMERALD}"/>`);
      else if (st === 'p') out.push(`<rect x="${x + 1}" y="${y + 1}" width="${s - 2}" height="${s - 2}" rx="3" fill="${COBALT}" fill-opacity=".08" stroke="${COBALT}" stroke-width="2"/>`);
      else out.push(`<rect x="${x + 1}" y="${y + 1}" width="${s - 2}" height="${s - 2}" rx="3" fill="none" stroke="${TERRA}" stroke-width="2" stroke-dasharray="5 4"/>`);
    }
  }
  const ly = y0 + rows * (s + gap) + 14;
  out.push(`<g font-family="${MONO}" font-size="15" fill="${MUTED}" letter-spacing="1">
    <rect x="${x0}" y="${ly - 11}" width="12" height="12" rx="2" fill="${EMERALD}"/><text x="${x0 + 20}" y="${ly}">EVIDENCED</text>
    <rect x="${x0 + 132}" y="${ly - 11}" width="12" height="12" rx="2" fill="none" stroke="${COBALT}" stroke-width="2"/><text x="${x0 + 152}" y="${ly}">PARTIAL</text>
    <rect x="${x0 + 250}" y="${ly - 11}" width="12" height="12" rx="2" fill="none" stroke="${TERRA}" stroke-width="2" stroke-dasharray="3 2"/><text x="${x0 + 270}" y="${ly}">GAP + PLAN</text></g>`);
  return out.join('\n');
}

function motifCrash(): string {
  const x = 780, y = 168, w = 356, h = 268;
  const lines: [string, string, string][] = [
    [MUTED, ' ', '@@ guardrail.ts'],
    [TERRA, '-', 'run(tool, input)'],
    [EMERALD, '+', 'if (!policy.allows('],
    [EMERALD, '+', '    tool, ctx)) {'],
    [EMERALD, '+', '  return deny("injected")'],
    [EMERALD, '+', '}'],
    [INK2, ' ', 'run(tool, input)'],
  ];
  const out: string[] = [
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${PAPER}" stroke="${LINE_STRONG}"/>`,
    `<line x1="${x}" y1="${y + 46}" x2="${x + w}" y2="${y + 46}" stroke="${LINE}"/>`,
    `<circle cx="${x + 22}" cy="${y + 23}" r="5" fill="${TERRA}"/>`,
    `<text x="${x + 38}" y="${y + 29}" font-family="${MONO}" font-size="15" fill="${MUTED}" letter-spacing="1">EXPLOIT-03 · REPLAY</text>`,
  ];
  lines.forEach(([c, sign, text], i) => {
    const ly = y + 82 + i * 28;
    if (c === EMERALD) out.push(`<rect x="${x + 1}" y="${ly - 20}" width="${w - 2}" height="28" fill="${EMERALD}" fill-opacity=".07"/>`);
    if (c === TERRA) out.push(`<rect x="${x + 1}" y="${ly - 20}" width="${w - 2}" height="28" fill="${TERRA}" fill-opacity=".06"/>`);
    out.push(`<text x="${x + 18}" y="${ly}" font-family="${MONO}" font-size="17" fill="${c}" xml:space="preserve">${sign}  ${esc(text)}</text>`);
  });
  return out.join('\n');
}

function motifShadow(): string {
  const cx = 950, cy = 326;
  const out: string[] = [];
  for (const r of [50, 100, 150, 200]) out.push(`<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${COBALT}" stroke-opacity="${r === 200 ? 0.28 : 0.4}" stroke-width="1"/>`);
  out.push(`<line x1="${cx - 200}" y1="${cy}" x2="${cx + 200}" y2="${cy}" stroke="${COBALT}" stroke-opacity=".28"/><line x1="${cx}" y1="${cy - 200}" x2="${cx}" y2="${cy + 200}" stroke="${COBALT}" stroke-opacity=".28"/>`);
  out.push(`<path d="M${cx} ${cy}L${cx + 141} ${cy - 141}A200 200 0 0 1 ${cx + 200} ${cy}Z" fill="${COBALT}" fill-opacity=".08"/><line x1="${cx}" y1="${cy}" x2="${cx + 141}" y2="${cy - 141}" stroke="${COBALT}" stroke-opacity=".6" stroke-width="1.5"/>`);
  const r = rng(7);
  const known: [number, number][] = [[-70, -30], [40, 64], [-120, 70], [86, -40], [-30, 112], [150, 20]];
  const hidden: [number, number][] = [[118, -112], [-150, -96], [-60, 150], [170, 110], [20, -170]];
  for (const [dx, dy] of known) out.push(`<circle cx="${cx + dx}" cy="${cy + dy}" r="5.5" fill="${EMERALD}"/>`);
  for (const [dx, dy] of hidden) out.push(`<circle cx="${cx + dx}" cy="${cy + dy}" r="14" fill="none" stroke="${TERRA}" stroke-opacity=".55" stroke-width="1.5"/><circle cx="${cx + dx}" cy="${cy + dy}" r="6" fill="${TERRA}"/>`);
  void r;
  out.push(`<circle cx="${cx}" cy="${cy}" r="4" fill="${INK}"/>`);
  out.push(`<g font-family="${MONO}" font-size="15" fill="${MUTED}" letter-spacing="1"><circle cx="770" cy="523" r="5" fill="${EMERALD}"/><text x="784" y="528">IN REGISTER</text><circle cx="930" cy="523" r="6" fill="${TERRA}"/><text x="944" y="528">NOT IN REGISTER</text></g>`);
  return out.join('\n');
}

/* ---------- cards ---------- */
interface Card {
  slug: string;
  kicker: string;
  headline: string[];
  sub: string[];
  motif?: () => string;
  size?: number;
}

const CARDS: Card[] = [
  {
    slug: 'home',
    kicker: 'EU AI ACT ENGINEERING · FIXED-PRICE SPRINTS',
    headline: ['Consultants get paid', 'to add AI compliance.', 'We get paid to', 'delete it.'],
    sub: ['Fixed-price engineering sprints that make', 'EU AI Act obligations smaller.'],
    motif: motifHome,
    size: 62,
  },
  {
    slug: 'de-scoping-sprint',
    kicker: `1-WEEK SPRINT · ${fmtEur(PRICES.descopeFounding)} FIXED`,
    headline: ['Consultants get paid', 'to add AI compliance.', 'We get paid to', 'delete it.'],
    sub: ['A fixed-price sprint that re-scopes one', 'high-risk AI system under the EU AI Act.'],
    motif: motifHome,
    size: 62,
  },
  {
    slug: 'deal-unblocker',
    kicker: `5-DAY SPRINT · ${fmtEur(PRICES.dealPack)} FIXED`,
    headline: ['5-Day Enterprise', 'AI Deal Unblocker'],
    sub: ['The buyer’s AI questionnaire, answered', 'with evidence in five working days.'],
    motif: motifDeal,
  },
  {
    slug: 'crash-test',
    kicker: `1-WEEK SPRINT · ${fmtEur(PRICES.crashFounding)} FIXED`,
    headline: ['1-Week AI Agent', '& GenAI Crash-Test'],
    sub: ['Replayable exploit traces, and guardrails', 'delivered as code diffs.'],
    motif: motifCrash,
  },
  {
    slug: 'shadow-ai',
    kicker: `1-WEEK SPRINT · FROM ${fmtEur(PRICES.shadowUpTo500)} FIXED`,
    headline: ['1-Week Shadow AI', '& LeanIX Register', 'Discovery'],
    sub: ['The AI inside tools you already license,', 'found and classified.'],
    motif: motifShadow,
  },
  {
    slug: 'legal',
    kicker: 'LEGAL · IMPRESSUM & PRIVACY',
    headline: ['Impressum', '& Privacy'],
    sub: ['Company details and privacy policy', 'for the Taarpud website.'],
  },
  {
    slug: 'default',
    kicker: 'ENGINEERING-LED AI GOVERNANCE',
    headline: ['Same product.', 'Fewer obligations.'],
    sub: ['EU AI Act de-scoping sprints,', 'fixed price.'],
  },
];

function cardSvg(c: Card): string {
  const size = c.size ?? 68;
  const lh = Math.round(size * 1.08);
  const kickerY = c.headline.length > 3 ? 168 : c.headline.length === 3 ? 192 : 214;
  const h0 = kickerY + 20 + size;
  const subY = h0 + (c.headline.length - 1) * lh + 58;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <pattern id="grid" width="48" height="48" patternUnits="userSpaceOnUse"><path d="M48 0H0V48" fill="none" stroke="${COBALT}" stroke-opacity=".05" stroke-width="1"/></pattern>
  </defs>
  <rect width="1200" height="630" fill="${PAPER}"/>
  <rect width="1200" height="630" fill="url(#grid)"/>
  <rect x="28.5" y="28.5" width="1143" height="573" fill="none" stroke="${LINE_STRONG}" stroke-width="1"/>
  ${mark(72, 62, 44, COBALT)}
  <text x="128" y="94" font-family="${BRAND}" font-size="32" letter-spacing="-1" fill="${COBALT}">Taarpud</text>
  <text x="72" y="${kickerY}" font-family="${MONO_M}" font-size="19" letter-spacing="3" fill="${COBALT}">${esc(c.kicker)}</text>
  ${c.headline.map((l, i) => `<text x="70" y="${h0 + i * lh}" font-family="${DISPLAY}" font-weight="700" font-size="${size}" letter-spacing="-2.5" fill="${COBALT}">${esc(l)}</text>`).join('\n  ')}
  ${c.sub.map((l, i) => `<text x="72" y="${subY + i * 34}" font-family="${SANS}" font-size="23" fill="${INK2}">${esc(l)}</text>`).join('\n  ')}
  ${c.motif ? c.motif() : ''}
</svg>`;
}

/** Square mark on white, for the JSON-LD logo (512) and the apple-touch-icon (180). */
function iconSvg(size: number): string {
  const m = size * 0.56;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"><rect width="${size}" height="${size}" fill="${PAPER}"/>${mark((size - m) / 2, (size - m) / 2, m, COBALT, 2)}</svg>`;
}

/**
 * Writes <outDir>/<og>.png for every route (plus "default" for the 404 page), og/logo.png, and apple-touch-icon.png
 * next to the og folder. Returns the number of files written.
 */
export async function renderOgImages(routes: RouteMeta[], outDir: string): Promise<number> {
  mkdirSync(outDir, { recursive: true });
  for (const r of routes) if (!CARDS.some((c) => c.slug === r.og)) throw new Error(`no Open Graph card defined for "${r.og}"`);
  const wanted = new Set(['default', ...routes.map((r) => r.og)]);
  return withFonts((render) => {
    let n = 0;
    for (const c of CARDS) {
      if (!wanted.has(c.slug)) continue;
      writeFileSync(join(outDir, `${c.slug}.png`), render(cardSvg(c), 1200));
      n++;
    }
    writeFileSync(join(outDir, 'logo.png'), render(iconSvg(512), 512));
    writeFileSync(join(dirname(outDir), 'apple-touch-icon.png'), render(iconSvg(180), 180));
    return n + 2;
  });
}
