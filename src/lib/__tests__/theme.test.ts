import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { THEME_BOOT } from '../theme';

describe('theme', () => {
  it('index.html sets the theme before first paint with the same script as the app', () => {
    const html = readFileSync(join(__dirname, '../../../index.html'), 'utf8');
    expect(html).toContain(`<script>${THEME_BOOT}</script>`);
    expect(html.indexOf(THEME_BOOT)).toBeLessThan(html.indexOf('<title>'));
  });
  it('defaults to light when nothing valid is saved', () => {
    expect(THEME_BOOT).toContain("if(t!=='light'&&t!=='dark'){t='light'}");
    expect(THEME_BOOT).toContain("getItem('tarpud-theme')");
  });
});
