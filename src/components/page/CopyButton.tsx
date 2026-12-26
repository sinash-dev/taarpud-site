/** Copies a text that is meant to be repeated or pasted. Without the clipboard the text stays on screen to be marked. */
import { useEffect, useRef, useState } from 'react';
import { UI } from '../../content/ui';
import type { Lang } from '../../i18n';

export function CopyButton({ lang, text, className = 'copy-btn' }: { lang: Lang; text: string; className?: string }) {
  const ui = UI[lang];
  const [copied, setCopied] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      return;
    }
    setCopied(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 1800);
  };
  return (
    <>
      <button type="button" className={className} onClick={copy}>{copied ? ui.copied : ui.copy}</button>
      <span className="sr-only" role="status">{copied ? ui.copied : ''}</span>
    </>
  );
}
