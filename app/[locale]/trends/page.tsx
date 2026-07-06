import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { FunFacts, type FunFact } from "@/components/fun-facts";
import { PageHeader } from "@/components/page-header";
import { Reveal } from "@/components/reveal";
import { StatTileRow } from "@/components/stat-tile";
import {
  CategoryTrendsChart,
  QuotaChart,
  SpendingChart,
  type CategoryTrend,
} from "@/components/trends-charts";
import { routing } from "@/i18n/routing";
import { getBudgetView, getBudgetViews } from "@/lib/data/budget-source";
import {
  banknoteStackKm,
  banknoteWeightTonnes,
  eurosPerSecond,
  everestMultiple,
  perCapitaPerDay,
  yearsToEarn,
} from "@/lib/facts";
import { getCountry } from "@/lib/countries/data";
import { GOV_SPENDING_HISTORY, HISTORY_SOURCE } from "@/lib/history/data";

/** Median-ish yearly gross salary used for the "how long to earn it" fact. */
const TYPICAL_YEARLY_SALARY = 36_400;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "trends" });
  const path = locale === routing.defaultLocale ? "/trends" : `/${locale}/trends`;
  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
    alternates: {
      canonical: path,
      languages: { de: "/trends", en: "/en/trends", "x-default": "/trends" },
    },
    openGraph: { title: t("metaTitle"), description: t("metaDescription"), url: path },
  };
}

function ChartCard({
  title,
  sub,
  children,
}: {
  title: string;
  sub: string;
  children: React.ReactNode;
}) {
  return (
    <Reveal>
      <div className="rounded-3xl border border-border bg-card p-5 sm:p-7">
        <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
        <p className="mt-1 mb-6 max-w-2xl text-sm text-muted-foreground">{sub}</p>
        {children}
      </div>
    </Reveal>
  );
}

export default async function TrendsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "trends" });

  const views = getBudgetViews();
  const current = getBudgetView();
  const austria = getCountry("at");
  const history = [...GOV_SPENDING_HISTORY];
  const latest = history[history.length - 1];

  const yearsAsc = views.map((view) => view.budgetYear).sort((a, b) => a - b);
  const trends: CategoryTrend[] = views[0].categories.map((category) => ({
    id: category.id,
    color: category.color,
    amountsMio: yearsAsc.map((year) => {
      const view = views.find((v) => v.budgetYear === year)!;
      return view.categories.find((c) => c.id === category.id)!.amountMio;
    }),
  }));

  const interest = current.categories.find((category) => category.id === "zinsen")!;

  const facts: FunFact[] = [
    {
      id: "perSecond",
      emoji: "⏱️",
      value: eurosPerSecond(current.officialTotalMio),
      format: "eur0",
    },
    {
      id: "perHeadDay",
      emoji: "🧍",
      value: perCapitaPerDay(current.officialTotalMio, austria.population),
      format: "eurPrecise",
    },
    {
      id: "stack",
      emoji: "💶",
      value: banknoteStackKm(current.officialTotalMio),
      format: "km",
      extra: { value: everestMultiple(current.officialTotalMio), format: "multiple" },
    },
    {
      id: "weight",
      emoji: "🏋️",
      value: banknoteWeightTonnes(current.officialTotalMio),
      format: "tonnes",
    },
    {
      id: "interestPerDay",
      emoji: "🏦",
      value: interest.amountMio / 365,
      format: "mioEur",
    },
    {
      id: "earnIt",
      emoji: "⌛",
      value: yearsToEarn(current.officialTotalMio, TYPICAL_YEARLY_SALARY),
      format: "int",
    },
  ];

  return (
    <main id="inhalt" className="pb-24">
      <PageHeader kicker={t("kicker")} title={t("title")} lead={t("lead")} />

      <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 pt-10">
        <Reveal>
          <StatTileRow
            tiles={[
              {
                id: "total",
                label: t("tileTotalLabel", { year: current.budgetYear }),
                value: current.officialTotalMio / 1000,
                format: "bnEur",
                sub: t("tileTotalSub"),
              },
              {
                id: "quota",
                label: t("tileQuotaLabel", { year: latest.year }),
                value: latest.atPctGdp,
                format: "pctGdp",
                sub: t("tileQuotaSub"),
              },
              {
                id: "growth",
                label: t("tileGrowthLabel"),
                value:
                  (views[0].officialTotalMio - views[views.length - 1].officialTotalMio) /
                  1000,
                format: "bnEur",
                sub: t("tileGrowthSub", {
                  yearA: views[views.length - 1].budgetYear,
                  yearB: views[0].budgetYear,
                }),
              },
              {
                id: "perSecond",
                label: t("tilePerSecondLabel"),
                value: eurosPerSecond(current.officialTotalMio),
                format: "eur0",
                sub: t("tilePerSecondSub"),
              },
            ]}
          />
        </Reveal>

        <ChartCard title={t("categoriesTitle")} sub={t("categoriesSub")}>
          <CategoryTrendsChart years={yearsAsc} trends={trends} />
        </ChartCard>

        <ChartCard title={t("quotaTitle")} sub={t("quotaSub")}>
          <QuotaChart history={history} />
        </ChartCard>

        <ChartCard title={t("spendingTitle")} sub={t("spendingSub")}>
          <SpendingChart history={history} />
        </ChartCard>

        <section className="mt-10 flex flex-col gap-5">
          <Reveal>
            <div className="text-center">
              <h2 className="text-2xl font-semibold tracking-tight">{t("factsTitle")}</h2>
              <p className="mx-auto mt-1.5 max-w-xl text-sm text-muted-foreground">
                {t("factsSub")}
              </p>
            </div>
          </Reveal>
          <FunFacts facts={facts} />
        </section>

        <p className="mt-6 text-xs leading-relaxed text-muted-foreground">
          {t("sourceNote", {
            eurostat: `${HISTORY_SOURCE.publisher} (${HISTORY_SOURCE.dataset})`,
          })}
        </p>
      </div>
    </main>
  );
}
