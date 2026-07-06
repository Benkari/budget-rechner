"use client";

import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { useLocale, useTranslations } from "next-intl";
import { useMemo, useRef, useSyncExternalStore } from "react";
import { ProportionBar } from "@/components/proportion-bar";
import { useAllocations, useSalary } from "@/components/salary-context";
import type { BudgetView, CategoryTotals } from "@/lib/budget/types";
import {
  AUSTRIAN_SALARIES_PER_YEAR,
  budgetToSalaryFactor,
  formatCurrency,
  formatLongCompact,
  roundToSignificant,
} from "@/lib/calculations";

const noopSubscribe = () => () => {};

/** False during SSR/hydration, true afterwards — keeps both renders identical. */
function useHydrated() {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
}

export function Transformation({ view }: { view: BudgetView }) {
  const reducedMotion = useReducedMotion();
  const hydrated = useHydrated();

  if (hydrated && reducedMotion) {
    return <StaticTransformation view={view} />;
  }
  return <AnimatedTransformation view={view} />;
}

function useFactorLine(view: BudgetView) {
  const t = useTranslations("transform");
  const locale = useLocale();
  const { salary, period } = useSalary();

  const annualSalary =
    period === "monthly" ? salary * AUSTRIAN_SALARIES_PER_YEAR : salary;

  if (salary <= 0) {
    return { factorLine: null, basisLine: null };
  }

  const factor = roundToSignificant(
    budgetToSalaryFactor(annualSalary, view.officialTotalMio),
    2,
  );
  const factorLine = t("factorLine", { factor: formatLongCompact(factor, locale) });
  const basisLine =
    period === "monthly"
      ? t("yearlyBasis", {
          salary: formatCurrency(salary, locale, { maximumFractionDigits: 0 }),
          yearly: formatCurrency(annualSalary, locale, { maximumFractionDigits: 0 }),
        })
      : null;

  return { factorLine, basisLine };
}

function AnimatedTransformation({ view }: { view: BudgetView }) {
  const t = useTranslations("transform");
  const locale = useLocale();
  const { salary, period } = useSalary();
  const { factorLine, basisLine } = useFactorLine(view);

  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  const wholeEuros = useMemo(
    () =>
      new Intl.NumberFormat(locale === "de" ? "de-AT" : "en-IE", {
        style: "currency",
        currency: "EUR",
        maximumFractionDigits: 0,
      }),
    [locale],
  );

  const budgetEur = view.officialTotalMio * 1_000_000;
  const targetSalary = Math.max(salary, 1);

  const numberText = useTransform(scrollYProgress, (p) => {
    const t01 = Math.min(1, Math.max(0, (p - 0.16) / (0.56 - 0.16)));
    if (t01 >= 1) return wholeEuros.format(salary);
    const eased = t01 * t01 * (3 - 2 * t01);
    const logValue =
      Math.log10(budgetEur) +
      (Math.log10(targetSalary) - Math.log10(budgetEur)) * eased;
    return wholeEuros.format(10 ** logValue);
  });

  const budgetLabelOpacity = useTransform(scrollYProgress, [0.24, 0.4], [1, 0]);
  const salaryLabelOpacity = useTransform(scrollYProgress, [0.42, 0.54], [0, 1]);
  const solidWidth = useTransform(scrollYProgress, [0.16, 0.56], ["100%", "0.6%"]);
  const solidOpacity = useTransform(scrollYProgress, [0.56, 0.62], [1, 0]);
  const segmentsOpacity = useTransform(scrollYProgress, [0.6, 0.64], [0, 1]);
  const factorOpacity = useTransform(scrollYProgress, [0.56, 0.66], [0, 1]);
  const factorY = useTransform(scrollYProgress, [0.56, 0.66], [16, 0]);
  const splitOpacity = useTransform(scrollYProgress, [0.78, 0.88], [0, 1]);
  const splitY = useTransform(scrollYProgress, [0.78, 0.88], [16, 0]);

  return (
    <section ref={containerRef} aria-label={t("kicker")} className="relative h-[280svh]">
      <div className="sticky top-0 flex h-svh flex-col items-center justify-center gap-10 px-4">
        <p className="text-xs font-semibold tracking-widest text-muted-foreground uppercase">
          {t("kicker")}
        </p>

        <div className="flex flex-col items-center gap-3 text-center">
          <div className="relative h-6 w-full">
            <motion.p
              style={{ opacity: budgetLabelOpacity }}
              className="absolute inset-x-0 text-sm font-medium text-muted-foreground"
            >
              {t("budgetLabel")}
            </motion.p>
            <motion.p
              style={{ opacity: salaryLabelOpacity }}
              className="absolute inset-x-0 text-sm font-medium text-muted-foreground"
            >
              {t("salaryLabel", { period })}
            </motion.p>
          </div>
          <motion.p
            aria-hidden
            className="text-[clamp(1.5rem,7vw,3.75rem)] font-semibold tracking-tight"
          >
            {numberText}
          </motion.p>
          <p className="sr-only">
            {t("budgetLabel")} → {t("salaryLabel", { period })}
          </p>
        </div>

        <div aria-hidden className="relative h-6 w-full max-w-2xl">
          <motion.div
            style={{ width: solidWidth, opacity: solidOpacity }}
            className="absolute left-1/2 h-full min-w-[6px] -translate-x-1/2 rounded-[4px] bg-[#52514e]"
          />
          <motion.div
            style={{ opacity: segmentsOpacity }}
            className="absolute inset-0 flex gap-[2px]"
          >
            {view.categories.map((category, index) => (
              <ScrubSegment
                key={category.id}
                category={category}
                index={index}
                progress={scrollYProgress}
              />
            ))}
          </motion.div>
        </div>

        <div className="flex min-h-24 flex-col items-center gap-2 text-center">
          {factorLine && (
            <motion.p
              style={{ opacity: factorOpacity, y: factorY }}
              className="max-w-md text-lg font-medium text-balance"
            >
              {factorLine}
            </motion.p>
          )}
          {basisLine && (
            <motion.p
              style={{ opacity: factorOpacity }}
              className="text-xs text-muted-foreground"
            >
              {basisLine}
            </motion.p>
          )}
          <motion.p
            style={{ opacity: splitOpacity, y: splitY }}
            className="mt-2 max-w-md text-sm text-pretty text-muted-foreground"
          >
            {t("sameSplit")} {t("sameSplitSub")}
          </motion.p>
        </div>
      </div>
    </section>
  );
}

function ScrubSegment({
  category,
  index,
  progress,
}: {
  category: CategoryTotals;
  index: number;
  progress: MotionValue<number>;
}) {
  const start = 0.62 + index * 0.022;
  const grow = useTransform(progress, [start, start + 0.12], [0, category.share]);

  return (
    <motion.div
      style={{ flexGrow: grow, flexBasis: 0, background: category.color }}
      className="h-full min-w-0 first:rounded-l-[4px] last:rounded-r-[4px]"
    />
  );
}

function StaticTransformation({ view }: { view: BudgetView }) {
  const t = useTranslations("transform");
  const locale = useLocale();
  const { salary, period } = useSalary();
  const allocations = useAllocations(view);
  const { factorLine, basisLine } = useFactorLine(view);

  return (
    <section className="px-4 py-16 sm:py-24">
      <div className="mx-auto flex max-w-2xl flex-col items-center gap-8 text-center">
        <p className="text-xs font-semibold tracking-widest text-muted-foreground uppercase">
          {t("kicker")}
        </p>
        <div>
          <p className="text-sm font-medium text-muted-foreground">{t("budgetLabel")}</p>
          <p className="mt-1 text-[clamp(1.5rem,7vw,2.25rem)] font-semibold tracking-tight">
            {formatCurrency(view.officialTotalMio * 1_000_000, locale, {
              maximumFractionDigits: 0,
            })}
          </p>
        </div>
        <div>
          <p className="text-sm font-medium text-muted-foreground">
            {t("salaryLabel", { period })}
          </p>
          <p className="mt-1 text-4xl font-semibold tracking-tight">
            {formatCurrency(salary, locale, { maximumFractionDigits: 0 })}
          </p>
        </div>
        {factorLine && <p className="max-w-md text-lg font-medium">{factorLine}</p>}
        {basisLine && <p className="text-xs text-muted-foreground">{basisLine}</p>}
        <p className="max-w-md text-sm text-muted-foreground">
          {t("sameSplit")} {t("sameSplitSub")}
        </p>
        <ProportionBar allocations={allocations} className="max-w-xl" />
      </div>
    </section>
  );
}
