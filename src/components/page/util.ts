/** Small text helpers for the page template. */
const SENTENCE = /^(.+?[.!?])(?:\s+|$)([\s\S]*)$/;

/** Split text at its first sentence end: ["First sentence.", "The rest."]. A single sentence gives ["It.", ""]. */
export function splitFirstSentence(text: string): [string, string] {
  const m = SENTENCE.exec(text.trim());
  return m ? [m[1], m[2].trim()] : [text.trim(), ''];
}

export const isExternal = (href: string) => /^https?:\/\//.test(href);
export const extProps = (href: string) => (isExternal(href) ? { target: '_blank', rel: 'noopener' } : {});
