import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { CountryExplorer } from "@/components/country-explorer";
import { FunFacts, type FunFact } from "@/components/fun-facts";
import { PageHeader } from "@/components/page-header";
import { Reveal } from "@/components/reveal";
import { routing } from "@/i18n/routing";
import { COUNTRY_SOURCE, COUNTRY_SPENDING, getCountry, perCapitaEur } from "@/lib/countries/data";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "countries" });
  const path = locale === routing.defaultLocale ? "/laender" : `/${locale}/laender`;
  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
    alternates: {
      canonical: path,
      languages: { de: "/laender", en: "/en/laender", "x-default": "/laender" },
    },
    openGraph: { title: t("metaTitle"), description: t("metaDescription"), url: path },
  };
}

export default async function CountriesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "countries" });

  const austria = getCountry("at");
  const france = getCountry("fr");
  const ireland = getCountry("ie");
  const eu = getCountry("eu27");

  const facts: FunFact[] = [
    {
      id: "atPerCapita",
      emoji: "🇦🇹",
      value: perCapitaEur(austria),
      format: "eur0",
      extra: { value: perCapitaEur(eu), format: "eur0" },
    },
    {
      id: "franceSocial",
      emoji: "🇫🇷",
      value: france.functions.gf10,
      format: "pctGdp",
      extra: { value: austria.functions.gf10, format: "pctGdp" },
    },
    {
      id: "irelandQuota",
      emoji: "🇮🇪",
      value: ireland.totalPctGdp,
      format: "pctGdp",
      extra: { value: eu.totalPctGdp, format: "pctGdp" },
    },
  ];

  return (
    <main id="inhalt" className="pb-24">
      <PageHeader kicker={t("kicker")} title={t("title")} lead={t("lead")} />
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-14 px-4 pt-10">
        <Reveal>
          <div className="rounded-2xl border border-border bg-secondary/60 px-5 py-4 text-sm leading-relaxed text-muted-foreground">
            {t("scopeNote", { year: COUNTRY_SOURCE.year })}
          </div>
        </Reveal>

        <Reveal>
          <CountryExplorer countries={[...COUNTRY_SPENDING]} />
        </Reveal>

        <section className="flex flex-col gap-5">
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

        <p className="text-xs leading-relaxed text-muted-foreground">
          {t("sourceNote", { year: COUNTRY_SOURCE.year })}
        </p>
      </div>
    </main>
  );
}
