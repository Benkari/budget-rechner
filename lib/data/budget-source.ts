import { BUDGET_2026 } from "@/lib/budget/data";
import type { BudgetView } from "@/lib/budget/types";
import { computeBudgetView } from "@/lib/calculations";

/**
 * Data access layer for the budget dataset.
 *
 * The dataset is versioned in the repo (lib/budget/data.ts) and validated +
 * derived here at build time — the budget changes once a year, so nothing is
 * fetched client-side. If the figures ever move to a remote source (e.g. the
 * data.gv.at open-data CSVs), this function is the single seam to swap: keep
 * returning a BudgetView and nothing else in the app changes.
 */
export function getBudgetView(): BudgetView {
  return budgetView;
}

const budgetView: BudgetView = computeBudgetView(BUDGET_2026);
