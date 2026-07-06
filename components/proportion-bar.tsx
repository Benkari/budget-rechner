"use client";

import { useLocale, useTranslations } from "next-intl";
import type { CategoryAllocation, CategoryId } from "@/lib/budget/types";
import { formatCurrency, formatShare } from "@/lib/calculations";
import { cn } from "@/lib/utils";

/** De-emphasis track for the highlight form — deliberately not a series hue. */
const TRACK_FILL = "#eae8e2";
const SURFACE_LIGHT = "#fcfcfb";
const INK = "#0b0b0b";

interface ProportionBarProps {
  allocations: CategoryAllocation[];
  /** Highlight one category, gray the rest (emphasis form). */
  emphasisId?: CategoryId;
  size?: "sm" | "lg";
  /** Direct-label wide segments with their share. Legend/table carry the rest. */
  labeled?: boolean;
  /** Tooltip amount formatting; defaults to salary euros. */
  formatAmount?: (amount: number) => string;
  /** Segment aria label; defaults to the salary phrasing (a11y.segmentLabel). */
  segmentAria?: (args: { name: string; amount: string; share: string }) => string;
  className?: string;
}

export function ProportionBar({
  allocations,
  emphasisId,
  size = "lg",
  labeled = false,
  formatAmount,
  segmentAria,
  className,
}: ProportionBarProps) {
  const locale = useLocale();
  const t = useTranslations();

  return (
    <div
      className={cn(
        "flex w-full gap-[2px]",
        size === "lg" ? "h-6" : "h-3.5",
        className,
      )}
    >
      {allocations.map(({ category, amount, share }) => {
        const emphasized = !emphasisId || category.id === emphasisId;
        const name = t(`categories.${category.id}.name`);
        const amountLabel = formatAmount
          ? formatAmount(amount)
          : formatCurrency(amount, locale);
        const shareLabel = formatShare(share, locale);

        return (
          <div
            key={category.id}
            className="group relative min-w-[3px] first:rounded-l-[4px] last:rounded-r-[4px]"
            style={{
              flexGrow: share,
              flexBasis: 0,
              background: emphasized ? category.color : TRACK_FILL,
            }}
          >
            <button
              type="button"
              className="absolute inset-x-0 -inset-y-2 w-full cursor-default rounded-[4px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              aria-label={
                segmentAria
                  ? segmentAria({ name, amount: amountLabel, share: shareLabel })
                  : t("a11y.segmentLabel", {
                      name,
                      amount: amountLabel,
                      share: shareLabel,
                    })
              }
            />
            {labeled && share >= 0.08 && (
              <span
                aria-hidden
                className="pointer-events-none absolute inset-0 flex items-center justify-center text-[11px] leading-none font-semibold"
                style={{ color: category.labelInk === "light" ? SURFACE_LIGHT : INK }}
              >
                {formatShare(share, locale, 0)}
              </span>
            )}
            <div
              role="tooltip"
              className="pointer-events-none absolute bottom-full left-1/2 z-20 mb-2 w-max max-w-[min(15rem,72vw)] -translate-x-1/2 rounded-lg bg-[#0b0b0b] px-3 py-2 opacity-0 shadow-lg transition-opacity duration-150 group-first:left-0 group-first:translate-x-0 group-last:right-0 group-last:left-auto group-last:translate-x-0 group-focus-within:opacity-100 group-hover:opacity-100"
            >
              <p className="text-sm font-semibold text-white">{amountLabel}</p>
              <p className="mt-1 flex items-center gap-1.5 text-xs text-white/70">
                <span
                  aria-hidden
                  className="inline-block h-3 w-[3px] shrink-0 rounded-full"
                  style={{ background: category.color }}
                />
                {name} · {shareLabel}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
