# AI Risk Explorer

A training website that shows, with working examples, how AI and machine learning systems fail and how ten governance frameworks deal with them.

**Live site:** https://sinash-dev.github.io/ai-risk-observatory/

## What is on the site

- **Home** (`/`): says who the site is for and what to do first (check an AI system in the register), beside "What starts next" (the next dates from the Obligation Graph), then the first three steps, four doors, the map of examples with the full list, and the latest updates.
- **Worked examples** (`/model/:id/`): 25 AI uses, from a naive Bayes spam filter to a back-office browser agent with MCP tools, titled by use ("CV screening") with the model type below it, in four families (classical machine learning, deep learning, generative AI, AI agents). Shown as a 3D map on the home page (labels hide when they would overlap), with a 2D fallback. Each example is a case study: memo, simulation with problems and safeguards, a result line that stays beside the controls, eight harm rows, residual risk, how each framework classifies it (four frameworks first, the rest on request, with Met / Partly met / Not met against the safeguards switched on), real cases, a before-go-live checklist and workshop prompts. Setups can be shared as links (`?p=…&s=…`).
- **Rules & standards** (`/rules/`, `/rules/:fw/`): the ten frameworks by region, an "At a glance" table, a globe and a timeline by year, and a guide per framework (EU AI Act, US laws, NIST AI RMF, ISO/IEC 42001, OWASP, GDPR, China, Korea, Singapore, UK). Each guide answers the same seven questions: does it apply to me, which level am I in, what must I do, by when, who checks and the fines, see it in an example, more detail.
- **Compare frameworks** (`/compare/`, `/compare/:fw/`): gap finder with paired marks for 11 topics, strength grid, scoring rubric, CSV and PNG export.
- **Learn**: learning tracks for seven roles (`/tracks/`), 14 quizzes (`/quiz/`, `/quiz/:id/`) and a printable certificate (`/certificate/`). AI basics (`/basics/`) sits under Examples, the glossary of 57 terms (`/glossary/`) under Rules & standards.
- **Start here** (`/start/`): a five-step path for the person who has just been handed AI compliance, then shorter routes for trainers, product teams and students.
- **Team training and workshop slides** (`/team/`, `/workshop/`): team plans shared by link, personal learning records and a team record; presenter slides for a 60-minute workshop. Quizzes download as SCORM 1.2 packages from `/quiz/`.
- **Sector guides** (`/sectors/`, `/sectors/<id>/`): banking, insurance, HR, health care, public sector and education.
- **Check my AI**: My AI register (`/register/`, kept in the browser's local storage; one Export button for the manager report, and a More menu with Markdown, Word, CSV, print, backup and restore), classify one AI system (`/classify/`) and 21 templates, including framework packs for the EU AI Act, ISO/IEC 42001, NYC Local Law 144 and Korea (`/toolkit/`, files in `public/toolkit/`).
- **Rule changes** (`/changes/`), **Controls crosswalk** (`/crosswalk/`) and the **Case library** (`/cases/`).
- **About** (`/about/`) and **Site news** (`/updates/`, RSS at `/updates.xml`).
- **View through**: a switch in the header that shows the site through one framework. It appears only on the pages it changes: home, examples and framework guides.

Navigation: Start here, Check my AI, Rules & standards, Examples, Learn, For companies. About, Site news, GitHub and the legal lines are in the footer. The 60-second tour starts from the Start page or the footer. The site has a light and a dark theme.

Classical models are trained live in the browser on synthetic data. Generative AI and agent behaviour is scripted. Meridian, its people and the headlines in the simulations are fictional.

## Run locally

```bash
npm install
npm run dev
```

| Command | What it does |
|---|---|
| `npm run check` | Type-check, unit tests (Vitest) and production build with postbuild |
| `npm run e2e` | Playwright smoke and feature tests on mobile and desktop, with axe accessibility checks (run after a build) |
| `npx tsx scripts/check-links.ts` | Checks every external URL in the data (run by hand, not in CI) |
| `node scripts/lighthouse.mjs 4174` | Lighthouse (mobile, median of three runs) for ten pages against a running `vite preview --port 4174`; reports go to `docs/lighthouse/`. Needs `npm i --no-save lighthouse@12.2.1` first |
| `node scripts/audit.mjs 4174` | Checks every route at 375 and 1366 px for console errors, overflow, headings, small targets and broken internal links |

Every push to `main` runs `npm run check` and the Playwright suite, then deploys to GitHub Pages (`.github/workflows/deploy.yml`).

## How it is built

- Vite 5, React 18, TypeScript (strict), framer-motion 11; three.js via @react-three/fiber for the two 3D scenes (lazy-loaded, paused off-screen, 2D fallback for no WebGL, reduced motion, data saver and screens under 640 px).
- Path routing without a router library (`src/lib/util.ts`), base path `/ai-risk-observatory/`. Old `#/` links redirect.
- `scripts/postbuild.ts` writes an `index.html` per route (title, description, canonical, Open Graph, a static first paint and module preloads), `404.html`, `sitemap.xml`, `robots.txt`, `route-manifest.json`, `updates.xml` and Open Graph images (`scripts/og.ts`).
- Pages are code-split; new top-level pages are registered in `src/pages/registry.ts` and listed in `STATIC_PAGES` (`src/data/routes.ts`) and `LIVE_PATHS` (`src/data/nav.ts`).
- Fonts are self-hosted (@fontsource). A cookieless GoatCounter counter records page views; nothing else is sent anywhere.

## Possible paid features (entitlements)

Everything is free. `src/lib/entitlements.ts` lists the features that could become paid later (`FREE_FOR_NOW = true`, so `hasFeature()` always returns true) and where each one sits in the code (`PREMIUM_SLOTS`). `<PremiumSlot>` (`src/components/Premium.tsx`) marks those places and renders its children unchanged. Every file the browser builds is saved through `exportFile()` (`src/lib/exportFile.ts`), so a limit or sign-in prompt would have one place to go. A static site cannot enforce any of this, since all code runs in the visitor's browser; real gating needs an authenticated backend (Phase 4).

## Adding an example

1. Add a `LabDef` (`src/data/types.ts`) in `src/labs/`, including `residual`, at least two `discuss` prompts, a five-item `checklist`, stressor `codes` (OWASP 2026 LLM or ASI codes) where they apply, `unmitigable: true` on problems no safeguard can fix, and incidents with a `url` only when the source has been verified.
2. Add a simulation component (it receives `s`, `m` and `live`) and register it in `src/labs/viz.ts`.
3. Add an entry for it in every file in `src/data/fw/`, and a name in `src/data/shortNames.ts`.
4. Add case metadata (jurisdiction, outcome type) in `src/data/cases.ts`.
5. Run `npm run check` and `npm run e2e`. The integrity tests check that every framework covers every example and that every problem can be handled.

## Adding a framework

Add it to `src/data/frameworks.ts` (or `frameworksMore.ts`), create `src/data/fw/<id>.ts` with an entry per example, add its guide content to `src/data/fwGuide.ts`, its cells to `src/data/compare.ts`, its graph instruments to `FW_INSTRUMENTS` in `src/lib/graphMap.ts` (or, if the Obligation Graph does not cover it yet, add it to `NOT_IN_GRAPH` and its crosswalk cells to `src/data/crosswalkLegacy.ts`), a quiz to `src/data/quizzes.ts`, and a line to `src/data/fwList.ts`.

## Licence

Code: MIT (`LICENSE`). Content: CC BY 4.0 (`CONTENT_LICENSE.md`).

---
Legal summaries are simplified and were last reviewed on 6 November 2026; they are not legal advice. See `docs/IMPLEMENTATION_NOTES.md` for open points that need the owner.
