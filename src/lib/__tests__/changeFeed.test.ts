import { describe, expect, it } from 'vitest';
import { feedItems, jsonFeed, rssFeed, xmlEscape } from '../changeFeed';
import type { GraphChange } from '../graphCore';
import { changes } from '../graph';

const SITE = 'https://example.org/';
const meta = { title: 'Site: what changed', description: 'Changes & more', siteUrl: SITE, feedUrl: `${SITE}changes.xml` };
const change = (o: Partial<GraphChange> = {}): GraphChange => ({
  id: 'a.2026-01-01.x', date: '2026-01-01', instrumentId: 'a', kind: 'adopted', title: 'Rules <new> & "quoted"', summary: 'It says 1 < 2 & more.', sourceUrl: 'https://example.org/s', affects: [], review: { status: 'human_reviewed' }, ...o,
});

/** Minimal well-formedness check: tags balance, and every ampersand starts an entity. */
function wellFormed(xml: string): boolean {
  const body = xml.replace(/<\?xml[^>]*\?>/, '');
  if (/&(?!(amp|lt|gt|quot|apos);)/.test(body)) return false;
  const stack: string[] = [];
  for (const m of body.matchAll(/<(\/?)([\w:]+)([^<>]*?)(\/?)>/g)) {
    if (m[4]) continue;
    if (m[1]) { if (stack.pop() !== m[2]) return false; } else stack.push(m[2]);
  }
  return stack.length === 0 && !/<[^\w/!?]/.test(body);
}

describe('xmlEscape', () => {
  it('escapes the five XML characters', () => {
    expect(xmlEscape(`<a href="x">Tom & 'Jerry'</a>`)).toBe('&lt;a href=&quot;x&quot;&gt;Tom &amp; &apos;Jerry&apos;&lt;/a&gt;');
  });
  it('removes characters XML 1.0 forbids', () => {
    expect(xmlEscape('a\u0000b\u0008c\u000Bd')).toBe('abcd');
    expect(xmlEscape('tab\tnew\nline')).toBe('tab\tnew\nline');
  });
});

describe('feedItems', () => {
  it('links to the change anchor on the changes page', () => {
    const [i] = feedItems([change()], SITE);
    expect(i.url).toBe('https://example.org/changes/#a.2026-01-01.x');
    expect(i.id).toBe('a.2026-01-01.x');
    expect(i.date).toBe('2026-01-01');
  });
  it('labels drafts in the summary but not reviewed items', () => {
    const [d] = feedItems([change({ review: { status: 'machine_draft' } })], SITE);
    expect(d.summary).toContain('Draft – not yet reviewed');
    const [r] = feedItems([change()], SITE);
    expect(r.summary).toBe('It says 1 < 2 & more.');
  });
  it('keeps the order given', () => {
    const items = feedItems([change({ id: 'b' }), change({ id: 'a' })], SITE);
    expect(items.map((i) => i.id)).toEqual(['b', 'a']);
  });
});

describe('rssFeed', () => {
  const xml = rssFeed(feedItems([change()], SITE), meta);
  it('is RSS 2.0 and well formed with hostile text escaped', () => {
    expect(xml).toContain('<rss version="2.0"');
    expect(xml).toContain('Rules &lt;new&gt; &amp; &quot;quoted&quot;');
    expect(wellFormed(xml)).toBe(true);
  });
  it('has guid, link and a valid pubDate', () => {
    expect(xml).toContain('<guid isPermaLink="false">a.2026-01-01.x</guid>');
    expect(xml).toContain('<link>https://example.org/changes/#a.2026-01-01.x</link>');
    expect(xml).toContain('<pubDate>Thu, 01 Jan 2026 12:00:00 GMT</pubDate>');
  });
  it('handles an empty list', () => {
    expect(wellFormed(rssFeed([], meta))).toBe(true);
  });
  it('is well formed for the real data', () => {
    expect(wellFormed(rssFeed(feedItems(changes(), SITE), meta))).toBe(true);
  });
});

describe('jsonFeed', () => {
  const feed = JSON.parse(JSON.stringify(jsonFeed(feedItems([change()], SITE), { ...meta, feedUrl: `${SITE}changes.json` })));
  it('has the JSON Feed 1.1 required fields', () => {
    expect(feed.version).toBe('https://jsonfeed.org/version/1.1');
    expect(typeof feed.title).toBe('string');
    expect(Array.isArray(feed.items)).toBe(true);
    for (const it of feed.items) {
      expect(typeof it.id).toBe('string');
      expect(it.content_text || it.content_html).toBeTruthy();
    }
  });
  it('maps id, url, title and date', () => {
    expect(feed.items[0]).toMatchObject({ id: 'a.2026-01-01.x', url: 'https://example.org/changes/#a.2026-01-01.x', title: 'Rules <new> & "quoted"', date_published: '2026-01-01T12:00:00Z' });
    expect(feed.feed_url).toBe('https://example.org/changes.json');
  });
  it('has unique ids for the real data', () => {
    const real = jsonFeed(feedItems(changes(), SITE), meta);
    expect(real.items.length).toBeGreaterThan(0);
    expect(new Set(real.items.map((i) => i.id)).size).toBe(real.items.length);
    for (const i of real.items) expect(Number.isNaN(Date.parse(i.date_published))).toBe(false);
  });
});
