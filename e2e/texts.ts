/** Every line of text a visitor can see right now, and which of them lie on each other. */
import type { Page } from '@playwright/test';

export const settle = (page: Page, ms: number) => page.waitForTimeout(ms);

export const visibleTexts = (page: Page) =>
  page.evaluate(() => {
    type R = { left: number; top: number; right: number; bottom: number; full: number; text: string; el: number };
    const bar = document.querySelector('.bp-nav')?.getBoundingClientRect().bottom ?? 0;
    const stage = document.querySelector<HTMLElement>('.story-stage');
    // on a narrow screen the pinned picture covers the text that scrolls under it
    const cover = stage && innerWidth < 900 && getComputedStyle(stage).display !== 'none' ? stage.getBoundingClientRect() : null;
    const out: R[] = [];
    const elements: Element[] = [];
    const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n = walk.nextNode(); n; n = walk.nextNode()) {
      const el = n.parentElement!;
      const text = n.textContent!.trim();
      if (!text || el.closest('script, style, noscript, .sr-only, .skip, details:not([open]) > :not(summary)')) continue;
      if (!el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
      // cut each line to what the boxes around it let through
      const clip = { left: 0, top: 0, right: innerWidth, bottom: innerHeight };
      for (let a: Element | null = el; a && a !== document.body; a = a.parentElement) {
        const s = getComputedStyle(a);
        if (Number(s.opacity) < 0.05) clip.bottom = -1;
        if (s.overflowX === 'visible' && s.overflowY === 'visible') continue;
        const r = a.getBoundingClientRect();
        clip.left = Math.max(clip.left, r.left);
        clip.top = Math.max(clip.top, r.top);
        clip.right = Math.min(clip.right, r.right);
        clip.bottom = Math.min(clip.bottom, r.bottom);
      }
      if (!el.closest('.bp-nav')) clip.top = Math.max(clip.top, bar);
      // the pinned picture covers only its own story's texts, which scroll under it
      // (the lines under the picture lie on it, after the texts in the page)
      if (cover && !el.closest('.story-stage, .story-foot') && stage!.parentElement!.contains(el)) clip.top = Math.max(clip.top, cover.bottom);
      // on a narrow screen the guide's contents bar is opaque and stays on top; its text scrolls under it
      const contents = innerWidth < 960 && el.closest('.guide-body') ? document.querySelector('.guide-toc') : null;
      if (contents) clip.top = Math.max(clip.top, contents.getBoundingClientRect().bottom);
      const range = document.createRange();
      range.selectNodeContents(n);
      elements.push(el);
      for (const r of range.getClientRects()) {
        const line = { left: Math.max(r.left, clip.left), top: Math.max(r.top, clip.top), right: Math.min(r.right, clip.right), bottom: Math.min(r.bottom, clip.bottom) };
        if (line.right - line.left > 3 && line.bottom - line.top > 6) out.push({ ...line, full: r.height, text: text.slice(0, 40), el: elements.length - 1 });
      }
    }
    const clashes: string[] = [];
    for (let i = 0; i < out.length; i++) {
      for (let j = i + 1; j < out.length; j++) {
        const a = out[i], b = out[j];
        if (a.el === b.el) continue;
        const w = Math.min(a.right, b.right) - Math.max(a.left, b.left);
        const h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
        // the box of a line is taller than its letters: neighbouring lines may share a few pixels
        if (w > 2 && h > 0.3 * Math.min(a.full, b.full)) clashes.push(`"${a.text}" / "${b.text}"`);
      }
    }
    // the top bar is always there: it does not make a screen say anything
    return { lines: out.filter((l) => !elements[l.el].closest('.bp-nav')).length, clashes };
  });
