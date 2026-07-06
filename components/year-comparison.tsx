"use client";

import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { ChartLegend } from "@/components/charts/chart-legend";
import { DivergingBars } from "@/components/charts/diverging-bars";
import { ProportionBar } from "@/components/proportion-bar";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { BudgetView, CategoryAllocation, CategoryId } from "@/lib/budget/types";
import { formatBillionsValue } from "@/lib/calculations";

const LOCALE_TAGS: Record<string, string> = { de: "de-AT", en: "en-IE" };

/** The budget itself as allocations, in a fixed cross-year category order. */
function toAllocations(view: BudgetView, order: CategoryId[]): CategoryAllocation[] {
  return order.map((id) => {
    const category = view.categories.find((c) => c.id === id);
    if (!category) throw new Error(`Category ${id} missing in ${view.budgetYear}`);
    return { category, amount: category.amountMio, share: category.share };
  });
}

function YearPicker({
  label,
  years,
  value,
  onChange,
}: {
  label: string;
  years: number[];
  value: number;
  onChange: (year: number) => void;
}) {
  return (
    <div className="flex items-center gap-3">
      <span className="w-16 text-sm font-medium text-muted-foreground">{label}</span>
      <Tabs value={String(value)} onValueChange={(v) => onChange(Number(v))}>
        <TabsList>
          {years.map((year) => (
            <TabsTrigger key={year} value={String(year)} className="px-3">
              {year}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
    </div>
  );
}

export function YearComparison({ views }: { views: BudgetView[] }) {
  const t = useTranslations();
  const locale = useLocale();
  const years = views.map((view) => view.budgetYear).sort((a, b) => a - b);
  const [yearA, setYearA] = useState(years[years.length - 2] ?? years[0]);
  const [yearB, setYearB] = useState(years[years.length - 1]);

  const viewA = views.find((view) => view.budgetYear === yearA)!;
  const viewB = views.find((view) => view.budgetYear === yearB)!;
  // One category order for both bars, so segments line up: newest view's order.
  const order = views[0].categories.map((category) => category.id);

  const formatBn = (mio: number) =>
    t("units.billions", { value: formatBillionsValue(mio, locale) });
  const formatBnSigned = (mio: number) =>
    `${mio >= 0 ? "+" : "−"}${formatBillionsValue(Math.abs(mio), locale)}`;
  const pctChange = (a: number, b: number) =>
    new Intl.NumberFormat(LOCALE_TAGS[locale] ?? locale, {
      style: "percent",
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
      signDisplay: "exceptZero",
    }).format((b - a) / a);

  const totalDeltaMio = viewB.officialTotalMio - viewA.officialTotalMio;
  const involvesReshuffleYear = yearA === 2024 || yearB === 2024;

  const yearRow = (view: BudgetView) => (
    <div className="flex flex-col gap-2.5">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span className="text-lg font-semibold tracking-tight tabular-nums">
          {view.budgetYear}
        </span>
        <span className="rounded-full border border-border bg-secondary px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
          {t(`years.figures.${view.figuresKind}`)}
        </span>
        <span className="text-sm text-muted-foreground tabular-nums">
          {formatBn(view.officialTotalMio)}
        </span>
      </div>
      <ProportionBar
        allocations={toAllocations(view, order)}
        labeled
        formatAmount={formatBn}
        segmentAria={({ name, amount, share }) =>
          t("a11y.budgetSegmentLabel", {
            name,
            amount,
            share,
            year: view.budgetYear,
          })
        }
      />
    </div>
  );

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-3">
        <YearPicker label={t("years.pickerA")} years={years} value={yearA} onChange={setYearA} />
        <YearPicker label={t("years.pickerB")} years={years} value={yearB} onChange={setYearB} />
      </div>

      <p className="text-lg text-pretty">
        {yearA === yearB
          ? t("years.sameYear", { year: yearA })
          : t.rich("years.headline", {
              yearA,
              yearB,
              totalA: formatBn(viewA.officialTotalMio),
              totalB: formatBn(viewB.officialTotalMio),
              delta: `${formatBnSigned(totalDeltaMio)} ${t("years.bnUnit")}`,
              pct: pctChange(viewA.officialTotalMio, viewB.officialTotalMio),
              strong: (chunks) => <strong className="font-semibold">{chunks}</strong>,
            })}
      </p>

      <div className="flex flex-col gap-6 rounded-3xl border border-border bg-card p-5 sm:p-7">
        {yearRow(viewA)}
        {yearRow(viewB)}
        <ChartLegend
          items={views[0].categories.map((category) => ({
            label: t(`categories.${category.id}.name`),
            color: category.color,
            kind: "rect",
          }))}
        />
      </div>

      {yearA !== yearB && (
        <div className="rounded-3xl border border-border bg-card p-5 sm:p-7">
          <h3 className="text-base font-semibold tracking-tight">
            {t("years.deltaTitle", { yearA, yearB })}
          </h3>
          <p className="mt-1 mb-5 text-sm text-muted-foreground">{t("years.deltaSub")}</p>
          <DivergingBars
            ariaLabel={t("years.deltaTitle", { yearA, yearB })}
            rows={order.map((id) => {
              const a = viewA.categories.find((c) => c.id === id)!;
              const b = viewB.categories.find((c) => c.id === id)!;
              return {
                id,
                label: t(`categories.${id}.name`),
                dotColor: b.color,
                value: b.amountMio - a.amountMio,
                display: `${formatBnSigned(b.amountMio - a.amountMio)} ${t("years.bnUnit")}`,
              };
            })}
          />
        </div>
      )}

      <div className="overflow-x-auto rounded-2xl border border-border bg-card">
        <table className="w-full min-w-[560px] text-sm">
          <caption className="sr-only">{t("years.tableCaption")}</caption>
          <thead>
            <tr className="border-b border-border text-left text-xs tracking-wide text-muted-foreground uppercase">
              <th scope="col" className="px-4 py-3 font-medium sm:px-5">
                {t("summary.colCategory")}
              </th>
              <th scope="col" className="px-4 py-3 text-right font-medium tabular-nums">
                {yearA}
              </th>
              <th scope="col" className="px-4 py-3 text-right font-medium tabular-nums">
                {yearB}
              </th>
              <th scope="col" className="px-4 py-3 text-right font-medium">Δ</th>
              <th scope="col" className="px-4 py-3 text-right font-medium sm:px-5">Δ %</th>
            </tr>
          </thead>
          <tbody>
            {order.map((id) => {
              const a = viewA.categories.find((c) => c.id === id)!;
              const b = viewB.categories.find((c) => c.id === id)!;
              return (
                <tr key={id} className="border-b border-border/70">
                  <td className="px-4 py-2.5 sm:px-5">
                    <span className="flex items-center gap-2 font-medium">
                      <span
                        aria-hidden
                        className="size-2.5 shrink-0 rounded-full"
                        style={{ background: b.color }}
                      />
                      {t(`categories.${id}.name`)}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 text-right tabular-nums">
                    {formatBn(a.amountMio)}
                  </td>
                  <td className="px-4 py-2.5 text-right tabular-nums">
                    {formatBn(b.amountMio)}
                  </td>
                  <td className="px-4 py-2.5 text-right font-medium tabular-nums">
                    {yearA === yearB
                      ? "±0"
                      : `${formatBnSigned(b.amountMio - a.amountMio)} ${t("years.bnUnit")}`}
                  </td>
                  <td className="px-4 py-2.5 text-right text-muted-foreground tabular-nums sm:px-5">
                    {yearA === yearB ? "—" : pctChange(a.amountMio, b.amountMio)}
                  </td>
                </tr>
              );
            })}
          </tbody>
          <tfoot>
            <tr className="font-semibold">
              <td className="px-4 py-3 sm:px-5">{t("summary.totalRow")}</td>
              <td className="px-4 py-3 text-right tabular-nums">
                {formatBn(viewA.officialTotalMio)}
              </td>
              <td className="px-4 py-3 text-right tabular-nums">
                {formatBn(viewB.officialTotalMio)}
              </td>
              <td className="px-4 py-3 text-right tabular-nums">
                {yearA === yearB
                  ? "±0"
                  : `${formatBnSigned(totalDeltaMio)} ${t("years.bnUnit")}`}
              </td>
              <td className="px-4 py-3 text-right tabular-nums sm:px-5">
                {yearA === yearB
                  ? "—"
                  : pctChange(viewA.officialTotalMio, viewB.officialTotalMio)}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>

      <div className="flex flex-col gap-1.5 text-xs leading-relaxed text-muted-foreground">
        <p>{t("years.figuresNote")}</p>
        {involvesReshuffleYear && <p>{t("years.reshuffleNote")}</p>}
      </div>
    </div>
  );
}
