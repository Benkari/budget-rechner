import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageHeader } from "@/components/page-header";
import { Reveal } from "@/components/reveal";
import { YearComparison } from "@/components/year-comparison";
import { routing } from "@/i18n/routing";
import { getBudgetViews } from "@/lib/data/budget-source";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "years" });
  const path = locale === routing.defaultLocale ? "/vergleich" : `/${locale}/vergleich`;
  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
    alternates: {
      canonical: path,
      languages: { de: "/vergleich", en: "/en/vergleich", "x-default": "/vergleich" },
    },
    openGraph: { title: t("metaTitle"), description: t("metaDescription"), url: path },
  };
}

export default async function YearComparisonPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "years" });
  const views = getBudgetViews();

  return (
    <main id="inhalt" className="pb-24">
      <PageHeader kicker={t("kicker")} title={t("title")} lead={t("lead")} />
      <div className="mx-auto w-full max-w-5xl px-4 pt-10">
        <Reveal>
          <YearComparison views={[...views]} />
        </Reveal>
      </div>
    </main>
  );
}
