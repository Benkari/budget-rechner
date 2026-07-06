"use client";

import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import type { BudgetView, CategoryAllocation } from "@/lib/budget/types";
import {
  AUSTRIAN_SALARIES_PER_YEAR,
  mapBudgetToSalary,
  roundToCents,
} from "@/lib/calculations";

export type SalaryPeriod = "monthly" | "yearly";

export const DEFAULT_MONTHLY_SALARY = 2500;
const MAX_INPUT = 10_000_000;

interface SalaryState {
  salary: number;
  period: SalaryPeriod;
  setSalary: (value: number) => void;
  switchPeriod: (period: SalaryPeriod) => void;
}

const SalaryContext = createContext<SalaryState | null>(null);

function clampSalary(value: number): number {
  if (!Number.isFinite(value) || value < 0) return 0;
  return Math.min(roundToCents(value), MAX_INPUT);
}

export function SalaryProvider({ children }: { children: ReactNode }) {
  const [salary, setSalaryRaw] = useState(DEFAULT_MONTHLY_SALARY);
  const [period, setPeriod] = useState<SalaryPeriod>("monthly");

  const value = useMemo<SalaryState>(
    () => ({
      salary,
      period,
      setSalary: (next) => setSalaryRaw(clampSalary(next)),
      switchPeriod: (next) => {
        if (next === period) return;
        setPeriod(next);
        setSalaryRaw((prev) =>
          clampSalary(
            next === "yearly"
              ? prev * AUSTRIAN_SALARIES_PER_YEAR
              : prev / AUSTRIAN_SALARIES_PER_YEAR,
          ),
        );
      },
    }),
    [salary, period],
  );

  return <SalaryContext.Provider value={value}>{children}</SalaryContext.Provider>;
}

export function useSalary(): SalaryState {
  const context = useContext(SalaryContext);
  if (!context) {
    throw new Error("useSalary must be used inside a SalaryProvider");
  }
  return context;
}

export function useAllocations(view: BudgetView): CategoryAllocation[] {
  const { salary } = useSalary();
  return useMemo(() => mapBudgetToSalary(salary, view.categories), [salary, view]);
}
