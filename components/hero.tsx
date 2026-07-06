import { ChevronDown } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { AustriaChip } from "@/components/austria-chip";
import { HeroFigure } from "@/components/hero-figure";
import { Button } from "@/components/ui/button";
import type { BudgetView } from "@/lib/budget/types";
import { formatBillionsValue } from "@/lib/calculations";

export function Hero({ view }: { view: BudgetView }) {
  const t = useTranslations();
  const locale = useLocale();
  const total = t("units.billions", {
    value: formatBillionsValue(view.officialTotalMio, locale),
  });

  return (
    <section className="relative overflow-hidden px-4 pt-20 pb-16 sm:pt-28 sm:pb-24">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10"
      >
        <div className="absolute -top-32 left-1/2 h-96 w-[42rem] -translate-x-1/2 rounded-full bg-[#2a78d6]/8 blur-3xl" />
        <div className="absolute top-40 -left-24 h-72 w-72 rounded-full bg-[#c8102e]/6 blur-3xl" />
        <div className="absolute top-24 -right-24 h-72 w-72 rounded-full bg-[#eda100]/7 blur-3xl" />
      </div>

      <div className="mx-auto flex max-w-3xl flex-col items-center gap-8 text-center">
        <p className="flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1.5 text-xs font-medium text-muted-foreground">
          <AustriaChip className="h-3 w-4" />
          {t("hero.kicker")}
        </p>

        <h1 className="text-4xl font-semibold tracking-tighter text-balance sm:text-6xl md:text-7xl">
          <span className="block text-muted-foreground">{t("hero.titleLine1")}</span>
          <span className="block">{t("hero.titleLine2")}</span>
        </h1>

        <p className="max-w-xl text-lg text-pretty text-muted-foreground">
          {t("hero.lead", { total })}
        </p>

        <HeroFigure totalMio={view.officialTotalMio} />

        <div className="flex flex-col items-center gap-3">
          <Button
            render={<a href="#rechner" />}
            nativeButton={false}
            size="lg"
            className="h-12 rounded-full px-8 text-base"
          >
            {t("hero.cta")}
          </Button>
          <p className="text-xs text-muted-foreground">{t("hero.sourceNote")}</p>
        </div>

        <a
          href="#konzept"
          className="mt-4 flex flex-col items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-foreground"
        >
          {t("hero.scrollHint")}
          <ChevronDown
            aria-hidden
            className="size-4 animate-bounce motion-reduce:animate-none"
          />
        </a>
      </div>
    </section>
  );
}
