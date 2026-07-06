import type {
  BudgetCategory,
  BudgetDataset,
  BudgetView,
  CategoryAllocation,
  CategoryTotals,
} from "@/lib/budget/types";

export class InvalidSalaryError extends RangeError {
  constructor(value: number) {
    super(`Salary must be a finite, non-negative number, got: ${value}`);
    this.name = "InvalidSalaryError";
  }
}

const MAX_SALARY = 1_000_000_000;

export function assertValidSalary(salary: number): void {
  if (typeof salary !== "number" || !Number.isFinite(salary) || salary < 0 || salary > MAX_SALARY) {
    throw new InvalidSalaryError(salary);
  }
}

export function assertValidShare(share: number): void {
  if (typeof share !== "number" || !Number.isFinite(share) || share < 0 || share > 1) {
    throw new RangeError(`Share must be a fraction between 0 and 1, got: ${share}`);
  }
}

/** Round to cent precision without floating-point drift (e.g. 0.1 + 0.2). */
export function roundToCents(amount: number): number {
  return Math.round(amount * 100) / 100;
}

/**
 * The salary slice for one category: salary × share, rounded to cents.
 * For a full breakdown use mapBudgetToSalary, which guarantees the
 * rounded parts sum exactly to the salary.
 */
export function calculateCategoryAmount(salary: number, categoryShare: number): number {
  assertValidSalary(salary);
  assertValidShare(categoryShare);
  return roundToCents(salary * categoryShare);
}

/**
 * Distribute the salary across all categories using their budget shares.
 * Rounding uses the largest-remainder method in integer cents, so the
 * allocations always sum exactly to the (cent-rounded) salary.
 */
export function mapBudgetToSalary(
  salary: number,
  categories: CategoryTotals[],
): CategoryAllocation[] {
  assertValidSalary(salary);
  if (categories.length === 0) return [];

  const totalCents = Math.round(salary * 100);
  const raw = categories.map((c) => c.share * totalCents);
  const cents = raw.map((v) => Math.floor(v));
  let remainder = totalCents - cents.reduce((sum, v) => sum + v, 0);

  const byFraction = raw
    .map((v, index) => ({ index, fraction: v - Math.floor(v) }))
    .sort((a, b) => b.fraction - a.fraction || a.index - b.index);

  for (let i = 0; remainder > 0; i = (i + 1) % byFraction.length, remainder--) {
    cents[byFraction[i].index] += 1;
  }

  return categories.map((category, i) => ({
    category,
    amount: cents[i] / 100,
    share: category.share,
  }));
}

/**
 * Derive totals, shares and display order from the raw dataset.
 * Throws if the UG sum drifts more than 0.1% from the published total,
 * so a broken data update fails the build instead of rendering nonsense.
 */
export function computeBudgetView(dataset: BudgetDataset): BudgetView {
  const withTotals = dataset.categories.map((category) => ({
    ...category,
    amountMio: sumSubItems(category),
  }));
  const totalMio = withTotals.reduce((sum, c) => sum + c.amountMio, 0);

  const drift = Math.abs(totalMio - dataset.officialTotalMio) / dataset.officialTotalMio;
  if (drift > 0.001) {
    throw new Error(
      `Budget data inconsistent: UG sum ${totalMio} Mio deviates ${(drift * 100).toFixed(2)}% from official total ${dataset.officialTotalMio} Mio`,
    );
  }

  const categories: CategoryTotals[] = withTotals
    .map((c) => ({ ...c, share: c.amountMio / totalMio }))
    .sort((a, b) => {
      if (a.isRest !== b.isRest) return a.isRest ? 1 : -1;
      return b.amountMio - a.amountMio;
    });

  return {
    budgetYear: dataset.budgetYear,
    figuresKind: dataset.figuresKind,
    totalMio,
    officialTotalMio: dataset.officialTotalMio,
    categories,
    source: dataset.source,
  };
}

function sumSubItems(category: BudgetCategory): number {
  return category.subItems.reduce((sum, item) => sum + item.amountMio, 0);
}

/** How many times the annual budget exceeds the given annual salary. */
export function budgetToSalaryFactor(annualSalary: number, budgetTotalMio: number): number {
  assertValidSalary(annualSalary);
  if (annualSalary === 0) {
    throw new InvalidSalaryError(annualSalary);
  }
  return (budgetTotalMio * 1_000_000) / annualSalary;
}

export function roundToSignificant(value: number, digits: number): number {
  if (value === 0) return 0;
  const magnitude = Math.ceil(Math.log10(Math.abs(value)));
  const exponent = digits - magnitude;
  const rounded = Math.round(Number(`${value}e${exponent}`));
  return Number(`${rounded}e${-exponent}`);
}

const LOCALE_TAGS: Record<string, string> = {
  de: "de-AT",
  en: "en-IE",
};

export function formatCurrency(
  amount: number,
  locale: string,
  options?: { maximumFractionDigits?: number },
): string {
  const maximumFractionDigits = options?.maximumFractionDigits ?? 2;
  return new Intl.NumberFormat(LOCALE_TAGS[locale] ?? locale, {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: Math.min(2, maximumFractionDigits),
    maximumFractionDigits,
  }).format(amount);
}

/** "125.852 Mio." → formatted billions value like "125,9" (unit label comes from i18n). */
export function formatBillionsValue(amountMio: number, locale: string): string {
  return new Intl.NumberFormat(LOCALE_TAGS[locale] ?? locale, {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  }).format(amountMio / 1000);
}

export function formatShare(share: number, locale: string, fractionDigits = 1): string {
  return new Intl.NumberFormat(LOCALE_TAGS[locale] ?? locale, {
    style: "percent",
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(share);
}

/** "3595771" → "3,6 Millionen" / "3.6 million" for use inside sentences. */
export function formatLongCompact(value: number, locale: string): string {
  return new Intl.NumberFormat(LOCALE_TAGS[locale] ?? locale, {
    notation: "compact",
    compactDisplay: "long",
    maximumSignificantDigits: 2,
  }).format(value);
}

export const AUSTRIAN_SALARIES_PER_YEAR = 14;

export function monthlyToYearly(monthly: number): number {
  assertValidSalary(monthly);
  return roundToCents(monthly * AUSTRIAN_SALARIES_PER_YEAR);
}

export function yearlyToMonthly(yearly: number): number {
  assertValidSalary(yearly);
  return roundToCents(yearly / AUSTRIAN_SALARIES_PER_YEAR);
}
