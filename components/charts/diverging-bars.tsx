"use client";

import { cn } from "@/lib/utils";

/** Warm/cool diverging pair from the validated palette; gray only at the midline. */
const MORE = "#2a78d6";
const LESS = "#eb6834";
const MIDLINE = "#c9c7c0";

export interface DivergingRow {
  id: string;
  label: string;
  /** Identity dot for the row (e.g. the category color). */
  dotColor?: string;
  value: number;
  display: string;
}

/**
 * Change vs a baseline: bars grow right (more) in the cool hue, left
 * (less) in the warm hue, from a shared gray midline. Every bar carries
 * its signed value at the tip.
 */
export function DivergingBars({ rows, ariaLabel }: { rows: DivergingRow[]; ariaLabel: string }) {
  const maxAbs = Math.max(...rows.map((row) => Math.abs(row.value)), 1e-9);
  // Reserve room on each side for the value label at the tip.
  const halfMax = 100;
  const scale = (value: number) => (Math.abs(value) / maxAbs) * halfMax * 0.62;

  return (
    <ul aria-label={ariaLabel} className="flex flex-col gap-[7px]">
      {rows.map((row) => {
        const positive = row.value >= 0;
        const widthPct = scale(row.value);
        return (
          <li key={row.id} className="flex items-center gap-3">
            <span className="flex w-[7.5rem] shrink-0 items-center justify-end gap-1.5 text-right text-[13px] text-muted-foreground sm:w-40">
              {row.dotColor && (
                <span
                  aria-hidden
                  className="size-2 shrink-0 rounded-full"
                  style={{ background: row.dotColor }}
                />
              )}
              <span className="truncate">{row.label}</span>
            </span>
            <span className="relative h-4 min-w-0 flex-1">
              <span
                aria-hidden
                className="absolute inset-y-[-3px] left-1/2 w-px"
                style={{ background: MIDLINE }}
              />
              <span
                className="absolute inset-y-0 transition-[width] duration-500 ease-out motion-reduce:transition-none"
                style={{
                  left: positive ? "50%" : undefined,
                  right: positive ? undefined : "50%",
                  width: `${widthPct / 2}%`,
                  background: positive ? MORE : LESS,
                  borderRadius: positive ? "0 4px 4px 0" : "4px 0 0 4px",
                }}
              />
              <span
                className={cn(
                  "absolute top-1/2 -translate-y-1/2 text-xs font-medium whitespace-nowrap tabular-nums",
                )}
                style={{
                  left: positive ? `calc(50% + ${widthPct / 2}% + 6px)` : undefined,
                  right: positive ? undefined : `calc(50% + ${widthPct / 2}% + 6px)`,
                }}
              >
                {row.display}
              </span>
            </span>
          </li>
        );
      })}
    </ul>
  );
}
