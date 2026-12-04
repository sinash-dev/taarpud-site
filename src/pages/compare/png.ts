import { COMPARE, TOPICS } from '../../data/compare';
import { FRAMEWORKS } from '../../data/frameworks';
import { exportFile } from '../../lib/exportFile';

/** A colour from the page's own tokens, so the picture matches the theme the visitor is looking at. */
function token(name: string, fallback: string): string {
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v || fallback;
}

/**
 * Draws the grid straight onto a canvas (no libraries) and downloads it as a PNG. Each cell shows three bars and the
 * level as a digit, so it reads in greyscale. Nothing is added up: no total, no average, no area.
 */
export function gridPng() {
  const cw = 92, rh = 44, lw = 230, top = 70, pad = 24;
  const W = pad * 2 + lw + cw * FRAMEWORKS.length, H = top + rh * TOPICS.length + 60;
  const paper = token('--paper', '#ffffff'), ink = token('--ink', '#111111'), ink2 = token('--ink2', '#333333'), muted = token('--muted', '#555555'), line = token('--line-strong', '#888888');
  const cv = document.createElement('canvas');
  const k = 2;
  cv.width = W * k; cv.height = H * k;
  const g = cv.getContext('2d')!;
  g.scale(k, k);
  g.fillStyle = paper; g.fillRect(0, 0, W, H);
  g.font = '600 15px "Source Serif 4 Variable", Georgia, serif'; g.fillStyle = ink;
  g.fillText('AI Risk Explorer · how firmly each framework addresses each topic', pad, 32);
  g.font = '700 12px Manrope Variable, Manrope, sans-serif';
  FRAMEWORKS.forEach((f, i) => { g.fillStyle = ink2; g.textAlign = 'center'; g.fillText(f.short.length > 12 ? f.short.slice(0, 11) + '…' : f.short, pad + lw + cw * i + cw / 2, top - 12); });
  g.textAlign = 'left';
  TOPICS.forEach((t, r) => {
    const y = top + rh * r;
    g.fillStyle = ink2; g.font = '700 13px Manrope Variable, Manrope, sans-serif';
    g.fillText(t.label, pad, y + rh / 2 + 4);
    FRAMEWORKS.forEach((f, c) => {
      const lv = COMPARE[t.id][f.id][0];
      const x = pad + lw + cw * c;
      g.strokeStyle = line; g.lineWidth = 1;
      g.beginPath(); g.roundRect(x + 2.5, y + 2.5, cw - 5, rh - 5, 8); g.stroke();
      for (let i = 1; i <= 3; i++) {
        const bh = 5 + i * 4, bx = x + cw / 2 - 22 + (i - 1) * 9, by = y + rh / 2 + 8 - bh;
        if (i <= lv) { g.fillStyle = ink; g.fillRect(bx, by, 6, bh); }
        else { g.strokeStyle = line; g.lineWidth = 1; g.strokeRect(bx + 0.5, by + 0.5, 5, bh - 1); }
      }
      g.fillStyle = ink; g.font = '700 14px "IBM Plex Mono", monospace'; g.textAlign = 'left';
      g.fillText(String(lv), x + cw / 2 + 12, y + rh / 2 + 6);
    });
  });
  g.fillStyle = muted; g.font = '12px Manrope Variable, Manrope, sans-serif'; g.textAlign = 'left';
  g.fillText('Bars: 0 not addressed · 1 guidance only · 2 required in some cases · 3 detailed binding rule. Editorial scores for learning, not legal advice.', pad, H - 22);
  cv.toBlob((b) => b && exportFile('png', b, 'ai-risk-explorer-compare.png'), 'image/png');
}
