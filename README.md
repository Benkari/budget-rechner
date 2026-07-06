# Wenn Österreichs Budget dein Gehalt wäre

An interactive, Apple-style scrollytelling web app that reframes Austria's
federal budget as the user's own salary: you enter what you earn, and the app
splits that amount using **exactly the same proportions** as the enacted
federal budget 2026 (BFG 2026) — €X of "your salary" to pensions, €Y to
education, and so on.

**This is a purely illustrative comparison of proportions.** It does not model
taxation or where an individual's taxes actually go, and the UI says so
prominently (concept section, summary card, footer).

## Tech stack

- [Next.js 16](https://nextjs.org) (App Router, Turbopack, SSG for both locales)
- React 19 + TypeScript
- Tailwind CSS 4 + [shadcn/ui](https://ui.shadcn.com) (Base UI primitives)
- [framer-motion](https://motion.dev) for scroll-scrubbed and in-view animations
- [next-intl](https://next-intl.dev) — German default (`/`), English at `/en`
- Vitest for unit tests

## Getting started

```bash
npm install
npm run dev        # development
npm test           # unit tests (calculations + dataset integrity)
npm run lint       # eslint
npm run build      # production build (prerenders /de + /en)
npm start          # serve the production build
```

Set `NEXT_PUBLIC_SITE_URL` (see `.env.example`) for correct canonical URLs,
OpenGraph URLs, sitemap and robots in production.

## Architecture

Calculation logic is pure, tested, and fully decoupled from the UI — components
only render precomputed values.

```
lib/
  budget/
    types.ts        # domain types (dataset, categories, allocations)
    data.ts         # BFG 2026 dataset: 32 Untergliederungen grouped into 9 categories
    data.test.ts    # integrity tests: sums match the official total, i18n parity, …
  calculations/
    index.ts        # pure functions: mapBudgetToSalary (largest-remainder rounding),
                    # calculateCategoryAmount, formatCurrency, computeBudgetView, …
    calculations.test.ts
  data/
    budget-source.ts  # data-access seam: returns the derived BudgetView.
                      # Swap this to fetch remote/open data without touching the UI.
components/         # UI; interactive parts are client components fed by lib/ values
messages/de.json    # all copy (German, default locale)
messages/en.json    # all copy (English)
i18n/, proxy.ts     # next-intl routing (as-needed prefix: / = de, /en = en)
```

Key invariants (enforced by tests):

- The salary breakdown always sums **exactly** to the entered salary
  (largest-remainder allocation in integer cents).
- Category totals must sum to the published budget total within 0.1%, or the
  build fails.
- Every category id and every UG code must have a name in both message files.

## Data source

Expenditures (Auszahlungen) by Untergliederung for the **Bundesfinanzgesetz
2026** (double budget 2025/2026, total €125.852bn), taken from Tabelle 11 of
the Parliamentary Budget Office's analysis:

- Budgetdienst: [Budgetanalyse 2025 und 2026](https://www.parlament.gv.at/fachinfos/budgetdienst/Budgetanalyse-2025-und-2026)
- Law: [BFG 2026 (68 d.B., XXVIII. GP)](https://www.parlament.gv.at/gegenstand/XXVIII/I/68)
- BMF: [Budget 2025/2026](https://www.bmf.gv.at/themen/budget/budget-2025-2026.html)

The dataset is versioned in `lib/budget/data.ts` and validated at build time —
the budget changes once a year, so nothing is fetched client-side and the
salary input never leaves the browser.

### Updating the data (yearly)

1. Get the new "Auszahlungen nach Untergliederungen" table (Budgetdienst
   analysis or BMF "Budget im Überblick").
2. Update the `amountMio` values, `budgetYear`, `officialTotalMio` and `source`
   in `lib/budget/data.ts`. UGs may be regrouped, but keep **8 colored
   categories + 1 "rest" bucket** — the palette is validated for exactly that.
3. `npm test` — the integrity tests catch sum drift and missing translations.
4. Update the year in the copy (`messages/*.json`) where it appears.

## Design system notes

Category colors are a colorblind-validated 8-slot categorical palette (worst
adjacent-pair CVD ΔE 24.2); the "everything else" bucket is deliberately gray.
Colors are bound to categories, never to rank. Part-to-whole is shown as a
stacked proportion bar (2px surface gaps, 4px rounded ends) with an
emphasis-highlight variant per scrolly section; a full table view carries every
value, so tooltips and direct labels never gate information. Animations respect
`prefers-reduced-motion` (the pinned scroll scene swaps to a static layout).
