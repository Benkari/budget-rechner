"use client";

import { useLocale, useTranslations } from "next-intl";
import { CountUp } from "@/components/count-up";
import { ProportionBar } from "@/components/proportion-bar";
import { Reveal } from "@/components/reveal";
import { useAllocations, useSalary } from "@/components/salary-context";
import { Card, CardContent } from "@/components/ui/card";
import type { BudgetView, CategoryAllocation } from "@/lib/budget/types";
import {
  calculateCategoryAmount,
  formatBillionsValue,
  formatCurrency,
  formatShare,
} from "@/lib/calculations";
import { cn } from "@/lib/utils";

export function CategorySections({ view }: { view: BudgetView }) {
  const allocations = useAllocations(view);

  return (
    <section className="px-4">
      <div className="mx-auto flex max-w-5xl flex-col gap-24 py-16 sm:gap-36 sm:py-24">
        {allocations.map((allocation, index) => (
          <CategorySection
            key={allocation.category.id}
            allocation={allocation}
            allocations={allocations}
            view={view}
            reversed={index % 2 === 1}
          />
        ))}
      </div>
    </section>
  );
}

function CategorySection({
  allocation,
  allocations,
  view,
  reversed,
}: {
  allocation: CategoryAllocation;
  allocations: CategoryAllocation[];
  view: BudgetView;
  reversed: boolean;
}) {
  const t = useTranslations();
  const locale = useLocale();
  const { salary, period } = useSalary();
  const { category, amount, share } = allocation;
  const name = t(`categories.${category.id}.name`);
  const visibleSubItems = category.subItems.slice(0, 4);

  return (
    <article
      id={`kategorie-${category.id}`}
      className="grid scroll-mt-24 items-center gap-8 md:grid-cols-2 md:gap-14"
    >
      <Reveal className={cn(reversed && "md:order-2")}>
        <div className="flex flex-col gap-4">
          <p className="flex items-center gap-2 text-sm font-semibold">
            <span
              aria-hidden
              className="size-2.5 shrink-0 rounded-full"
              style={{ background: category.color }}
            />
            {t("sections.kicker", { share: formatShare(share, locale) })}
          </p>
          <h3 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            {name}
          </h3>
          <p className="leading-relaxed text-pretty text-muted-foreground">
            {t(`categories.${category.id}.blurb`)}
          </p>

          {category.subItems.length > 1 && (
            <div className="mt-2 flex flex-col gap-2.5">
              <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                {t("sections.includes")}
              </p>
              <ul className="flex flex-col gap-2">
                {visibleSubItems.map((subItem) => (
                  <li
                    key={subItem.ug}
                    className="flex items-baseline justify-between gap-4 border-b border-border/70 pb-2 text-sm"
                  >
                    <span className="text-foreground/80">{t(`ugs.${subItem.ug}`)}</span>
                    <span className="font-medium whitespace-nowrap tabular-nums">
                      {formatCurrency(
                        calculateCategoryAmount(salary, subItem.amountMio / view.totalMio),
                        locale,
                        { maximumFractionDigits: 0 },
                      )}
                    </span>
                  </li>
                ))}
              </ul>
              {category.subItems.length > visibleSubItems.length && (
                <p className="text-xs text-muted-foreground">{t("sections.restMore")}</p>
              )}
            </div>
          )}
        </div>
      </Reveal>

      <Reveal delay={0.1} className={cn(reversed && "md:order-1")}>
        <Card>
          <CardContent className="flex flex-col gap-5 p-6 sm:p-8">
            <p className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <span
                aria-hidden
                className="size-2.5 shrink-0 rounded-full"
                style={{ background: category.color }}
              />
              {name}
            </p>
            <p className="text-5xl font-semibold tracking-tight sm:text-6xl">
              <CountUp
                value={amount}
                format={(v) => formatCurrency(v, locale, { maximumFractionDigits: 0 })}
              />
            </p>
            <p className="text-sm text-muted-foreground">
              {t("sections.fromYourSalary", {
                salary: formatCurrency(salary, locale, { maximumFractionDigits: 0 }),
                period,
              })}
            </p>
            <ProportionBar
              allocations={allocations}
              emphasisId={category.id}
              size="sm"
              className="mt-1"
            />
            <p className="text-xs text-muted-foreground">
              {t("sections.budgetContext", {
                amount: t("units.billions", {
                  value: formatBillionsValue(category.amountMio, locale),
                }),
              })}
            </p>
          </CardContent>
        </Card>
      </Reveal>
    </article>
  );
}
