"use client";

import { Check, Copy, Share2, TriangleAlert } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { BreakdownTable } from "@/components/breakdown-table";
import { ProportionBar } from "@/components/proportion-bar";
import { Reveal } from "@/components/reveal";
import { useAllocations, useSalary } from "@/components/salary-context";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { BudgetView } from "@/lib/budget/types";
import {
  formatBillionsValue,
  formatCurrency,
  formatShare,
} from "@/lib/calculations";

export function Summary({ view }: { view: BudgetView }) {
  const t = useTranslations();
  const locale = useLocale();
  const { salary, period } = useSalary();
  const allocations = useAllocations(view);
  const [copied, setCopied] = useState(false);
  const resetTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (resetTimer.current) clearTimeout(resetTimer.current);
    };
  }, []);

  const buildShareText = () => {
    const lines = allocations.map(
      ({ category, amount }) =>
        `· ${formatCurrency(amount, locale, { maximumFractionDigits: 0 })} → ${t(`categories.${category.id}.name`)}`,
    );
    return [
      t("summary.shareIntro"),
      ...lines,
      t("summary.shareOutro", { url: window.location.href }),
    ].join("\n");
  };

  const markCopied = () => {
    setCopied(true);
    if (resetTimer.current) clearTimeout(resetTimer.current);
    resetTimer.current = setTimeout(() => setCopied(false), 2000);
  };

  const copyText = async () => {
    await navigator.clipboard.writeText(buildShareText());
    markCopied();
  };

  const shareText = async () => {
    const text = buildShareText();
    if (navigator.share) {
      try {
        await navigator.share({ text });
        return;
      } catch {
        // user dismissed the sheet or sharing failed — fall back to copying
      }
    }
    await navigator.clipboard.writeText(text);
    markCopied();
  };

  const totalLabel = t("units.billions", {
    value: formatBillionsValue(view.officialTotalMio, locale),
  });

  return (
    <section id="ergebnis" className="scroll-mt-20 px-4 pb-20 sm:pb-28">
      <div className="mx-auto max-w-3xl">
        <Reveal>
          <Card className="shadow-[0_1px_2px_rgba(11,11,11,0.04),0_20px_56px_-28px_rgba(11,11,11,0.2)]">
            <CardContent className="flex flex-col gap-7 p-6 sm:p-10">
              <div className="flex flex-col gap-2 text-center">
                <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
                  {t("summary.title")}
                </h2>
                <p className="text-sm text-pretty text-muted-foreground">
                  {t("summary.subtitle", {
                    salary: formatCurrency(salary, locale, { maximumFractionDigits: 0 }),
                    period,
                  })}
                </p>
              </div>

              <div className="flex flex-col gap-4">
                <p className="sr-only">{t("summary.barAria")}</p>
                <ProportionBar allocations={allocations} labeled />
                <ul className="grid gap-x-8 gap-y-1.5 sm:grid-cols-2">
                  {allocations.map(({ category, amount, share }) => (
                    <li
                      key={category.id}
                      className="flex items-center justify-between gap-3 border-b border-border/60 py-1.5 text-sm"
                    >
                      <span className="flex min-w-0 items-center gap-2">
                        <span
                          aria-hidden
                          className="size-2.5 shrink-0 rounded-full"
                          style={{ background: category.color }}
                        />
                        <span className="truncate">
                          {t(`categories.${category.id}.name`)}
                        </span>
                        <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
                          {formatShare(share, locale)}
                        </span>
                      </span>
                      <span className="font-medium whitespace-nowrap tabular-nums">
                        {formatCurrency(amount, locale, { maximumFractionDigits: 0 })}
                      </span>
                    </li>
                  ))}
                </ul>
                <p className="flex items-center justify-between text-sm font-semibold">
                  <span>{t("summary.totalRow")}</span>
                  <span className="tabular-nums">{formatCurrency(salary, locale)}</span>
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2.5">
                <Button onClick={shareText} className="rounded-full px-5">
                  <Share2 aria-hidden data-icon="inline-start" />
                  {t("summary.share")}
                </Button>
                <Button
                  variant="outline"
                  onClick={copyText}
                  className="rounded-full px-5"
                >
                  {copied ? (
                    <Check aria-hidden data-icon="inline-start" />
                  ) : (
                    <Copy aria-hidden data-icon="inline-start" />
                  )}
                  {copied ? t("summary.copied") : t("summary.copy")}
                </Button>
              </div>

              <p className="text-center text-sm text-muted-foreground">
                {t("summary.compareNote", { total: totalLabel })}
              </p>

              <div className="flex items-start gap-3 rounded-xl border border-[#eda100]/40 bg-[#eda100]/8 px-4 py-3.5">
                <TriangleAlert aria-hidden className="mt-0.5 size-4 shrink-0 text-[#8a5d00]" />
                <div className="text-sm leading-relaxed">
                  <p className="font-semibold">{t("summary.disclaimerTitle")}</p>
                  <p className="mt-1 text-foreground/75">{t("summary.disclaimerBody")}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </Reveal>

        <Reveal delay={0.08}>
          <BreakdownTable view={view} allocations={allocations} />
        </Reveal>
      </div>
    </section>
  );
}
