"use client";

import { useLocale, useTranslations } from "next-intl";
import { CountUp } from "@/components/count-up";
import { formatBillionsValue } from "@/lib/calculations";

export function HeroFigure({ totalMio }: { totalMio: number }) {
  const locale = useLocale();
  const t = useTranslations();

  return (
    <div className="mx-auto w-full max-w-md rounded-2xl border border-border bg-card px-8 py-7 shadow-[0_1px_2px_rgba(11,11,11,0.04),0_12px_32px_-16px_rgba(11,11,11,0.12)]">
      <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
        {t("hero.totalLabel")}
      </p>
      <p
        aria-label={t("a11y.heroFigure")}
        className="mt-2 text-5xl font-semibold tracking-tight sm:text-6xl"
      >
        <CountUp
          value={totalMio}
          duration={1.8}
          format={(v) => t("units.billions", { value: formatBillionsValue(v, locale) })}
        />
      </p>
    </div>
  );
}
