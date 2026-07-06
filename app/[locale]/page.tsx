import { getTranslations, setRequestLocale } from "next-intl/server";
import { Concept } from "@/components/concept";
import { Experience } from "@/components/experience";
import { ExploreMore } from "@/components/explore-more";
import { Hero } from "@/components/hero";
import { routing } from "@/i18n/routing";
import { getBudgetView } from "@/lib/data/budget-source";
import { SITE_URL } from "@/lib/site";

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations({ locale, namespace: "meta" });
  const view = getBudgetView();
  const path = locale === routing.defaultLocale ? "/" : `/${locale}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: t("title"),
    description: t("description"),
    url: `${SITE_URL}${path === "/" ? "" : path}`,
    applicationCategory: "FinanceApplication",
    operatingSystem: "Any",
    browserRequirements: "Requires JavaScript",
    inLanguage: routing.locales,
    isAccessibleForFree: true,
    offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" },
  };

  return (
    <main id="inhalt">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Hero view={view} />
      <Concept />
      <Experience view={view} />
      <ExploreMore />
    </main>
  );
}
