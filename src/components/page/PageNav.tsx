import { useEffect, useRef, type ReactElement } from 'react';
import { shell } from '../../content/pages';
import { SHOW_GERMAN, scanHref } from '../../data/site';
import type { Lang } from '../../i18n';
import { useSectionTone } from '../../lib/scroll';
import { LangLink } from '../../site/LangLink';
import { extProps, pageHref } from '../../site/links';
import { GRID, MAP } from '../logo-hub/layout';

/** The block logo drawn flat: one square per block. */
function Mark() {
  const cells: ReactElement[] = [];
  MAP.forEach((line, row) => {
    [...line].forEach((ch, col) => {
      if (ch === 'F' || ch === 'T') cells.push(<rect key={`${row}-${col}`} x={col + 0.06} y={row + 0.06} width={0.88} height={0.88} />);
    });
  });
  return (
    <svg className="bp-mark" viewBox={`0 0 ${GRID} ${GRID}`} width="28" height="28" aria-hidden="true" focusable="false" fill="currentColor">
      {cells}
    </svg>
  );
}

const SPRINTS = ['/de-scoping-sprint', '/deal-unblocker', '/crash-test'] as const;

/**
 * Fixed top bar on every page: the logo (home), the scan, the sprints, the guide, the language (if German is shown) and the main button.
 * On a narrow screen: logo, button, menu. The menus are <details>, so they work without scripts.
 * Its colour follows the section under it.
 */
export function PageNav({ lang, page }: { lang: Lang; page: string }) {
  const ref = useRef<HTMLElement>(null);
  useSectionTone(ref);
  const t = shell(lang);
  const scan = scanHref();

  // an open menu closes on Escape, on a click elsewhere and on a chosen link
  useEffect(() => {
    const menus = () => ref.current?.querySelectorAll<HTMLDetailsElement>('details[open]') ?? [];
    const onClick = (e: MouseEvent) => {
      const target = e.target as Element;
      menus().forEach((d) => { if (!d.contains(target) || target.closest('a')) d.open = false; });
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      menus().forEach((d) => {
        d.open = false;
        d.querySelector('summary')?.focus();
      });
    };
    // the keyboard leaving a menu closes it, too (focus that goes nowhere is a click: onClick has it)
    const onFocusOut = (e: FocusEvent) => {
      const next = e.relatedTarget as Node | null;
      if (next) menus().forEach((d) => { if (d.contains(e.target as Node) && !d.contains(next)) d.open = false; });
    };
    const bar = ref.current!;
    bar.addEventListener('focusout', onFocusOut);
    document.addEventListener('click', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      bar.removeEventListener('focusout', onFocusOut);
      document.removeEventListener('click', onClick);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  const current = (p: string) => (p === page ? ('page' as const) : undefined);
  const link = (p: '/shadow-ai' | (typeof SPRINTS)[number]) => (
    <a className="bp-nav-link" href={pageHref(p, lang)} aria-current={current(p)}>{t.names[p]}</a>
  );
  const guide = <a className="bp-nav-link" href={pageHref('/guide', lang)} aria-current={current('/guide')}>{t.guide}</a>;
  const language = SHOW_GERMAN && <LangLink lang={lang} page={page} className="bp-nav-link bp-nav-lang" />;

  return (
    <header className="bp-nav" ref={ref} data-tone="blue">
      <a className="bp-nav-home" href={pageHref('/', lang)} aria-label={t.homeLabel}>
        <Mark />
        <span translate="no">Taarpud</span>
      </a>
      <nav className="bp-nav-wide">
        {link('/shadow-ai')}
        <details className="bp-nav-menu">
          <summary className="bp-nav-link">{t.sprints}</summary>
          <ul>{SPRINTS.map((p) => <li key={p}>{link(p)}</li>)}</ul>
        </details>
        {guide}
        {language}
      </nav>
      <a className="bp-nav-scan" href={scan} {...extProps(scan)}>{t.main}</a>
      <details className="bp-nav-menu bp-nav-small">
        <summary className="bp-nav-link">{t.menu}</summary>
        <ul>
          <li>{link('/shadow-ai')}</li>
          <li>
            <p>{t.sprints}</p>
            <ul>{SPRINTS.map((p) => <li key={p}>{link(p)}</li>)}</ul>
          </li>
          <li>{guide}</li>
          {language && <li>{language}</li>}
        </ul>
      </details>
    </header>
  );
}
