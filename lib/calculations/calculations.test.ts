import { describe, expect, it } from "vitest";
import type { CategoryTotals } from "@/lib/budget/types";
import {
  AUSTRIAN_SALARIES_PER_YEAR,
  budgetToSalaryFactor,
  calculateCategoryAmount,
  computeBudgetView,
  formatBillionsValue,
  formatCurrency,
  InvalidSalaryError,
  mapBudgetToSalary,
  monthlyToYearly,
  roundToCents,
  roundToSignificant,
  yearlyToMonthly,
} from "./index";

function fakeCategory(id: string, share: number): CategoryTotals {
  return {
    id: id as CategoryTotals["id"],
    color: "#000000",
    labelInk: "light",
    subItems: [],
    amountMio: share * 100_000,
    share,
  };
}

describe("calculateCategoryAmount", () => {
  it("applies the share and rounds to cents", () => {
    expect(calculateCategoryAmount(2500, 0.272)).toBe(680);
    expect(calculateCategoryAmount(3333.33, 0.1)).toBe(333.33);
    expect(calculateCategoryAmount(0.01, 0.5)).toBe(0.01);
  });

  it("returns 0 for a zero salary or zero share", () => {
    expect(calculateCategoryAmount(0, 0.3)).toBe(0);
    expect(calculateCategoryAmount(2500, 0)).toBe(0);
  });

  it("rejects negative, NaN and infinite salaries", () => {
    expect(() => calculateCategoryAmount(-1, 0.5)).toThrow(InvalidSalaryError);
    expect(() => calculateCategoryAmount(Number.NaN, 0.5)).toThrow(InvalidSalaryError);
    expect(() => calculateCategoryAmount(Number.POSITIVE_INFINITY, 0.5)).toThrow(
      InvalidSalaryError,
    );
  });

  it("rejects shares outside 0..1", () => {
    expect(() => calculateCategoryAmount(2500, -0.1)).toThrow(RangeError);
    expect(() => calculateCategoryAmount(2500, 1.1)).toThrow(RangeError);
    expect(() => calculateCategoryAmount(2500, Number.NaN)).toThrow(RangeError);
  });
});

describe("mapBudgetToSalary", () => {
  const categories = [
    fakeCategory("a", 0.5),
    fakeCategory("b", 0.3),
    fakeCategory("c", 0.2),
  ];

  it("allocations sum exactly to the salary", () => {
    for (const salary of [2500, 2500.37, 1, 0.01, 123456.78, 999.99]) {
      const allocations = mapBudgetToSalary(salary, categories);
      const sum = allocations.reduce((acc, a) => acc + Math.round(a.amount * 100), 0);
      expect(sum).toBe(Math.round(salary * 100));
    }
  });

  it("each allocation is within one cent of the exact proportional value", () => {
    const salary = 2777.77;
    for (const allocation of mapBudgetToSalary(salary, categories)) {
      expect(Math.abs(allocation.amount - salary * allocation.share)).toBeLessThanOrEqual(0.01);
    }
  });

  it("distributes remainder cents to the largest fractional parts", () => {
    const thirds = [
      fakeCategory("a", 1 / 3),
      fakeCategory("b", 1 / 3),
      fakeCategory("c", 1 / 3),
    ];
    const amounts = mapBudgetToSalary(1, thirds).map((a) => a.amount);
    expect(amounts.reduce((s, v) => s + v, 0)).toBeCloseTo(1, 10);
    expect(Math.max(...amounts)).toBe(0.34);
    expect(Math.min(...amounts)).toBe(0.33);
  });

  it("returns zero amounts for a zero salary", () => {
    for (const allocation of mapBudgetToSalary(0, categories)) {
      expect(allocation.amount).toBe(0);
    }
  });

  it("preserves category order and attaches the category", () => {
    const allocations = mapBudgetToSalary(1000, categories);
    expect(allocations.map((a) => a.category.id)).toEqual(["a", "b", "c"]);
  });

  it("handles an empty category list", () => {
    expect(mapBudgetToSalary(1000, [])).toEqual([]);
  });

  it("rejects invalid salaries", () => {
    expect(() => mapBudgetToSalary(-5, categories)).toThrow(InvalidSalaryError);
    expect(() => mapBudgetToSalary(Number.NaN, categories)).toThrow(InvalidSalaryError);
  });
});

describe("computeBudgetView", () => {
  const dataset = {
    budgetYear: 2026,
    figuresKind: "bfg" as const,
    officialTotalMio: 1000,
    source: {
      publisher: "",
      documentName: "",
      documentUrl: "",
      lawName: "",
      lawUrl: "",
      budgetYear: 2026,
      retrievedOn: "2026-01-01",
    },
    categories: [
      {
        id: "gesundheit" as const,
        color: "#eb6834",
        labelInk: "light" as const,
        subItems: [{ ug: "ug-24", amountMio: 100 }],
      },
      {
        id: "rest" as const,
        color: "#a8a69f",
        labelInk: "dark" as const,
        isRest: true,
        subItems: [{ ug: "ug-44", amountMio: 400 }],
      },
      {
        id: "pensionen" as const,
        color: "#2a78d6",
        labelInk: "light" as const,
        subItems: [
          { ug: "ug-22", amountMio: 300 },
          { ug: "ug-23", amountMio: 200 },
        ],
      },
    ],
  };

  it("derives totals and shares that sum to 1", () => {
    const view = computeBudgetView(dataset);
    expect(view.totalMio).toBe(1000);
    const shareSum = view.categories.reduce((s, c) => s + c.share, 0);
    expect(shareSum).toBeCloseTo(1, 12);
  });

  it("sorts by size descending with the rest bucket pinned last", () => {
    const view = computeBudgetView(dataset);
    expect(view.categories.map((c) => c.id)).toEqual(["pensionen", "gesundheit", "rest"]);
  });

  it("throws when the UG sum drifts from the official total", () => {
    expect(() =>
      computeBudgetView({ ...dataset, officialTotalMio: 1100 }),
    ).toThrow(/inconsistent/);
  });
});

describe("budgetToSalaryFactor", () => {
  it("computes how many salaries fit into the budget", () => {
    expect(budgetToSalaryFactor(35_000, 125_852)).toBeCloseTo(3_595_771.4, 0);
  });

  it("rejects a zero or invalid salary", () => {
    expect(() => budgetToSalaryFactor(0, 125_852)).toThrow(InvalidSalaryError);
    expect(() => budgetToSalaryFactor(-1, 125_852)).toThrow(InvalidSalaryError);
  });
});

describe("rounding helpers", () => {
  it("roundToCents avoids floating point drift", () => {
    expect(roundToCents(0.1 + 0.2)).toBe(0.3);
    expect(roundToCents(1234.5678)).toBe(1234.57);
  });

  it("roundToSignificant keeps the requested precision", () => {
    expect(roundToSignificant(3_595_771, 2)).toBe(3_600_000);
    expect(roundToSignificant(0.02749, 2)).toBeCloseTo(0.027, 10);
    expect(roundToSignificant(0, 2)).toBe(0);
  });
});

describe("formatCurrency", () => {
  it("formats German amounts with EUR", () => {
    const formatted = formatCurrency(2500.5, "de");
    expect(formatted).toContain("2.500,50");
    expect(formatted).toContain("€");
  });

  it("formats English amounts with EUR", () => {
    const formatted = formatCurrency(2500.5, "en");
    expect(formatted).toContain("2,500.50");
    expect(formatted).toContain("€");
  });

  it("supports whole-euro display", () => {
    expect(formatCurrency(680.4, "de", { maximumFractionDigits: 0 })).toContain("680");
    expect(formatCurrency(680.4, "de", { maximumFractionDigits: 0 })).not.toContain(",");
  });
});

describe("formatBillionsValue", () => {
  it("converts millions to a one-decimal billions figure", () => {
    expect(formatBillionsValue(125_852, "de")).toBe("125,9");
    expect(formatBillionsValue(125_852, "en")).toBe("125.9");
  });
});

describe("salary period conversion", () => {
  it("uses 14 Austrian salary payments per year", () => {
    expect(AUSTRIAN_SALARIES_PER_YEAR).toBe(14);
    expect(monthlyToYearly(2500)).toBe(35_000);
    expect(yearlyToMonthly(35_000)).toBe(2500);
  });

  it("round-trips with cent rounding", () => {
    expect(yearlyToMonthly(monthlyToYearly(2345.67))).toBeCloseTo(2345.67, 1);
  });

  it("rejects invalid input", () => {
    expect(() => monthlyToYearly(-1)).toThrow(InvalidSalaryError);
    expect(() => yearlyToMonthly(Number.NaN)).toThrow(InvalidSalaryError);
  });
});
