/**
 * The pinned story: the settled states of one picture, driven by the visitor's scroll. The texts are a normal page
 * (with a still picture each); where motion and WebGL are available one pinned canvas takes the pictures' place
 * (html.js-live). The home page and the sprint pages use it with their own picture, texts, labels and boxes.
 * This file must never import 'three' statically.
 */
import { useEffect, useRef, type ReactNode } from 'react';
import type { Lang } from '../../i18n';
import { REDUCED_MOTION } from '../../lib/util';
import { arrange, spread } from './labels';
import { Blocks } from './Picture';
import {
  type Block, type Box, type Frame, type Transform, FRAME_DEG, assemble, bounds, clamp01, fitAt, mix, progressFromScroll, topOf,
} from './scene';
import type { PageScene } from './types';
import { type Loop, canRender, runStage } from './useStage';
import './scene.css';

const NARROW = '(max-width: 899px)';
/** a scene is pinned only on a screen tall enough to hold a whole text */
const TOO_SHORT = '(max-height: 599px)';
/**
 * Decided once per load and again only for a new width: a phone's toolbar that folds away changes the height alone, and
 * the layout must not switch under the reader for it.
 */
let decided: { width: number; short: boolean } | undefined;
function tooShort(): boolean {
  if (decided?.width !== window.innerWidth) decided = { width: window.innerWidth, short: window.matchMedia(TOO_SHORT).matches };
  return decided.short;
}
const ASSEMBLE_MS = 1400;

/** One label of a settled state. The picture says which block carries it (marks), the page says what it reads. */
export interface Label {
  text: ReactNode;
  /**
   * a fixed place with a leader line (top left, top right, low left), a place above or below all the blocks with a leader
   * line, a count beside a row, or a free chip beside its block
   */
  place?: 'left' | 'right' | 'low' | 'above' | 'below' | 'row' | 'chip';
  tone?: string;
  /** chip: the side and height it would like, from the top of its block */
  dx?: -1 | 1;
  dy?: number;
  /** when it shows; by default while its state is (nearly) settled */
  on?(progress: number): boolean;
}

export interface StoryLayout {
  /** where the blocks may stand in the canvas, per state; the rest of it belongs to the labels */
  wide(state: number, w: number, h: number): Box;
  /** `foot` is the height of the lines under the picture */
  narrow(state: number, w: number, h: number, foot: number): Box;
  lead?(state: number): number;
  maxScale?(w: number, h: number): number;
  /** the legal lines show from this progress on */
  legalFrom: number;
  /** the picture opens by building itself and floating (the logo of the home page) */
  logo?: boolean;
}

const KEY_VIEW = { yaw: 24 * FRAME_DEG, pitch: 30 * FRAME_DEG };
/** one block in the form of a state: legends and lists show the forms themselves */
export function Key({ look }: { look: Partial<Block> & Pick<Block, 'h' | 'color' | 'fill' | 'edge'> }) {
  const block: Block = { split: 0, shadow: 0, ...look, x: 0, y: 0, z: 0, w: 0.86, h: Math.max(0.16, Math.min(look.h, 2.3)) };
  return <span className="story-key" aria-hidden="true"><Blocks frame={{ view: KEY_VIEW, blocks: [block] }} /></span>;
}

export interface Chapter {
  content: ReactNode;
  id?: string;
  /** across the foot of the chapter, under text and picture */
  foot?: ReactNode;
}

export function Story({ lang, id, name, scene, layout, labels, chapters, strip, under, span }: {
  lang: Lang;
  id: string;
  /** a class of the page's own styles: story-home, story-sprint */
  name: string;
  scene: PageScene;
  layout: StoryLayout;
  labels(state: number, key: string): Label | undefined;
  /** one text for each state */
  chapters: Chapter[];
  /** the lines under the pinned picture */
  strip: ReactNode;
  /** what stands under the still picture of a state */
  under?(state: number): ReactNode;
  span?: number;
}) {
  const last = scene.states - 1;
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const tagRefs = useRef(new Map<string, HTMLElement>());
  const pathRefs = useRef(new Map<string, SVGPathElement>());

  /** the labels of each state: one per key, with every block that carries it */
  const tags = Array.from({ length: scene.states }, (_, state) => {
    const keys = new Map<string, number[]>();
    for (const m of scene.marks(state)) keys.set(m.key, [...(keys.get(m.key) ?? []), m.block]);
    return [...keys].flatMap(([key, blocks]) => {
      const label = labels(state, key);
      return label ? [{ id: `${state}:${key}`, key, state, blocks, label }] : [];
    });
  }).flat();
  // the effect reads the labels of the latest render without starting over
  const live = useRef({ tags, layout });
  live.current = { tags, layout };

  useEffect(() => {
    const root = document.documentElement;
    const section = sectionRef.current!;
    const stage = stageRef.current!;
    const holder = canvasRef.current!;
    // index.html takes the live layout back after 8 seconds unless a story has said it is here
    root.dataset.story = 'on';
    const narrow = window.matchMedia(NARROW);
    const reduce = window.matchMedia(REDUCED_MOTION);
    const fine = window.matchMedia('(pointer: fine)').matches;
    const texts = Array.from(section.querySelectorAll<HTMLElement>('.chapter'));
    const lines = section.querySelector<HTMLElement>('.story-strip')!;
    const links = Array.from(section.querySelectorAll<HTMLAnchorElement>('.chapter a'));
    let stop = () => {};

    const still = (page = true) => {
      if (page) root.classList.remove('js-live');
      delete section.dataset.renderer;
      delete section.dataset.state;
      delete section.dataset.legal;
      links.forEach((a) => a.removeAttribute('tabindex'));
      texts.forEach((c) => delete c.dataset.shown);
    };

    const run = () => {
      root.classList.add('js-live');
      const { logo } = live.current.layout;
      let started = 0;
      let frames = 0;
      let p = 0;
      let px = 0, py = 0, cx = 0, cy = 0;
      let loop: Loop | null = null;

      /** where state i is settled */
      const anchors = () => {
        const top = section.getBoundingClientRect().top + window.scrollY;
        if (!narrow.matches) {
          const step = (section.offsetHeight - stage.offsetHeight) / last;
          return texts.map((_, i) => top + i * step);
        }
        const pinned = stage.offsetHeight + (parseFloat(getComputedStyle(stage).top) || 0);
        return texts.map((c, i) => (live.current.layout.logo && i === 0 ? 0 : c.getBoundingClientRect().top + window.scrollY - pinned));
      };
      /** a link to a step (/#how): its text is pinned, so the browser's own jump cannot find the place */
      const land = () => {
        const i = texts.findIndex((c) => c.id && `#${c.id}` === window.location.hash);
        if (i >= 0) window.scrollTo({ top: anchors()[i], behavior: 'instant' as ScrollBehavior });
      };
      let landing = 0;
      // after the browser's and the router's own jump
      const onHash = () => { window.clearTimeout(landing); landing = window.setTimeout(land, 50); };
      let alive = true;

      /** what the scroll position alone decides: it does not wait for the engine */
      const sync = () => {
        // wide: the picture and the texts stay put, the section's height is the way, one equal step per state.
        // narrow: a state is settled when its text has reached the pinned picture.
        p = progressFromScroll(window.scrollY, anchors());
        const state = Math.round(p);
        section.dataset.state = String(state);
        section.dataset.progress = p.toFixed(2);
        section.dataset.legal = String(p > live.current.layout.legalFrom);
        stage.style.setProperty('--dark', (p / last).toFixed(3));
        texts.forEach((c, i) => { c.dataset.shown = String(i === state); });
        // a link nobody can see must not take the focus
        links.forEach((a) => {
          if (narrow.matches || a.closest('.chapter') === texts[state]) a.removeAttribute('tabindex');
          else a.setAttribute('tabindex', '-1');
        });
        loop?.wake();
      };

      const f = (n: number) => n.toFixed(1);

      const place = (frame: Frame, tr: Transform, width: number, height: number) => {
        const free: { el: HTMLElement; path: SVGPathElement | undefined; to: { x: number; y: number }; label: Label }[] = [];
        const outer: { above: typeof free; below: typeof free } = { above: [], below: [] };
        const around = bounds(frame);
        const field = { top: around.top * tr.scale + tr.oy, bottom: around.bottom * tr.scale + tr.oy };
        for (const tag of live.current.tags) {
          const el = tagRefs.current.get(tag.id);
          if (!el) continue;
          const path = pathRefs.current.get(tag.id);
          // a label is readable or absent, never a faint ghost
          const on = tag.label.on?.(p) ?? Math.abs(p - tag.state) < 0.2;
          el.dataset.on = String(on);
          if (path) path.dataset.on = String(on);
          if (!on) continue;
          if (tag.label.place === 'row') {
            // beside where the row ends up, so that a count never rides on a moving block
            const rest = scene.frame(tag.state);
            const at = tag.blocks.map((i) => topOf(rest.blocks[i], rest.view, tr));
            const x = Math.min(...at.map((a) => a.x)) - tr.scale * (narrow.matches ? 0.65 : 0.75);
            const y = (Math.min(...at.map((a) => a.y)) + Math.max(...at.map((a) => a.y))) / 2;
            el.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px) translate(-100%, -50%)`;
            continue;
          }
          const to = topOf(frame.blocks[tag.blocks[0]], frame.view, tr);
          if (tag.label.place === 'above' || tag.label.place === 'below') {
            outer[tag.label.place].push({ el, path, to, label: tag.label });
            continue;
          }
          if (tag.label.place === 'left' || tag.label.place === 'right' || tag.label.place === 'low') {
            // a hairline along the label (under it, over the low one), and from it one 45 degree run to the block
            const left = tag.label.place !== 'right';
            const y = tag.label.place === 'low' ? el.offsetTop - 4 : el.offsetTop + el.offsetHeight + 4;
            const edge = left ? el.offsetLeft : el.offsetLeft + el.offsetWidth;
            const inner = left ? el.offsetLeft + el.offsetWidth : el.offsetLeft;
            const dir = left ? 1 : -1;
            const elbow = to.x - dir * Math.abs(to.y - y);
            const beyond = dir > 0 ? to.x > inner : to.x < inner;
            const x = beyond ? (dir > 0 ? Math.max(elbow, inner) : Math.min(elbow, inner)) : to.x;
            path?.setAttribute('d', `M${f(edge)} ${f(y)}L${f(inner)} ${f(y)}M${f(x)} ${f(y)}L${f(to.x)} ${f(to.y)}`);
            continue;
          }
          free.push({ el, path, to, label: tag.label });
        }
        // above and below the blocks: one row each, side by side, each with a straight line to its block
        for (const [side, row] of Object.entries(outer)) {
          if (!row.length || narrow.matches) continue;
          const tall = Math.max(...row.map(({ el }) => el.offsetHeight));
          const y = side === 'above' ? Math.max(8, field.top - tall - 16) : field.bottom + 16;
          const xs = spread(row.map(({ el, to }) => ({ x: to.x - el.offsetWidth / 2, w: el.offsetWidth })), 4, width - 8);
          row.forEach(({ el, path, to }, i) => {
            el.style.transform = `translate(${Math.round(xs[i])}px, ${Math.round(y)}px)`;
            path?.setAttribute('d', `M${f(xs[i] + el.offsetWidth / 2)} ${f(side === 'above' ? y + el.offsetHeight : y)}L${f(to.x)} ${f(to.y)}`);
          });
        }
        if (!free.length || narrow.matches) return;
        const spots = arrange(
          free.map(({ el, to, label }) => {
            const dx = label.dx ?? (to.x < width / 2 ? -1 : 1);
            const w = el.offsetWidth, h = el.offsetHeight;
            return { x: dx < 0 ? to.x - 36 - w : to.x + 36, y: to.y + (label.dy ?? -56) - h / 2, w, h };
          }),
          { left: 4, top: 8, right: width - 40, bottom: height - lines.offsetHeight - 32 },
        );
        free.forEach(({ el, path, to }, i) => {
          const at = spots[i];
          if (!at) {
            el.dataset.on = 'false';
            if (path) path.dataset.on = 'false';
            return;
          }
          el.style.transform = `translate(${Math.round(at.x)}px, ${Math.round(at.y)}px)`;
          const near = Math.max(at.x, Math.min(to.x, at.x + el.offsetWidth));
          path?.setAttribute('d', `M${f(near)} ${f(at.y + el.offsetHeight / 2)}L${f(to.x)} ${f(to.y)}`);
        });
      };

      const scenery = runStage(holder, (engine, now, width, height) => {
        started ||= now;
        const l = live.current.layout;
        // scrolled away from the logo already: nothing to assemble
        const a = !logo || p > 0.3 ? 1 : clamp01((now - started) / ASSEMBLE_MS);
        let frame = scene.frame(p);
        const floating = logo ? clamp01(1 - p * 2) : 0;
        cx = mix(cx, px, 0.06);
        cy = mix(cy, py, 0.06);
        if (floating > 0) {
          const bob = 0.07 * Math.sin((now - started) / 1300) * floating;
          frame = {
            view: { yaw: frame.view.yaw + cx * 4 * FRAME_DEG * floating, pitch: frame.view.pitch + cy * 2.5 * FRAME_DEG * floating },
            blocks: frame.blocks.map((b) => ({ ...b, y: b.y + bob })),
          };
        }
        const foot = lines.offsetHeight;
        const tr = fitAt(p, width, height, narrow.matches ? (s, w, h) => l.narrow(s, w, h, foot) : l.wide, {
          frame: scene.frame, states: scene.states, lead: l.lead, max: l.maxScale?.(width, height),
        });
        engine.draw(a < 1 ? assemble(frame, a) : frame, tr, width, height);
        // for the browser test: the blocks end above the legal lines
        const around = bounds(frame);
        section.dataset.lowest = String(Math.round(around.bottom * tr.scale + tr.oy));
        // and where the blocks stand, in the canvas: labels are placed and tested against it
        section.dataset.field = [around.left * tr.scale + tr.ox, around.top * tr.scale + tr.oy, around.right * tr.scale + tr.ox, around.bottom * tr.scale + tr.oy].map(Math.round).join();
        place(frame, tr, width, height);
        section.dataset.renderer = 'webgl';
        section.dataset.frames = String(++frames);
        // only the logo moves by itself
        return floating > 0 || a < 1;
      }, () => {
        // this scene alone: the other one keeps its pinned layout
        stop();
        stop = () => {};
        still(false);
        section.dataset.lost = '';
      });
      loop = scenery;

      const onPointer = (e: PointerEvent) => {
        if (!fine || !logo) return;
        px = (e.clientX / window.innerWidth) * 2 - 1;
        py = (e.clientY / window.innerHeight) * 2 - 1;
      };
      window.addEventListener('pointermove', onPointer, { passive: true });
      window.addEventListener('scroll', sync, { passive: true });
      window.addEventListener('resize', sync);
      window.addEventListener('hashchange', onHash);
      window.addEventListener('routechange', onHash);
      window.addEventListener('load', onHash);
      sync();
      onHash();
      // fonts that arrive after the scene has stopped must not take links out of the tab order again
      void document.fonts.ready.then(() => { if (alive) { sync(); onHash(); } });

      return () => {
        alive = false;
        window.clearTimeout(landing);
        window.removeEventListener('hashchange', onHash);
        window.removeEventListener('routechange', onHash);
        window.removeEventListener('load', onHash);
        window.removeEventListener('pointermove', onPointer);
        window.removeEventListener('scroll', sync);
        window.removeEventListener('resize', sync);
        scenery.stop();
        loop = null;
      };
    };

    let moving = false;
    const start = () => {
      stop();
      stop = () => {};
      moving = !tooShort() && canRender() && !('lost' in section.dataset);
      if (moving) stop = run();
      else still();
    };

    // where the reader is: the step being read, or how far past the story
    let place: { step: number } | { past: number } | null = null;
    /** where a change of layout has put the reader: until they move from there, their place is the one they had */
    let put: number | null = null;
    const remember = () => {
      if (put !== null && Math.abs(window.scrollY - put) < 2) return;
      put = null;
      const r = section.getBoundingClientRect();
      if (r.bottom < window.innerHeight / 2) place = { past: r.bottom };
      else if (r.top >= 0) place = null;
      else if (moving) place = { step: Number(section.dataset.state ?? 0) };
      else place = { step: texts.reduce((at, c, i) => (c.getBoundingClientRect().top <= window.innerHeight / 2 ? i : at), 0) };
    };
    /** the same place in the other layout */
    const restore = (was: typeof place) => {
      if (!was) return;
      if ('past' in was) { window.scrollBy({ top: section.getBoundingClientRect().bottom - was.past, behavior: 'instant' as ScrollBehavior }); return; }
      const stageHeight = stage.offsetHeight;
      const top = section.getBoundingClientRect().top + window.scrollY;
      const text = texts[was.step].getBoundingClientRect().top + window.scrollY;
      const header = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-h')) || 0;
      const y = !moving ? text - header
        : narrow.matches ? text - stageHeight - header
        : top + (was.step * (section.offsetHeight - stageHeight)) / last;
      window.scrollTo({ top: y, behavior: 'instant' as ScrollBehavior });
    };
    const change = () => {
      const was = place;
      start();
      restore(was);
      place = was;
      put = window.scrollY;
    };
    const onResize = () => {
      // the same question as at load; only a new width can answer it differently
      if ((!tooShort() && canRender()) !== moving) change();
    };
    window.addEventListener('resize', onResize);
    start();
    window.addEventListener('scroll', remember, { passive: true });
    reduce.addEventListener('change', change);

    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('scroll', remember);
      reduce.removeEventListener('change', change);
      stop();
      still();
      delete root.dataset.story;
    };
  }, [lang, scene]);

  return (
    <section className={`story ${name}`} id={id} ref={sectionRef} data-tone="blue" style={{ ['--states' as string]: scene.states }}>
      <div className="story-stage" ref={stageRef}>
        <div className="story-canvas" ref={canvasRef}>
          <div className="story-tags" aria-hidden="true">
            <svg className="story-leaders" focusable="false">
              {tags.filter((t) => t.label.place !== 'row').map((t) => (
                <path key={t.id} data-tone={t.label.tone} ref={(el) => { if (el) pathRefs.current.set(t.id, el); }} />
              ))}
            </svg>
            {tags.map((t) => {
              const set = (el: HTMLDivElement | null) => { if (el) tagRefs.current.set(t.id, el); };
              const place = t.label.place ?? 'chip';
              const tone = t.label.tone ? ` story-tag-${t.label.tone}` : '';
              return place === 'row'
                ? <div key={t.id} className="story-group" data-group={t.label.tone} ref={set}>{t.label.text}</div>
                : <div key={t.id} className={`story-tag${tone}`} data-slot={place} data-key={t.key} ref={set}>{t.label.text}</div>;
            })}
          </div>
        </div>
      </div>

      <div className="story-chapters">
        {chapters.map((c, state) => (
          <div className="chapter" data-ch={state} id={c.id} key={state}>
            <div className="chapter-text">{c.content}</div>
            <div className="chapter-still">
              <Blocks frame={scene.frame(state)} span={span} />
              {under?.(state)}
            </div>
            {c.foot && <div className="chapter-foot">{c.foot}</div>}
          </div>
        ))}
      </div>
      {/* after the texts, so that it is read after the section's heading; laid over the foot of the picture */}
      <div className="story-foot"><div className="story-strip">{strip}</div></div>
    </section>
  );
}
