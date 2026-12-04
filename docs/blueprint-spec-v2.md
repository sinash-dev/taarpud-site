# Blueprint v2: the whole site in the reference flow

This extends `docs/blueprint-spec.md`. The tokens, type, hard rules and quality gates there still apply. Where the two conflict, this file wins.

## What the reference does (observed 2026-12-04, 1280×800)

1. **Hub → page transition:** clicking a block flies the camera **into that block**.
   - The cluster zooms until the block's top face fills the screen.
   - The page lands on a full-screen royal-blue opening, so you appear to enter the block.
   - The whole thing takes about 0.8–1.0 s.
2. **Every sub-page** has the same skeleton:
   - **Top bar:** "Home" on the left, a mini block-logo in the centre with the current block highlighted, and "Next section →" on the right. There's no other nav.
     - The bar is transparent, with its text colour following the background: white on blue or black, blue on white.
   - **Opening:** full-screen royal blue, with a large centred **two-tone headline** (one line white at 0.6, one line full white).
     - The page's interactive demo peeks in from the bottom edge.
     - On scroll the headline fades and lifts, and the demo rises.
   - **Accordion cards** on blue: hairline-bordered rows (title plus small meta, with a chevron). One is open by default and shows bullets plus a visual.
   - **Sticky steps:** the left column has numbered steps ("1/5 Title", a short line, then a paragraph). The active step is full white and the next ones are dimmed, advancing with scroll. The right column holds the demo, pinned. Behind it, the background fades from blue to black.
   - **White sections:** a hairline table (Role | Topic | Event | Year style), and a centred statement section.
   - **Contact footer:** full-screen and centred, with a large statement ending in "Let's chat.", a solid primary button plus an outlined secondary, and a bottom strip with the "currently: …" ticker on the left and © on the right. Its background matches where the page ended (black or white).
3. **Smooth scrolling** (inertial, the Lenis style) with scroll-scrubbed motion. **Pages chain** through "Next →".

## Our structure

| Path | Page | Opening headline (muted line / white line) |
|---|---|---|
| `/` | **Hub only** (3D logo, no long scroll) | h1 white "Consultants get paid to add AI compliance." / muted "We get paid to delete it." (the key pitch, verbatim) |
| `/de-scoping-sprint/` (**new**; all the former homepage sales content moves here) | De-Scoping Sprint | muted "1-Week High-Risk De-Scoping Sprint" / white "Consultants get paid to add AI compliance. We get paid to delete it." |
| `/deal-unblocker/` | Deal Unblocker | muted "5-Day Enterprise AI Deal Unblocker" / white "Stalled in procurement review? Five days to a questionnaire answered with evidence." |
| `/crash-test/` | Crash Test | muted "1-Week AI Agent & GenAI Crash-Test" / white "We attack your staging agent the way a real adversary would." |
| `/shadow-ai/` | Shadow AI | muted "1-Week Shadow AI & LeanIX Register Discovery" / white "Your AI register lists what you built. The AI you bought is missing." |
| `/legal/`, 404 | simple white page with the same top bar and footer | — |

- **Hub top-right:** "EU AI Act engineering @ Taarpud" / muted "Fixed-price sprints, EU-wide".
- **Hub label 1:** links to `/de-scoping-sprint/`, no longer to `#sprint`.
- **"Next →" chain:** Sprint → Deal Unblocker → Crash Test → Shadow AI → Sprint. Legal's Next goes to the Sprint.
- **Pitches are fixed:** every existing pitch line (hook, page titles, leads, offers, prices) is kept **verbatim**. Agents may shorten section headings to fit the template, but never rewrite a pitch.
- **Search titles:** `/` gets the title "Taarpud — EU AI Act engineering sprints" and a short description. `/de-scoping-sprint/` takes the old home title and description and gets its own OG card (`og: 'de-scoping-sprint'`).

## The sub-page template (`src/components/page/**`)

All four sales pages render through one data-driven `<SalesPage data={…} figure={<Figure/>} />` built from these parts:

1. **`PageNav`:** fixed, 64px, transparent, three columns.
   - **Left:** "← Home".
   - **Centre:** the mini mark, an inline SVG of the 11×11 voxel map from `logo-hub/layout.ts`, drawn flat at 28px. It shows the frame and T cells as tiny squares, with the current page's anchor cell filled solid. Clicking it goes home.
   - **Right:** "Next title →".
   - **Colour:** follows the section under it. Sections declare `data-tone="blue|black|white"`, and an IntersectionObserver or scroll check sets the nav to white or blue text. Text links are 16px/700.
2. **`Opening`:** 100svh, `#0040a1` background.
   - The two-tone h1 is centred, 56–72px/700, -0.04em, line-height 1.05, max-width 22ch. Its two lines are spans.
   - Under it: the lead (18px, white at 0.78, max 56ch, centred) and two buttons. The solid white button with blue text is the free offer; the outlined white one is "See pricing ↓".
   - The page figure sits in a white panel peeking about 120px from the bottom edge.
   - **On load:** the h1 and lead fade up (16px, 600 ms).
   - **On scroll** (progress 0→1 over the first 100vh): the h1 and lead fade to 0 and lift 40px, while the figure panel rises to vertical centre and scales from 0.92 to 1.
3. **`Cards`:** the problem points as accordion rows on blue.
   - The section header is a centred two-tone statement: `problem.heading` as the white part, with the first sentence of `problem.body` as the muted part.
   - Each row: a 1px `rgba(255,255,255,.35)` hairline box with 2px radius, the title at 20px/700 and a chevron. Open rows show the body.
   - The first row is open. Use native `<details>`/`<summary>` for accessibility.
4. **`Steps`:** `process.steps` (normalised to the 5 days).
   - **Desktop:** sticky two columns. Left: steps marked "1/5"…"5/5", with the marker as a small label, the title at 32px/700 and the body. Right: the pinned figure (the same component instance as the opening, moved by layout, not cloned). If moving it is awkward, the opening shows a static poster version and the live figure lives here.
   - **Active step:** set by scroll position. It's full white and the others are white at 0.35.
   - **Background:** the section fades from `#0040a1` to `#000` across its height.
   - **Mobile:** stacked steps, then the figure, with no pinning.
5. **`Table`:** deliverables as a hairline table on white, with columns "Deliverable | What it is". Headings are blue. Rows reveal with a 12px fade-up as they enter.
6. **`Pricing`:** white. A centred two-tone statement (`pricing.heading`).
   - Then the price row: the big price in Manrope 800 at 96px, -0.04em, ink; the was-price struck through; extras; terms.
   - Then the included and excluded hairline tables, followed by the free-offer CTA.
7. **`Faq`:** white, using the same accordion rows as Cards but with ink-on-white hairlines.
8. **`ContactFooter`:** 100svh, black background.
   - A centred statement: `contact.heading` + " Let's talk." at 36px/700, white.
   - The body below it at white 0.7.
   - Buttons: a primary solid white "Book a free …" (`ctaHref()`) and an outlined white "Copy email". Copy-email uses the clipboard and briefly shows "Copied".
   - The bottom strip has the hub's ticker component (shared) on the left and "© 2026 Taarpud · Legal" on the right.
   - It replaces the global `Footer`. The global `Header` is retired: the hub has its own corners, and pages use PageNav.
9. **Page-specific extras** go between Steps and Table:
   - the Sprint's worked cases (the before/after toggle panel)
   - an example note or lab link where the data has one

## Motion system
- **Smooth scroll:** add the `lenis` dependency (MIT). Initialise it once in `App` for sub-pages only. Disable it under reduced motion, and on touch devices let native scrolling apply.
- **Scroll progress:** a `useScrollProgress(ref)` hook, a single rAF loop that writes CSS variables (`--p`) on elements. No React state per frame. Animations are CSS driven by `--p`.
- **No GSAP.**
- **Reduced motion:** no scrubbing, everything static and visible, and the Steps section shows every step at full opacity.

## Transitions
- **Hub → page:**
  - On choosing a destination, the engine animates the camera over 750 ms (easeInOutCubic) to a top-down close-up of that anchor cube.
  - The cube's top face fills the viewport while the other cubes and labels fade out.
  - The last 150 ms cross-fades to a solid `#0040a1` overlay, then navigation happens.
  - The new page's Opening is the same blue, so the cut is invisible.
  - Under reduced motion, or with no WebGL, use a 200 ms blue overlay fade.
  - **Back from a page to the hub:** with the View Transitions API where supported, a quick fade; the hub then re-assembles as it does on load.
- **Page → page** (Next / Home links):
  - Use `document.startViewTransition` when available: the old page fades out while the new Opening fades in over 350 ms.
  - Otherwise switch instantly and scroll to the top.
  - Navigation always lands at the top of the new page.

## Quality gates (unchanged, plus)
- One h1 per page: the Opening h1, or the hub's on `/`.
- Every page passes axe at desktop and mobile, with no horizontal scroll and no console errors.
- Initial JS stays at or under about 60 KB gzip, excluding lazy chunks (Lenis may add about 4 KB).
- Prerendered HTML contains each page's h1 and its content, so it works with no JS: the Openings and sections render statically, and scroll effects enhance them.

## File ownership

| Phase | Agent | Owns |
|---|---|---|
| A1 | hub/transition/routing | `LogoHub.tsx`, `logo-hub/**`, `src/data/hub.ts`, `src/pages/Home.tsx` (becomes hub-only), new `src/pages/DeScopingSprint.tsx` (temporary: the old Home sections moved as-is), `home.css`, `src/data/routes.ts`, `src/pages/registry.ts`, `scripts/og.ts` (new card), `src/lib/util.ts` (navigation hook for transitions only) |
| A2 | template + pilot | `src/components/page/**`, `src/lib/scroll.ts`, `App.tsx` (Layout: retire Header/Footer, lenis), `Header.tsx`/`Footer.tsx` (delete when unused), `src/styles/shell.css`, `package.json` (lenis), `src/data/sprintTypes.ts` (add `opening: {muted, white}`), `src/data/crashTest.ts` (add opening only), `src/pages/CrashTest.tsx` (pilot) |
| B1 | port | `DealUnblocker.tsx`, `ShadowAI.tsx`, their data (add opening only), their figures' CSS if needed in the white panel |
| B2 | port | `DeScopingSprint.tsx` → template (convert `src/data/home.ts` into a `SprintPage` plus cases, keeping the wording), `ScopeCompressionStage` sizing in its panel, `Legal.tsx`/`NotFound.tsx` on the simple variant, `legal.css` |
| C | tests | `e2e/**` |
