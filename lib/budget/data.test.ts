import { describe, expect, it } from "vitest";
import de from "../../messages/de.json";
import en from "../../messages/en.json";
import { COFOG_FUNCTIONS, COUNTRY_SPENDING } from "@/lib/countries/data";
import { getBudgetViews } from "@/lib/data/budget-source";
import { GOV_SPENDING_HISTORY } from "@/lib/history/data";
import { BUDGET_DATASETS } from "./data";

const views = getBudgetViews();

describe.each(views.map((view) => [view.budgetYear, view] as const))(
  "budget dataset %i integrity",
  (_year, view) => {
    it("UG amounts sum to the published total within 0.1%", () => {
      expect(Math.abs(view.totalMio - view.officialTotalMio)).toBeLessThanOrEqual(
        view.officialTotalMio * 0.001,
      );
    });

    it("shares sum to 1", () => {
      const sum = view.categories.reduce((s, c) => s + c.share, 0);
      expect(sum).toBeCloseTo(1, 12);
    });

    it("has 8 colored categories plus exactly one rest bucket", () => {
      const rest = view.categories.filter((c) => c.isRest);
      expect(rest).toHaveLength(1);
      expect(view.categories).toHaveLength(9);
    });

    it("uses unique colors and unique UG codes", () => {
      const colors = view.categories.map((c) => c.color);
      expect(new Set(colors).size).toBe(colors.length);

      const ugs = view.categories.flatMap((c) => c.subItems.map((s) => s.ug));
      expect(new Set(ugs).size).toBe(ugs.length);
    });

    it("is sorted descending by amount with rest last", () => {
      const sorted = [...view.categories];
      expect(sorted[sorted.length - 1].isRest).toBe(true);
      const colored = sorted.slice(0, -1);
      for (let i = 1; i < colored.length; i++) {
        expect(colored[i - 1].amountMio).toBeGreaterThanOrEqual(colored[i].amountMio);
      }
    });

    it("every category has at least one UG with a positive amount", () => {
      for (const category of view.categories) {
        expect(category.subItems.length).toBeGreaterThan(0);
        expect(category.amountMio).toBeGreaterThan(0);
      }
    });
  },
);

describe("cross-year consistency", () => {
  it("covers a contiguous, descending range of years", () => {
    const years = views.map((v) => v.budgetYear);
    for (let i = 1; i < years.length; i++) {
      expect(years[i - 1] - years[i]).toBe(1);
    }
  });

  it("binds every category to the same color in every year", () => {
    const colorById = new Map<string, string>();
    for (const dataset of BUDGET_DATASETS) {
      for (const category of dataset.categories) {
        const known = colorById.get(category.id);
        if (known) {
          expect(category.color, `${dataset.budgetYear}: ${category.id}`).toBe(known);
        } else {
          colorById.set(category.id, category.color);
        }
      }
    }
  });
});

describe("history dataset (Eurostat) integrity", () => {
  it("is a contiguous ascending year series", () => {
    for (let i = 1; i < GOV_SPENDING_HISTORY.length; i++) {
      expect(GOV_SPENDING_HISTORY[i].year - GOV_SPENDING_HISTORY[i - 1].year).toBe(1);
    }
  });

  it("carries plausible quota and spending values", () => {
    for (const point of GOV_SPENDING_HISTORY) {
      expect(point.atPctGdp).toBeGreaterThan(40);
      expect(point.atPctGdp).toBeLessThan(65);
      expect(point.euPctGdp).toBeGreaterThan(40);
      expect(point.euPctGdp).toBeLessThan(60);
      expect(point.atSpendingBn).toBeGreaterThan(90);
      expect(point.atSpendingBn).toBeLessThan(320);
    }
  });
});

describe("country dataset (Eurostat COFOG) integrity", () => {
  it("has unique codes and exactly one aggregate (EU-27)", () => {
    const codes = COUNTRY_SPENDING.map((c) => c.code);
    expect(new Set(codes).size).toBe(codes.length);
    expect(COUNTRY_SPENDING.filter((c) => c.isAggregate)).toHaveLength(1);
    expect(codes).toContain("at");
  });

  it("function shares sum to the published total within Eurostat rounding", () => {
    for (const country of COUNTRY_SPENDING) {
      const sum = COFOG_FUNCTIONS.reduce((s, fn) => s + country.functions[fn], 0);
      // Each of the 10 functions is rounded to 0.1 pp by Eurostat.
      expect(Math.abs(sum - country.totalPctGdp), country.code).toBeLessThanOrEqual(0.6);
    }
  });
});

describe("i18n message parity for data-driven keys", () => {
  const locales = { de, en } as const;

  it.each(Object.keys(locales))("%s has a name and blurb for every category", (locale) => {
    const categories = locales[locale as keyof typeof locales].categories as Record<
      string,
      { name?: string; blurb?: string }
    >;
    for (const dataset of BUDGET_DATASETS) {
      for (const category of dataset.categories) {
        expect(categories[category.id]?.name, `${locale}: categories.${category.id}.name`).toBeTruthy();
        expect(categories[category.id]?.blurb, `${locale}: categories.${category.id}.blurb`).toBeTruthy();
      }
    }
  });

  it.each(Object.keys(locales))("%s has a label for every UG", (locale) => {
    const ugs = locales[locale as keyof typeof locales].ugs as Record<string, string>;
    for (const dataset of BUDGET_DATASETS) {
      for (const category of dataset.categories) {
        for (const subItem of category.subItems) {
          expect(ugs[subItem.ug], `${locale}: ugs.${subItem.ug}`).toBeTruthy();
        }
      }
    }
  });

  it.each(Object.keys(locales))("%s has a name for every country and COFOG function", (locale) => {
    const messages = locales[locale as keyof typeof locales] as unknown as {
      countries: { names: Record<string, string> };
      cofog: Record<string, string>;
      years: { figures: Record<string, string> };
    };
    for (const country of COUNTRY_SPENDING) {
      expect(messages.countries.names[country.code], `${locale}: countries.names.${country.code}`).toBeTruthy();
    }
    for (const fn of COFOG_FUNCTIONS) {
      expect(messages.cofog[fn], `${locale}: cofog.${fn}`).toBeTruthy();
    }
    for (const dataset of BUDGET_DATASETS) {
      expect(
        messages.years.figures[dataset.figuresKind],
        `${locale}: years.figures.${dataset.figuresKind}`,
      ).toBeTruthy();
    }
  });
});
