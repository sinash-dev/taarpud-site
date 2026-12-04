/** Short plain-language text for graph data. No JSON import. */

/** "1 duty starts to apply" or "12 duties start to apply" (used for future dates). */
export function dutiesText(count: number): string {
  return count === 1 ? '1 duty starts to apply' : `${count} duties start to apply`;
}
