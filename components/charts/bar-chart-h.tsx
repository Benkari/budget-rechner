"use client";

import { cn } from "@/lib/utils";

const EMPHASIS = "#2a78d6";
const AGGREGATE = "#52514e";
const DE_EMPHASIS = "#d8d6cf";

export interface HBarRow {
  id: string;
  label: string;
  flag?: string;
  value: number;
  /** Value at the tip (always visible). */
  display: string;
  /** Extra context for the tooltip, e.g. the other unit. */
  secondary?: string;
  /** The one row the story is about (emphasis form). */
  emphasis?: boolean;
  /** Reference aggregate (EU-27): dark gray, visually set apart. */
  aggregate?: boolean;
}

/**
 * Ranked horizontal bars in the emphasis form: one highlighted entity,
 * the rest in the de-emphasis gray, aggregates in dark gray. Values are
 * direct-labeled in a fixed column, so nothing is gated behind hover.
 */
export function BarChartH({ rows, ariaLabel }: { rows: HBarRow[]; ariaLabel: string }) {
  const max = Math.max(...rows.map((row) => row.value));

  return (
    <ul aria-label={ariaLabel} className="flex flex-col gap-[7px]">
      {rows.map((row) => {
        const pct = max === 0 ? 0 : (row.value / max) * 100;
        const fill = row.emphasis ? EMPHASIS : row.aggregate ? AGGREGATE : DE_EMPHASIS;
        return (
          <li key={row.id} className="group relative flex items-center gap-3">
            <span
              className={cn(
                "w-[7.5rem] shrink-0 truncate text-right text-[13px] sm:w-36",
                row.emphasis ? "font-semibold" : "text-muted-foreground",
                row.aggregate && "italic",
              )}
            >
              {row.flag && (
                <span aria-hidden className="mr-1.5">
                  {row.flag}
                </span>
              )}
              {row.label}
            </span>
            <span className="relative h-5 min-w-0 flex-1">
              <span
                className="absolute inset-y-0 left-0 rounded-r-[4px] transition-[width] duration-500 ease-out group-hover:brightness-95 motion-reduce:transition-none"
                style={{ width: `${pct}%`, background: fill }}
              />
            </span>
            <span
              className={cn(
                "w-[4.5rem] shrink-0 text-[13px] tabular-nums",
                row.emphasis ? "font-semibold" : "text-muted-foreground",
              )}
            >
              {row.display}
            </span>
            {row.secondary && (
              <span
                role="tooltip"
                className="pointer-events-none absolute bottom-full left-36 z-20 mb-1.5 w-max max-w-[16rem] rounded-lg bg-[#0b0b0b] px-3 py-1.5 text-xs text-white opacity-0 shadow-lg transition-opacity duration-150 group-hover:opacity-100"
              >
                <span className="font-semibold tabular-nums">{row.display}</span>
                <span className="text-white/60"> · {row.secondary}</span>
              </span>
            )}
          </li>
        );
      })}
    </ul>
  );
}
