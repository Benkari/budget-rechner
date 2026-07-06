import { BUDGET_DATASETS } from "@/lib/budget/data";
import type { BudgetView } from "@/lib/budget/types";
import { computeBudgetView } from "@/lib/calculations";

/**
 * Data access layer for the budget datasets.
 *
 * The datasets are versioned in the repo (lib/budget/data.ts) and validated +
 * derived here at build time — the budget changes once a year, so nothing is
 * fetched client-side. If the figures ever move to a remote source (e.g. the
 * data.gv.at open-data CSVs), these functions are the single seam to swap:
 * keep returning BudgetViews and nothing else in the app changes.
 */
const budgetViews: readonly BudgetView[] = BUDGET_DATASETS.map(computeBudgetView);

/** The current budget (newest year) — what the calculator uses. */
export function getBudgetView(): BudgetView {
  return budgetViews[0];
}

/** All published years, newest first. */
export function getBudgetViews(): readonly BudgetView[] {
  return budgetViews;
}

export function getBudgetYears(): number[] {
  return budgetViews.map((view) => view.budgetYear);
}

export function getBudgetViewForYear(year: number): BudgetView {
  const view = budgetViews.find((v) => v.budgetYear === year);
  if (!view) {
    throw new Error(`No budget dataset for year ${year}`);
  }
  return view;
}
