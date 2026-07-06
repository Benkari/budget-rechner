import { describe, expect, it } from "vitest";
import de from "../../messages/de.json";
import en from "../../messages/en.json";
import { getBudgetView } from "@/lib/data/budget-source";
import { BUDGET_2026 } from "./data";

const view = getBudgetView();

describe("BFG 2026 dataset integrity", () => {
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
});

describe("i18n message parity for data-driven keys", () => {
  const locales = { de, en } as const;

  it.each(Object.keys(locales))("%s has a name and blurb for every category", (locale) => {
    const categories = locales[locale as keyof typeof locales].categories as Record<
      string,
      { name?: string; blurb?: string }
    >;
    for (const category of BUDGET_2026.categories) {
      expect(categories[category.id]?.name, `${locale}: categories.${category.id}.name`).toBeTruthy();
      expect(categories[category.id]?.blurb, `${locale}: categories.${category.id}.blurb`).toBeTruthy();
    }
  });

  it.each(Object.keys(locales))("%s has a label for every UG", (locale) => {
    const ugs = locales[locale as keyof typeof locales].ugs as Record<string, string>;
    for (const category of BUDGET_2026.categories) {
      for (const subItem of category.subItems) {
        expect(ugs[subItem.ug], `${locale}: ugs.${subItem.ug}`).toBeTruthy();
      }
    }
  });
});
