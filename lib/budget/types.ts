export type CategoryId =
  | "pensionen"
  | "bildung-forschung"
  | "arbeit-soziales"
  | "sicherheit-verteidigung"
  | "familie-jugend"
  | "zinsen"
  | "mobilitaet"
  | "gesundheit"
  | "rest";

/** One Untergliederung (UG) of the federal budget, amount in million EUR. */
export interface BudgetSubItem {
  /** i18n key, e.g. "ug-22" — display names live in messages/{locale}.json */
  ug: string;
  amountMio: number;
}

export interface BudgetCategory {
  id: CategoryId;
  /** Mark fill. One of the 8 validated categorical slots; gray for the "rest" bucket. */
  color: string;
  /** In-segment label ink, chosen by fill luminance. */
  labelInk: "light" | "dark";
  /** The folded tail ("Other"): rendered gray, always sorted last. */
  isRest?: boolean;
  subItems: BudgetSubItem[];
}

export interface BudgetSource {
  publisher: string;
  documentName: string;
  documentUrl: string;
  lawName: string;
  lawUrl: string;
  budgetYear: number;
  /** ISO date the figures were retrieved/verified. */
  retrievedOn: string;
}

/**
 * What kind of figures a year carries: preliminary outturn ("erfolg"),
 * voted estimate ("bva"), or the enacted federal finance act ("bfg").
 * Rendered as a badge next to the year, key: years.figures.{kind}.
 */
export type FiguresKind = "erfolg" | "bva" | "bfg";

export interface BudgetDataset {
  budgetYear: number;
  figuresKind: FiguresKind;
  /** Total Auszahlungen as published (million EUR). */
  officialTotalMio: number;
  categories: BudgetCategory[];
  source: BudgetSource;
}

/** Category with derived absolute total and share of the overall budget. */
export interface CategoryTotals extends BudgetCategory {
  amountMio: number;
  /** Fraction of the total budget, 0..1. Shares of all categories sum to 1. */
  share: number;
}

/** The dataset prepared for rendering: derived totals, shares, display order. */
export interface BudgetView {
  budgetYear: number;
  figuresKind: FiguresKind;
  /** Sum over all UGs (million EUR); differs from officialTotalMio only by source rounding. */
  totalMio: number;
  officialTotalMio: number;
  /** Sorted by size descending, "rest" pinned last. */
  categories: CategoryTotals[];
  source: BudgetSource;
}

/** A category's slice of the user's salary, in EUR. */
export interface CategoryAllocation {
  category: CategoryTotals;
  /** EUR, cent precision. All allocations of a salary sum exactly to the salary. */
  amount: number;
  share: number;
}
