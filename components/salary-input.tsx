"use client";

import { Lock } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { useSalary, type SalaryPeriod } from "@/components/salary-context";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatCurrency } from "@/lib/calculations";

const SLIDER = {
  monthly: { min: 250, max: 10_000, step: 50 },
  yearly: { min: 3_500, max: 140_000, step: 500 },
} as const;

const PRESETS = {
  monthly: [1_500, 2_500, 4_000],
  yearly: [21_000, 35_000, 56_000],
} as const;

export function SalaryInput() {
  const t = useTranslations("input");
  const locale = useLocale();
  const { salary, period, setSalary, switchPeriod } = useSalary();
  // While the field has focus the user's raw text wins; otherwise the input
  // mirrors the canonical salary (slider, presets, period switches).
  const [draft, setDraft] = useState<string | null>(null);
  const inputValue = draft ?? (salary === 0 ? "" : String(salary));

  const range = SLIDER[period];
  const sliderValue = Math.min(range.max, Math.max(range.min, salary));

  return (
    <section id="rechner" className="scroll-mt-20 px-4 py-16 sm:py-24">
      <Card className="mx-auto max-w-2xl shadow-[0_1px_2px_rgba(11,11,11,0.04),0_16px_48px_-24px_rgba(11,11,11,0.18)]">
        <CardContent className="flex flex-col gap-6 p-6 sm:p-10">
          <div className="flex flex-col gap-1.5 text-center">
            <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              {t("title")}
            </h2>
            <p className="text-sm text-muted-foreground">{t("hint")}</p>
          </div>

          <Tabs
            value={period}
            onValueChange={(value) => switchPeriod(value as SalaryPeriod)}
            className="items-center"
          >
            <TabsList aria-label={t("periodAria")} className="h-9">
              <TabsTrigger value="monthly" className="px-4">
                {t("monthly")}
              </TabsTrigger>
              <TabsTrigger value="yearly" className="px-4">
                {t("yearly")}
              </TabsTrigger>
            </TabsList>
          </Tabs>

          <div className="flex flex-col gap-5">
            <label className="sr-only" htmlFor="salary-input">
              {t("amountLabel")}
            </label>
            <div className="relative mx-auto w-full max-w-xs">
              <Input
                id="salary-input"
                type="number"
                inputMode="decimal"
                min={0}
                step={range.step}
                value={inputValue}
                aria-label={t("inputAria")}
                onFocus={() => setDraft(inputValue)}
                onBlur={() => setDraft(null)}
                onChange={(event) => {
                  setDraft(event.target.value);
                  const parsed = Number(event.target.value);
                  setSalary(Number.isFinite(parsed) ? parsed : 0);
                }}
                className="h-14 [appearance:textfield] pr-10 text-center !text-2xl font-semibold tracking-tight [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
              />
              <span
                aria-hidden
                className="absolute top-1/2 right-4 -translate-y-1/2 text-lg font-medium text-muted-foreground"
              >
                €
              </span>
            </div>

            <Slider
              aria-label={t("sliderAria")}
              value={sliderValue}
              min={range.min}
              max={range.max}
              step={range.step}
              onValueChange={(value) =>
                setSalary(Array.isArray(value) ? value[0] : value)
              }
            />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>{formatCurrency(range.min, locale, { maximumFractionDigits: 0 })}</span>
              <span>{formatCurrency(range.max, locale, { maximumFractionDigits: 0 })}</span>
            </div>
          </div>

          <div className="flex flex-col items-center gap-2.5">
            <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
              {t("presetsLabel")}
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              {PRESETS[period].map((preset) => (
                <Button
                  key={preset}
                  variant={salary === preset ? "default" : "outline"}
                  size="sm"
                  className="rounded-full"
                  onClick={() => setSalary(preset)}
                >
                  {formatCurrency(preset, locale, { maximumFractionDigits: 0 })}
                </Button>
              ))}
            </div>
          </div>

          <div className="flex flex-col items-center gap-1.5 border-t border-border pt-5 text-center">
            <p className="text-xs text-muted-foreground">{t("conversionNote")}</p>
            <p className="flex items-center gap-1.5 text-xs font-medium text-foreground/70">
              <Lock aria-hidden className="size-3.5" />
              {t("privacy")}
            </p>
          </div>
        </CardContent>
      </Card>
    </section>
  );
}
