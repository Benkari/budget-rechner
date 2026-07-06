"use client";

import { useLocale, useTranslations } from "next-intl";
import { ChartLegend } from "@/components/charts/chart-legend";
import { ChartTable } from "@/components/charts/chart-table";
import { LineChart, type LineSeries } from "@/components/charts/line-chart";
import type { CategoryId } from "@/lib/budget/types";
import { formatBillionsValue } from "@/lib/calculations";
import type { HistoryPoint } from "@/lib/history/data";

const AT_COLOR = "#2a78d6";
const EU_COLOR = "#a8a69f";
const LOCALE_TAGS: Record<string, string> = { de: "de-AT", en: "en-IE" };

function usePctFormat() {
  const locale = useLocale();
  const nf = new Intl.NumberFormat(LOCALE_TAGS[locale] ?? locale, {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });
  return (value: number) => `${nf.format(value)} %`;
}

/** Austria vs EU-27: government spending as % of GDP since 1995 (emphasis form). */
export function QuotaChart({ history }: { history: HistoryPoint[] }) {
  const t = useTranslations("trends");
  const formatPct = usePctFormat();
  const xs = history.map((point) => point.year);

  const series: LineSeries[] = [
    {
      id: "at",
      label: t("quotaSeriesAt"),
      color: AT_COLOR,
      values: history.map((point) => point.atPctGdp),
    },
    {
      id: "eu",
      label: t("quotaSeriesEu"),
      color: EU_COLOR,
      deEmphasis: true,
      values: history.map((point) => point.euPctGdp),
    },
  ];

  return (
    <div>
      <ChartLegend
        className="mb-4"
        items={series.map((s) => ({ label: s.label, color: s.color, kind: "line" }))}
      />
      <LineChart
        xs={xs}
        series={series}
        formatValue={formatPct}
        formatTick={(v) => `${v}`}
        height={300}
        endLabels
        markers={[
          { x: 2009, label: t("milestone2009") },
          { x: 2020, label: t("milestone2020") },
        ]}
        ariaLabel={t("quotaChartAria")}
      />
      <ChartTable
        caption={t("quotaChartAria")}
        columns={[t("quotaSeriesAt"), t("quotaSeriesEu")]}
        rows={history.map((point) => ({
          label: String(point.year),
          values: [formatPct(point.atPctGdp), formatPct(point.euPctGdp)],
        }))}
      />
    </div>
  );
}

/** Austria's absolute government spending since 1995, billion EUR. */
export function SpendingChart({ history }: { history: HistoryPoint[] }) {
  const t = useTranslations("trends");
  const tUnits = useTranslations("units");
  const locale = useLocale();
  const xs = history.map((point) => point.year);
  const formatBn = (value: number) =>
    tUnits("billions", { value: formatBillionsValue(value * 1000, locale) });

  return (
    <div>
      <LineChart
        xs={xs}
        series={[
          {
            id: "at-spending",
            label: t("spendingSeries"),
            color: AT_COLOR,
            values: history.map((point) => point.atSpendingBn),
          },
        ]}
        formatValue={formatBn}
        formatTick={(v) => `${Math.round(v)}`}
        height={280}
        area
        fromZero
        ariaLabel={t("spendingChartAria")}
      />
      <ChartTable
        caption={t("spendingChartAria")}
        columns={[t("spendingSeries")]}
        rows={history.map((point) => ({
          label: String(point.year),
          values: [formatBn(point.atSpendingBn)],
        }))}
      />
    </div>
  );
}

export interface CategoryTrend {
  id: CategoryId;
  color: string;
  /** Million EUR per year, aligned with `years`. */
  amountsMio: number[];
}

/** The nine federal categories across the published years (identity form). */
export function CategoryTrendsChart({
  years,
  trends,
}: {
  years: number[];
  trends: CategoryTrend[];
}) {
  const t = useTranslations();
  const locale = useLocale();
  const formatBn = (mio: number) =>
    t("units.billions", { value: formatBillionsValue(mio, locale) });

  const series: LineSeries[] = trends.map((trend) => ({
    id: trend.id,
    label: t(`categories.${trend.id}.name`),
    color: trend.color,
    values: trend.amountsMio,
  }));

  return (
    <div>
      <ChartLegend
        className="mb-4"
        items={series.map((s) => ({ label: s.label, color: s.color, kind: "line" }))}
      />
      <LineChart
        xs={years}
        series={series}
        formatValue={formatBn}
        formatTick={(v) => `${Math.round(v / 1000)}`}
        height={430}
        endLabels
        ariaLabel={t("trends.categoriesChartAria")}
      />
      <ChartTable
        caption={t("trends.categoriesChartAria")}
        columns={years.map(String)}
        rows={series.map((s, index) => ({
          label: s.label,
          color: s.color,
          values: trends[index].amountsMio.map(formatBn),
        }))}
      />
    </div>
  );
}
