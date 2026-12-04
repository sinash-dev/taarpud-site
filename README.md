# taarpud-site

Marketing site for Taarpud: React 18, TypeScript and Vite, with a small client-side router (`src/lib/util.ts`) and five routes listed in `src/data/routes.ts`.

## Setup

```sh
npm install
npm run dev      # local dev server
npm run check    # typecheck, unit tests and production build
```

## Deploy

Pushes to `main` run `.github/workflows/deploy.yml`, which builds `dist/` and publishes it to GitHub Pages at `https://sinash-dev.github.io/taarpud-site/`.

## Config

Site settings (brand, contact address, custom domain) live in `src/data/site.ts`. Page titles and descriptions live in `src/data/routes.ts`.
