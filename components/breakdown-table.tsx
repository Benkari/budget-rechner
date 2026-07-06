"use client";

import { useLocale, useTranslations } from "next-intl";
import { Fragment, useState } from "react";
import { useSalary } from "@/components/salary-context";
import { Button } from "@/components/ui/button";
import type { BudgetView, CategoryAllocation } from "@/lib/budget/types";
import {
  calculateCategoryAmount,
  formatBillionsValue,
  formatCurrency,
  formatShare,
} from "@/lib/calculations";

export function BreakdownTable({
  view,
  allocations,
}: {
  view: BudgetView;
  allocations: CategoryAllocation[];
}) {
  const t = useTranslations();
  const locale = useLocale();
  const { salary } = useSalary();
  const [expanded, setExpanded] = useState(false);

  const budgetAmount = (amountMio: number) =>
    amountMio >= 950
      ? t("units.billions", { value: formatBillionsValue(amountMio, locale) })
      : t("units.millions", {
          value: new Intl.NumberFormat(locale === "de" ? "de-AT" : "en-IE").format(
            amountMio,
          ),
        });

  return (
    <div className="mt-6">
      <div className="overflow-x-auto rounded-2xl border border-border bg-card">
        <table className="w-full min-w-[560px] text-sm">
          <caption className="sr-only">{t("summary.tableCaption")}</caption>
          <thead>
            <tr className="border-b border-border text-left text-xs tracking-wide text-muted-foreground uppercase">
              <th scope="col" className="px-4 py-3 font-medium sm:px-5">
                {t("summary.colCategory")}
              </th>
              <th scope="col" className="px-4 py-3 text-right font-medium">
                {t("summary.colShare")}
              </th>
              <th scope="col" className="px-4 py-3 text-right font-medium">
                {t("summary.colYours")}
              </th>
              <th scope="col" className="px-4 py-3 text-right font-medium sm:px-5">
                {t("summary.colBudget")}
              </th>
            </tr>
          </thead>
          <tbody>
            {allocations.map(({ category, amount, share }) => (
              <Fragment key={category.id}>
                <tr className="border-b border-border/70">
                  <td className="px-4 py-2.5 sm:px-5">
                    <span className="flex items-center gap-2 font-medium">
                      <span
                        aria-hidden
                        className="size-2.5 shrink-0 rounded-full"
                        style={{ background: category.color }}
                      />
                      {t(`categories.${category.id}.name`)}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 text-right tabular-nums">
                    {formatShare(share, locale)}
                  </td>
                  <td className="px-4 py-2.5 text-right font-medium tabular-nums">
                    {formatCurrency(amount, locale)}
                  </td>
                  <td className="px-4 py-2.5 text-right text-muted-foreground tabular-nums sm:px-5">
                    {budgetAmount(category.amountMio)}
                  </td>
                </tr>
                {expanded &&
                  category.subItems.map((subItem) => (
                    <tr
                      key={subItem.ug}
                      className="border-b border-border/40 text-[13px] text-muted-foreground"
                    >
                      <td className="py-2 pr-4 pl-9 sm:pl-12">{t(`ugs.${subItem.ug}`)}</td>
                      <td className="px-4 py-2 text-right tabular-nums">
                        {formatShare(subItem.amountMio / view.totalMio, locale)}
                      </td>
                      <td className="px-4 py-2 text-right tabular-nums">
                        {formatCurrency(
                          calculateCategoryAmount(
                            salary,
                            subItem.amountMio / view.totalMio,
                          ),
                          locale,
                        )}
                      </td>
                      <td className="px-4 py-2 text-right tabular-nums sm:px-5">
                        {budgetAmount(subItem.amountMio)}
                      </td>
                    </tr>
                  ))}
              </Fragment>
            ))}
          </tbody>
          <tfoot>
            <tr className="font-semibold">
              <td className="px-4 py-3 sm:px-5">{t("summary.totalRow")}</td>
              <td className="px-4 py-3 text-right tabular-nums">
                {formatShare(1, locale, 0)}
              </td>
              <td className="px-4 py-3 text-right tabular-nums">
                {formatCurrency(salary, locale)}
              </td>
              <td className="px-4 py-3 text-right tabular-nums sm:px-5">
                {budgetAmount(view.officialTotalMio)}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
      <Button
        variant="ghost"
        size="sm"
        className="mt-2 text-muted-foreground"
        onClick={() => setExpanded((value) => !value)}
        aria-expanded={expanded}
      >
        {expanded ? t("summary.tableToggleHide") : t("summary.tableToggleShow")}
      </Button>
    </div>
  );
}
