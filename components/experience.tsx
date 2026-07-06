"use client";

import { CategorySections } from "@/components/category-sections";
import { SalaryProvider } from "@/components/salary-context";
import { SalaryInput } from "@/components/salary-input";
import { Summary } from "@/components/summary";
import { Transformation } from "@/components/transformation";
import type { BudgetView } from "@/lib/budget/types";

export function Experience({ view }: { view: BudgetView }) {
  return (
    <SalaryProvider>
      <SalaryInput />
      <Transformation view={view} />
      <CategorySections view={view} />
      <Summary view={view} />
    </SalaryProvider>
  );
}
