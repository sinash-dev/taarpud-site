# Blueprint redesign: spec (source of truth for every agent)

Branch: `feature/blueprint-redesign`. Repo: `C:\Users\sinas\Projects\tarpud-site` (the local folder keeps its old name for now).

## 0. Intent and the one hard rule

We adopt the visual language of the reference site, tubaozkan.com. We **never copy its code, bundle, images, text or badges**. Everything is written from scratch. The elements we adopt:
- a royal-blue-to-black gradient home screen
- isometric **white wireframe blocks** with hairline edges and horizontal "layer" lines on the side faces
- thin leader lines from a dot on a block's top face out to an uppercase label
- Manrope everywhere
- sharp 2px corners
- outlined buttons

The user's standing preferences still apply:
- Every page except the 3D home screen is **pure white**.
- There is no dark theme and no theme toggle.
- Text contrast meets WCAG 2.1 AA everywhere.
- There are no cookies, no third-party requests and no localStorage.
- `three` is lazy-loaded and never enters the initial chunk.
- There is **no 2D version** of the block cluster. The no-WebGL fallback is just the four labels as links.

## 1. Tokens (replace `src/styles/tokens.css`)

```
--blue: #1C39BB;            /* accent, headings, links (9.4:1 on white) */
--blue-hover: #12267F;
--blue-soft: rgba(28, 57, 187,.06);
--hub-top: #1C39BB; --hub-bottom: #000000;   /* home hero gradient: linear-gradient(180deg, top, bottom) */
--bg: #ffffff; --paper: #ffffff; --paper2: #f3f7fb;   /* paper2 = pale blue panels */
--ink: #0a0f1c; --ink2: #1b2333; --muted: #4a5468;
--line: #e3e7ee; --line-strong: #c5ccd8;
--accent: var(--blue); --accent-hover: var(--blue-hover); --focus: var(--blue); --on-accent: #fff;
keep: --rubric #a3301c, --good #17695a, --bad #a63a34, --amber #8a5a00, --amber-fill #d99a2b
--radius-label: 2px; --radius-control: 2px; --radius-panel: 2px;
--stage-void: #ffffff; --stage-grid: rgba(28, 57, 187,.05);
```

Shadows mostly go away. Panels use a 1px `--line-strong` hairline, and the `--elev-*` tokens become `none` or near-none. Keep the remaining spacing, motion and size tokens.

## 2. Type

- **Fonts:**
  - Manrope (`@fontsource-variable/manrope`) for everything.
  - IBM Plex Mono only for code and diff blocks.
  - **Remove Source Serif 4**: its import, the package.json dependency and every `--font-serif` use. `--font-serif` may alias to `--font-sans` while files are migrating, but no serif may render.
- **Display and h1:** Manrope 700, `letter-spacing: -0.04em`, `line-height: 1.08`, colour `--blue` on white pages.
- **h2 and h3:** Manrope 700, -0.03em, colour `--ink`. Section kickers are uppercase, 13px, weight 700, -0.01em, colour `--blue`.
- **Body:** Manrope 400, 17px/1.6, colour `--ink2`. Lead: 20px/1.45, weight 500, colour `--ink`.
- **Buttons:**
  - Primary: solid `--blue` with white text, 2px radius, padding 12px 28px, weight 700, 16px.
  - Secondary: outlined, 1px solid `--blue`, blue text. Hover goes to `--blue-soft`.

## 3. Shell

- **Header** (white pages): white, with a hairline bottom border. The brand mark and "Taarpud" are in `--blue`, weight 800. Nav links are `--ink` weight 600, turning `--blue` on hover. The CTA is the primary button, small size.
- **Header on the home hero:** transparent, overlaid on the gradient. All text and the mark are white, the CTA is an outlined white button (`rgba(255,255,255,.5)` border, `rgba(255,255,255,.14)` fill on hover), and there is no border.
  - Once the user scrolls past the hero, the header turns solid white. Do this with a `data-over-hero` attribute toggled by an IntersectionObserver on `#hub`.
- **Footer:** `--paper2` background, a hairline top border, Manrope text, links in `--blue`.

## 4. Home 3D hub (`#hub`, the first screen of `/`)

### Layout
- **Size:** full viewport (`min-height: 100svh`) with the gradient background.
- **Top-left:** the `<h1>`, 24px/700, `letter-spacing: -0.64px`, `line-height: 1.1`, white. Its second sentence is the same size in `rgba(255,255,255,.62)`.
- **Top-right:** two lines, 24px/700, right-aligned: the first white, the second `rgba(255,255,255,.62)`.
- **Bottom-left:** a status line, 16px/600, white, with a small square white glyph before it.
- **Bottom-right:** an outlined white CTA button.
- **Bottom-centre:** a subtle scroll cue, "Scroll" plus a 1px line, white at 0.62, hidden when reduced motion is on.

### Copy (`src/data/hub.ts`)
- **h1:** "Taarpud is an EU AI Act engineering studio, interested in what you can stop doing." followed by the muted sentence: "Consultants get paid to add AI compliance. We get paid to delete it."
- **Top-right:** "EU AI Act engineering" / "Fixed-price sprints, EU-wide".
- **Status:** `currently: booking founding sprints at ${fmtEur(PRICES.descopeFounding)}`
- **CTA:** the existing `ctaHref()` and "Free scope check".
- **Labels** (title is uppercase; two lines each; href; the cube each anchors to):
  1. DE-SCOPING SPRINT. "Fewer high-risk obligations." / "Five days, fixed price." Links to `#sprint` on the same page. Anchor: the T crossbar's centre cube (top layer).
  2. DEAL UNBLOCKER. "Stuck in a buyer questionnaire?" / "Evidence-backed answers in five days." Links to `/deal-unblocker/`. Anchor: frame cube (row 0, col 10).
  3. CRASH TEST. "Break your AI agent before others do." / "Exploit traces, fixes as diffs." Links to `/crash-test/`. Anchor: frame cube (row 10, col 0).
  4. SHADOW AI. "Find the AI in tools you already license." / "A register-ready file in one week." Links to `/shadow-ai/`. Anchor: frame cube (row 6, col 10), the end of the frame at the open corner.
- **Label typography:** title 16px/700 uppercase, `letter-spacing: -0.64px`, white. Lines 13px/500, line-height 1.35, white at 0.78.
- Every href goes through `url()` from `src/lib/util` so the GitHub Pages base path works.

### The voxel logo (the brand mark rebuilt as blocks)

The brand mark is a square frame with the bottom-right corner cut away, around a solid "T". The grid is 11×11 (row r, col c, row 0 at the back):

```
r\c 0 1 2 3 4 5 6 7 8 9 10
 0  F F F F F F F F F F F
 1  F . . . . . . . . . F
 2  F . . . . . . . . . F
 3  F . . T T T T T . . F
 4  F . . . . T . . . . F
 5  F . . . . T . . . . F
 6  F . . . . T . . . . F
 7  F . . . . T . . . . .
 8  F . . . . . . . . . .
 9  F . . . . . . . . . .
10  F F F F F F F . . . .
```

- **F (frame):** 33 cubes, height 1.
- **T:** 9 cubes, height 2.2, so the T stands up like the mark's solid core.
- **Cubes:** cell 1.0, cube footprint 0.86 (a 0.14 gap). The layout lives in `src/components/logo-hub/layout.ts`, exported as data with unit tests: count 42, the gap cells empty, the 4 anchor cubes present.

### Rendering (raw `three`, lazy)
- **Camera:** orthographic, isometric-ish (yaw 45°, pitch about 35°). Fit the cluster to roughly 46% of the viewport height on desktop and 40% of the width on mobile.
- **Faces:** solid, so hidden edges are occluded.
  - Top faces `#0a2a6e` at 0.9 opacity.
  - Side faces darker: `#0f1f66`, and `#0a1547` for the shaded side.
  - Faces must not glow. They read as glassy navy slabs.
- **Edges:** `EdgesGeometry` → `LineSegments`, white at 0.85.
- **Layer lines:** thin horizontal lines on the two visible side faces, every 0.12 units, white at 0.18. Build them as one merged `LineSegments` per cube type, not per line.
- **Anchor dots:** a small white dot on the top-face centre of each of the 4 anchor cubes.
- **Leader lines and labels:** HTML/SVG overlay, not WebGL text.
  - Each frame, project the 4 anchor points to screen space.
  - Draw a 1px SVG line at white 0.45 from the dot to the label's near edge. Labels sit in fixed screen regions:
    - SPRINT: upper-left.
    - DEAL: upper-right.
    - CRASH: lower-left.
    - SHADOW: right.
  - The line reaches the label horizontally with one elbow.

### What the reference actually does (observed 2026-12-04, at 1280×800)
- **Mostly still.** The cluster doesn't visibly drift or follow the pointer.
- **Two kinds of block:**
  - Anchor blocks are bright white wireframe slabs, and their side faces carry dense horizontal layer lines.
  - Every other block is a ghost: dark navy faces with faint edges (about white 0.2). Some are tall columns sinking into the dark.
- **Label layout:** the leader line runs from the dot to a horizontal hairline under the label block. Left-side labels are right-aligned, and right-side labels are left-aligned.
- **Status ticker:** the bottom-left "currently: …" line cycles through phrases every ~3 s.
- **Clicking a destination:** the whole screen washes to the pale sub-page within ~1 s, a white fade, then the route changes.

### Our logo version
- **Cube brightness:** the 4 anchor cubes are bright, with edges at white 0.95 and layer lines. The other 38 are semi-ghosted, with edges at white 0.45 and no layer lines. That's brighter than the reference's ghosts so the logo shape still reads.
- **Camera corner:** the camera sits beyond the **open corner (row 10, col 10)**, looking back toward (row 0, col 0). The T is then upright, its crossbar at the far side and its stem pointing toward the viewer, and the open corner faces the viewer.
- **Acceptance check:** the orchestrator judges a still frame, and it must read as the Taarpud mark.

### Motion
- **Assemble:** 1100 ms on load. Cubes drop from y+3 with opacity 0→1, staggered by distance from the centre, easing `easeOutCubic`. The T lands last.
- **Idle:** keep it nearly still, like the reference. A barely visible bob of ±0.03 on y over 8 s. No yaw breathing.
- **Pointer parallax** (mouse and pen only): very gentle, up to ±3° yaw and ±1.5° pitch, lerped at 0.06 per frame.
- **Status ticker:**
  - The status line cycles through 4 phrases every 3.2 s with a 250 ms crossfade. The phrases are in `hub.ts`:
    - `currently: booking founding sprints at €3,500`
    - `currently: deleting obligations, not adding them`
    - `currently: turning one high-risk system into six controls`
    - `currently: answering buyer questionnaires in five days`
  - It's static with reduced motion.
  - It's `aria-live="off"`, with the full list available to screen readers once.
- **Leaving the hub:** clicking a sub-page destination fades a white overlay in over the hub across 450 ms, then navigates. It is skipped with reduced motion. `#sprint` just smooth-scrolls.
- **Hover or focus on a label or its cube:**
  - The cube lifts +0.35 and its edge opacity goes to 1.
  - Its leader line goes to white 0.9, and its label text goes to full white.
  - The other cubes dim to 0.55.
  - Raycast on the cube meshes. The cursor is a pointer over anchor cubes.
- **Click** on a cube or its label navigates: SPA navigation for paths, smooth scroll for `#sprint`.
- **Reduced motion:** no assembly, bob, breathing or parallax. The scene renders once and re-renders only on resize and hover.
- **Rendering loop:** pause rendering when the hub is off-screen or the tab is hidden. Cap device pixel ratio at 2.
- **WebGL context loss:** tear down and fall back.

### Loading and fallback
- **On the server (SSR):** render the hub with the 4 labels as a plain `<nav aria-label="Services">` list of real `<a>` links, laid out as a 2×2 grid in the centre. This doubles as the no-WebGL fallback.
- **After hydration:** on requestIdleCallback (with a setTimeout fallback), if WebGL exists, `import('./logo-hub/engine')`.
  - When it's ready, set `data-renderer="webgl"` on the hub. CSS then takes the links out of the 2×2 grid and positions them absolutely.
  - **Never reparent or duplicate the React-owned `<a>` nodes.** They stay where React rendered them, and the engine writes CSS transforms and the SVG line endpoints through refs each frame. There is no React state in the render loop.
- **Clicking a cube** calls `.click()` on its link, so there is exactly one navigation path.
- The canvas is `aria-hidden`.
- The labels stay real links, keyboard-focusable in order 1–4. A visible white focus ring sits on the gradient.
- `vendor-3d` stays a lazy chunk. The `Engine` type import is type-only.

### Mobile (< 720px)
- The cluster sits on top at about 40% of the height.
- The labels become a 2×2 grid below it with no leader lines. Their cubes still highlight on tap via focus.
- The h1 and top-right copy stack, and the status line hides.

## 5. Below the hub (rest of `/`)
- Keep every existing section, its content and its ids: problem, example, process, deliverables, pricing, FAQ, contact.
- The first section after the hub gets `id="sprint"`. It carries the old hero's offer, lead and proof list, but its heading is an h2.
- The page has exactly one h1, the hub's.
- Restyle everything to sections 1–3. The existing `ScopeCompressionStage` (46→6) stays.
  - It moves onto a white panel with a hairline border.
  - Its WebGL nodes and links are recoloured to the blue wireframe language: edges `--blue`; pruned nodes `--line-strong`; retained controls solid `--blue`. Remove any glow.
  - Its SVG fallback is recoloured to match.

## 6. Sub-pages and figures
- `/deal-unblocker/`, `/crash-test/`, `/shadow-ai/` and `/legal/` are white pages.
- The h1 is `--blue`. Panels are hairline with 2px radius. Kickers are uppercase blue.
- Figures (ReadinessMatrix, ExploitReplay, ShadowRadar) become white panels with hairline borders and 2px radius. Their accents keep the semantic colours (red/amber/green), with `--blue` as the neutral accent.
- Code diffs use IBM Plex Mono on `--paper2`.

## 7. Quality gates
- Phase 1 gates on `npm run check` plus the orchestrator's screenshots. Playwright becomes a gate from the end of Phase 2, after 2C updates the tests.
- Viewports to verify: 1440×900, 1280×720 (short: the labels and the top text blocks must not collide) and 390×844.
- `npm run check` passes: typecheck, unit tests (including the contrast test, updated to the new tokens) and the build.
- `npx playwright test` passes: axe finds no serious or critical issues on any route at desktop or mobile, there are no console errors and no horizontal scroll, and the existing interaction tests still pass, updated where the DOM legitimately changed.
- The initial JS stays at about 60 KB gzip or less, excluding `vendor-3d`.
- The fonts no longer include serif files.
- Agents never commit and never push. The orchestrator commits.

## 8. File ownership (avoid collisions)

| Phase | Agent | Owns |
|---|---|---|
| 1A | shell | `src/styles/*`, `src/styles.css`, `src/main.tsx`, `package.json`/lock (font deps only), `Header.tsx`, `Footer.tsx`, `BrandMark.tsx`, `src/lib/__tests__/*contrast*`, `scripts/og.ts` (font and colour only) |
| 1B | hub | `src/components/LogoHub.tsx`, `src/components/logo-hub/**`, `src/data/hub.ts`, the hero part of `src/pages/Home.tsx`, `src/pages/home.css` (hub rules only), `vite.config.ts` only if the chunking needs it |
| 2A | subpages | `SprintLayout.tsx`, `sprint.css`, `src/components/figures/**`, `DealUnblocker`/`CrashTest`/`ShadowAI` pages, `src/data/{dealUnblocker,crashTest,shadowAi,sprintTypes}.ts` (wording kept) |
| 2B | home body | the rest of `Home.tsx`/`home.css`, `ScopeCompressionStage.tsx`, `scope-stage/**`, `scope-stage.css`, `Legal.tsx`, `legal.css`, `NotFound.tsx` |
| 2C | tests (runs **after** 2A and 2B, not in parallel) | `e2e/**`, `playwright.config.ts` |

Hand-off notes:
- 1B converts the old hero section in place into `<section id="sprint">`: h1 becomes h2, keeping its lead, CTA and proof list. It then adds the hub above it, so `/` is never broken after Phase 1. 2B restyles it later.
- 1A: on `/`, the header renders `data-over-hero="true"` on the server too, so the prerendered page shows no white flash. The IntersectionObserver only takes over after hydration.
- 1A: serif removal touches **two** packages. `@fontsource-variable/source-serif-4` is a dependency, and `@fontsource/source-serif-4` is a devDependency that `scripts/og.ts` reads font files from. Switch og.ts to Manrope (`@fontsource/manrope` is already a devDependency) and remove both serif packages.

While parallel agents are running, use only `npm run typecheck` and `npx vitest run`. Don't run `npm run build`, because they share `dist`. Fix only errors in your own files, and report anything outside them.
