/** Pure builders for the change feeds (RSS 2.0 and JSON Feed 1.1). Used by scripts/postbuild.ts. */
import { reviewLabel } from './graphCore';
import type { GraphChange } from './graphCore';

export interface FeedItem {
  id: string;
  title: string;
  url: string;
  /** ISO date, YYYY-MM-DD */
  date: string;
  summary: string;
}

export interface FeedMeta {
  title: string;
  description: string;
  /** Site origin ending in "/" */
  siteUrl: string;
  /** Absolute URL of this feed */
  feedUrl: string;
}

/** Escape text for XML, and drop characters XML 1.0 does not allow. */
export function xmlEscape(s: string): string {
  return s
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g, '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/** Items for the feeds, in the order given (the adapter returns newest first). Drafts say so in the summary. */
export function feedItems(changes: readonly GraphChange[], siteUrl: string): FeedItem[] {
  return changes.map((c) => {
    const draft = reviewLabel(c.review.status);
    return {
      id: c.id,
      title: c.title,
      url: `${siteUrl}changes/#${encodeURIComponent(c.id)}`,
      date: c.date,
      summary: draft ? `${c.summary} ${draft}.` : c.summary,
    };
  });
}

const noon = (iso: string) => new Date(`${iso}T12:00:00Z`);

export function rssFeed(items: readonly FeedItem[], meta: FeedMeta): string {
  const body = items
    .map((i) => `    <item><title>${xmlEscape(i.title)}</title><link>${xmlEscape(i.url)}</link><guid isPermaLink="false">${xmlEscape(i.id)}</guid><pubDate>${noon(i.date).toUTCString()}</pubDate><description>${xmlEscape(i.summary)}</description></item>`)
    .join('\n');
  const latest = items.reduce((m, i) => (i.date > m ? i.date : m), '');
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${xmlEscape(meta.title)}</title>
    <link>${xmlEscape(meta.siteUrl)}changes/</link>
    <description>${xmlEscape(meta.description)}</description>
    <language>en-GB</language>
${latest ? `    <lastBuildDate>${noon(latest).toUTCString()}</lastBuildDate>\n` : ''}    <atom:link href="${xmlEscape(meta.feedUrl)}" rel="self" type="application/rss+xml" />
${body}
  </channel>
</rss>
`;
}

export interface JsonFeed {
  version: string;
  title: string;
  description: string;
  home_page_url: string;
  feed_url: string;
  language: string;
  items: { id: string; url: string; title: string; content_text: string; summary: string; date_published: string }[];
}

export function jsonFeed(items: readonly FeedItem[], meta: FeedMeta): JsonFeed {
  return {
    version: 'https://jsonfeed.org/version/1.1',
    title: meta.title,
    description: meta.description,
    home_page_url: `${meta.siteUrl}changes/`,
    feed_url: meta.feedUrl,
    language: 'en-GB',
    items: items.map((i) => ({
      id: i.id,
      url: i.url,
      title: i.title,
      content_text: i.summary,
      summary: i.summary,
      date_published: `${i.date}T12:00:00Z`,
    })),
  };
}
