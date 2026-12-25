# taarpud-site

Marketing site for Taarpud: React 18, TypeScript and Vite, with a small client-side router (`src/lib/util.ts`). The routes are listed in `src/data/routes.ts`, German under `/de/` is hidden (`SHOW_GERMAN` in `src/data/site.ts`; `npm run e2e:de` tests it). Page texts are the approved copy files in `src/content/copy/{en,de}/` (byte-equal, hashes in `copy.sha256`; change them only with docs/copy in the workbench); `src/content/pages.ts` reads them. The scan buttons open the scan published with the site under `<base>scan/` (the built files in `public/scan/`; a CI build without them fails). `VITE_SCAN_URL` at build time points them elsewhere (a CI build refuses a local address). Other code is in `src/content/`, the design tokens in `src/styles/tokens.css` (a byte-equal copy of the shared file).

## Setup

```sh
npm install
npm run dev      # local dev server
npm run check    # typecheck, unit tests and production build
```

## Local preview with the local scan

```sh
npm run preview:local    # builds, then serves http://localhost:4173/taarpud-site/  (Ctrl+C stops it)
```

In Windows PowerShell, if it answers that running scripts is disabled, type `npm.cmd run preview:local` instead.

The scan buttons of this build point at the scan app on `http://localhost:5180/`. **This build is never published**: the deploy builds its own, and a CI build refuses a local address. Run `npm run build` again before you use `dist/` for anything else.

## Deploy

Pushes to `main` run `.github/workflows/deploy.yml`, which builds `dist/` and publishes it to GitHub Pages at `https://sinash-dev.github.io/taarpud-site/`.

## Config

Site settings (brand, contact address, custom domain) live in `src/data/site.ts`. Page titles and descriptions come from the copy files.
