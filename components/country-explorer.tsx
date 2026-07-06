"use client";

import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { BarChartH } from "@/components/charts/bar-chart-h";
import { ChartLegend } from "@/components/charts/chart-legend";
import { ChartTable } from "@/components/charts/chart-table";
import { Dumbbell } from "@/components/charts/dumbbell";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  COFOG_FUNCTIONS,
  type CofogFunction,
  type CountrySpending,
  perCapitaEur,
} from "@/lib/countries/data";
import { formatCurrency } from "@/lib/calculations";
import { cn } from "@/lib/utils";

const AT_COLOR = "#2a78d6";
const PARTNER_COLOR = "#eda100";
const LOCALE_TAGS: Record<string, string> = { de: "de-AT", en: "en-IE" };

type Unit = "pctGdp" | "perCapita";
type FunctionId = "total" | CofogFunction;

function value(country: CountrySpending, fn: FunctionId, unit: Unit): number {
  if (unit === "perCapita") {
    return perCapitaEur(country, fn === "total" ? undefined : fn);
  }
  return fn === "total" ? country.totalPctGdp : country.functions[fn];
}

export function CountryExplorer({ countries }: { countries: CountrySpending[] }) {
  const t = useTranslations();
  const locale = useLocale();
  const [fn, setFn] = useState<FunctionId>("total");
  const [unit, setUnit] = useState<Unit>("pctGdp");
  const [partner, setPartner] = useState("de");

  const pctFormat = new Intl.NumberFormat(LOCALE_TAGS[locale] ?? locale, {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });
  const formatPct = (v: number) => `${pctFormat.format(v)} %`;
  const formatPerCapita = (v: number) =>
    formatCurrency(v, locale, { maximumFractionDigits: 0 });
  const display = (v: number, u: Unit) => (u === "pctGdp" ? formatPct(v) : formatPerCapita(v));

  const name = (country: CountrySpending) => t(`countries.names.${country.code}`);
  const functionIds: FunctionId[] = ["total", ...COFOG_FUNCTIONS];
  const fnLabel = (id: FunctionId) => (id === "total" ? t("countries.total") : t(`cofog.${id}`));

  const ranked = [...countries].sort((a, b) => value(b, fn, unit) - value(a, fn, unit));

  const austria = countries.find((country) => country.code === "at")!;
  const partnerCountry = countries.find((country) => country.code === partner)!;
  const duelMax = Math.max(
    ...COFOG_FUNCTIONS.flatMap((f) => [austria.functions[f], partnerCountry.functions[f]]),
  );

  return (
    <div className="flex flex-col gap-14">
      <section className="flex flex-col gap-5">
        {/* one filter row above everything it scopes */}
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label={t("countries.functionFilterAria")}>
          {functionIds.map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => setFn(id)}
              aria-pressed={fn === id}
              className={cn(
                "rounded-full border px-3 py-1.5 text-[13px] font-medium transition-colors",
                fn === id
                  ? "border-foreground bg-foreground text-background"
                  : "border-border bg-card text-muted-foreground hover:text-foreground",
              )}
            >
              {fnLabel(id)}
            </button>
          ))}
        </div>
        <Tabs value={unit} onValueChange={(v) => setUnit(v as Unit)}>
          <TabsList>
            <TabsTrigger value="pctGdp" className="px-3">
              {t("countries.unitPctGdp")}
            </TabsTrigger>
            <TabsTrigger value="perCapita" className="px-3">
              {t("countries.unitPerCapita")}
            </TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="rounded-3xl border border-border bg-card p-5 sm:p-7">
          <h3 className="text-base font-semibold tracking-tight">
            {t("countries.rankingTitle", { function: fnLabel(fn) })}
          </h3>
          <p className="mt-1 mb-6 text-sm text-muted-foreground">
            {unit === "pctGdp"
              ? t("countries.rankingSubPct")
              : t("countries.rankingSubPerCapita")}
          </p>
          <BarChartH
            ariaLabel={t("countries.rankingTitle", { function: fnLabel(fn) })}
            rows={ranked.map((country) => ({
              id: country.code,
              label: name(country),
              flag: country.flag,
              value: value(country, fn, unit),
              display: display(value(country, fn, unit), unit),
              secondary: display(
                value(country, fn, unit === "pctGdp" ? "perCapita" : "pctGdp"),
                unit === "pctGdp" ? "perCapita" : "pctGdp",
              ),
              emphasis: country.code === "at",
              aggregate: country.isAggregate,
            }))}
          />
          <ChartTable
            caption={t("countries.rankingTitle", { function: fnLabel(fn) })}
            columns={[t("countries.unitPctGdp"), t("countries.unitPerCapita")]}
            rows={ranked.map((country) => ({
              label: `${country.flag} ${name(country)}`,
              values: [
                formatPct(value(country, fn, "pctGdp")),
                formatPerCapita(value(country, fn, "perCapita")),
              ],
            }))}
          />
        </div>
      </section>

      <section className="flex flex-col gap-5">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">{t("countries.duelTitle")}</h2>
          <p className="mt-1.5 max-w-2xl text-sm text-muted-foreground">
            {t("countries.duelSub")}
          </p>
        </div>
        <label className="flex w-fit items-center gap-3 text-sm font-medium">
          {t("countries.duelPickerLabel")}
          <select
            value={partner}
            onChange={(event) => setPartner(event.target.value)}
            className="h-9 rounded-lg border border-input bg-card px-3 text-sm font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
          >
            {countries
              .filter((country) => country.code !== "at")
              .map((country) => (
                <option key={country.code} value={country.code}>
                  {country.flag} {name(country)}
                </option>
              ))}
          </select>
        </label>

        <div className="rounded-3xl border border-border bg-card p-5 sm:p-7">
          <ChartLegend
            className="mb-2"
            items={[
              { label: name(austria), color: AT_COLOR, kind: "dot" },
              { label: name(partnerCountry), color: PARTNER_COLOR, kind: "dot" },
            ]}
          />
          <p className="mb-4 text-xs text-muted-foreground">{t("countries.duelUnitNote")}</p>
          <Dumbbell
            ariaLabel={t("countries.duelAria", {
              partner: name(partnerCountry),
            })}
            labelA={name(austria)}
            labelB={name(partnerCountry)}
            colorA={AT_COLOR}
            colorB={PARTNER_COLOR}
            max={duelMax * 1.15}
            rows={COFOG_FUNCTIONS.map((f) => ({
              id: f,
              label: t(`cofog.${f}`),
              a: austria.functions[f],
              b: partnerCountry.functions[f],
              displayA: formatPct(austria.functions[f]),
              displayB: formatPct(partnerCountry.functions[f]),
            }))}
          />
          <ChartTable
            caption={t("countries.duelAria", { partner: name(partnerCountry) })}
            columns={[name(austria), name(partnerCountry)]}
            rows={COFOG_FUNCTIONS.map((f) => ({
              label: t(`cofog.${f}`),
              values: [formatPct(austria.functions[f]), formatPct(partnerCountry.functions[f])],
            }))}
          />
        </div>
      </section>
    </div>
  );
}
