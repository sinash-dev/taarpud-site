# For companies figures

Eight hand-built figures and the demo data behind them. Class prefix `fcv-`, one stylesheet (`viz.css`, imported by `index.ts`).

## Imports

```ts
import { JourneyDiagram, ApplicabilityGrid, /* ... */ } from '../components/companies/viz';
import { useDemo, getDemo } from '../components/companies/viz/useDemo';
```

- `viz/index.ts` holds the components only. It never imports the graph, so the hub can use `JourneyDiagram` and `DataModelDiagram` without loading the data.
- `viz/useDemo.ts` imports the graph adapter. Use it on pages that show graph content, and load such pages lazily. `useDemo(today?)` is a hook, `getDemo(today?)` a plain function (cached by day). A missing, empty or broken bundle gives the placeholder demo.
- `lib/companiesDemo.ts` is pure: `buildDemo(bundle | null, today)`. Pass a fixed `today` in tests.

## Common rules

Each figure is a `<figure>` with a `<figcaption>` and a text alternative: a `View as a table` details (scrolls inside a labelled, focusable region) or real text. Colour is never the only signal (pattern, icon and word). Below a container width (640 to 900px, depending on the figure) the SVG layouts give way to a vertical HTML layout, so text never shrinks under 12px. Titles inside figures are paragraphs, not headings, so they never break your heading order. Every `caption` prop replaces the default caption.

Pass `reviewStatus={demo.reviewStatus}` to show one "Draft – not yet reviewed" badge for the figure. With `isPlaceholder` the figure shows the note "Live data appears once the Obligation Graph snapshot is synced" and no badge.

Pages still need their own "Not legal advice" note and an "Illustrative example – fictional company" badge around the figures.

## Figures

| Component | Props | Data |
|---|---|---|
| `JourneyDiagram` | `hrefs?: Partial<Record<'learn'\|'assess'\|'prove'\|'stay', string>>`, `current?`, `caption?` | none (pure) |
| `ApplicabilityGrid` | `rows` (`demo.grid`), `markets` (`demo.markets`), `marketNames?` (use `MARKET_LABELS` from `companiesDemo`), `isPlaceholder?`, `reviewStatus?`, `caption?` | `demo.grid` |
| `DeadlineTimeline` | `deadlines` (`demo.deadlines`), `today` (`demo.today`), `max?` (4, never more), `isPlaceholder?`, `reviewStatus?` (ignored: each date carries its own label), `caption?` | `demo.deadlines` |
| `ComplyOnceFlow` | `complyOnce`, `obligations` (`demo.obligations`), `maxControls?` (8), `isPlaceholder?`, `reviewStatus?`, `caption?` | `demo.complyOnce` |
| `BeforeAfterBars` | `rows?` (`BeforeAfterRow[]`, default `ILLUSTRATIVE_ROWS`), `unit?`, `beforeLabel?`, `afterLabel?`, `company?`, `caption?` | made-up example numbers, labelled "Illustrative" |
| `ReadinessGauge` | `readiness` (`demo.readiness`), `listMax?` (6), `isPlaceholder?`, `reviewStatus?`, `caption?` | `demo.readiness` (illustrative) |
| `DataModelDiagram` | `caption?` | none (pure) |
| `VersionTimeline` | `versions`, `events` (`demo.changes`), `movedDate` (`demo.movedDate`), `max?` (6), `isPlaceholder?`, `caption?` | `demo.versions`, `demo.changes` |

Typical use:

```tsx
const demo = useDemo();
<ApplicabilityGrid rows={demo.grid} markets={demo.markets} marketNames={MARKET_LABELS} isPlaceholder={demo.isPlaceholder} reviewStatus={demo.reviewStatus} />
```

`ComplyOnceFlow` draws the top controls (curved lines to one box per law; line thickness is the number of duties) and names the rest ("and n more controls") in its table. Controls can be focused with the keyboard to highlight their lines.

## The Demo object

`Demo` fields (all typed in `lib/companiesDemo.ts`):

- `isPlaceholder`, `placeholderNote`: placeholder demos have fictional labels, no dates and no law names; `apiExamples` is `null`.
- `graphVersion`, `asOf`, `today`, `reviewStatus`: provenance. Show them as "Graph version X, as of D".
- `company`, `systems`, `markets`, `profile`: Brightpath Talent AI and its three fictional systems (`DEMO_SYSTEMS`); `profile` is Brightpath Screen's.
- `obligations`, `groups`, `inEffectCount`, `upcomingCount`: the provider's duties from the engine. Each `DemoObligation` has `title`, plain `summary`, `roles`, `market`, `status`, `effectiveFrom`, `effectiveUntil?`, `provisionRefs`, `sourceUrl`, `reviewStatus`. Colorado's old law carries `effectiveUntil`: show "until <date>".
- `customerObligations`, `customerGroups`: the same engine run with the deployer role ("the employer who uses the product"). New York City duties are here, not in `obligations`, because all four are deployer-only. Keep the two lists clearly apart.
- `grid`: rows of cells `now | upcoming | check | none`. "check" is derived: no duty on the row's role, but a customer duty exists in that market. One extra row shows the customer (`role: 'deployer'`).
- `complyOnce`: `controls`, `links`, counts and two sentences, `headline` ("N controls cover M obligations across K instruments") and `honesty` ("x fully covered, y partly covered, z with no mapped control").
- `deadlines`: starts and ends (`kind`), in date order, with `daysAway`.
- `changes`: change events that touch the profile, newest first; `movesDate` is true for delayed or amended events with an effective date. `movedDate`: the newest such event, with its own title, dates and summary. The snapshot holds one graph version, so no earlier value is invented.
- `tableRows`: 10 to 15 obligations spread over the laws, for the sample obligations table.
- `gaps`: five sample gaps (control, `why`, `evidence` types, `coversCount`, `priority` from the earliest date).
- `roadmap`: buckets `now`, `next` (within 92 days), `before` (later), each with `count`, up to four `items` and `moreCount`.
- `readiness`: covered, partial and missing counts, always flagged `illustrative`. `score` is covered of total controls (covered = approved evidence; partial counts as nothing).
- `apiExamples`: `listObligations`, `applicability`, `change`, `changeFeed`; each has `method`, `path`, optional `body`, a JSON-ready `response` (no undefined or null) and `notes`. Mark them "Example – early-access API; final endpoints confirmed during onboarding".
- `coverage`: one row per instrument (jurisdiction, bindingness, `obligationCount`, `reviewSplit`).
- `versions`: graph versions in the snapshot.

Date text: use `fmtDate` from `data/site` on any ISO date. Never type a rule date into copy.
