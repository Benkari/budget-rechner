"use client";

import { useLocale, useTranslations } from "next-intl";
import { CountUp } from "@/components/count-up";
import { Reveal } from "@/components/reveal";
import { formatStat, type StatFormat } from "@/components/stat-tile";

export interface FunFact {
  /** Copy lives at facts.items.{id}.label / .note in the messages. */
  id: string;
  emoji: string;
  value: number;
  format: StatFormat;
  /** Optional secondary number interpolated into the note as {extra}. */
  extra?: { value: number; format: StatFormat };
}

/**
 * Playful stat cards: one big computed number each, context copy around
 * it. The numbers are plain arithmetic on the published figures
 * (lib/facts), so fun never means made-up.
 */
export function FunFacts({ facts }: { facts: FunFact[] }) {
  const t = useTranslations("facts");
  const locale = useLocale();

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {facts.map((fact, index) => (
        <Reveal key={fact.id} delay={index * 0.05}>
          <div className="flex h-full flex-col gap-3 rounded-2xl border border-border bg-card p-5">
            <span
              aria-hidden
              className="flex size-10 items-center justify-center rounded-full bg-secondary text-xl"
            >
              {fact.emoji}
            </span>
            <p className="text-[1.7rem] leading-tight font-semibold tracking-tight">
              <CountUp
                value={fact.value}
                format={(v) => formatStat(v, fact.format, locale)}
              />
            </p>
            <div>
              <p className="text-sm font-medium">{t(`items.${fact.id}.label`)}</p>
              <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">
                {t(`items.${fact.id}.note`, {
                  extra: fact.extra ? formatStat(fact.extra.value, fact.extra.format, locale) : "",
                })}
              </p>
            </div>
          </div>
        </Reveal>
      ))}
    </div>
  );
}
