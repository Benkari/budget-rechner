"use client";

import { cn } from "@/lib/utils";

export interface LegendItem {
  label: string;
  color: string;
  /** Mirror the mark: "line" for lines, "rect" for bars/areas, "dot" for points. */
  kind?: "line" | "rect" | "dot";
}

export function ChartLegend({
  items,
  className,
}: {
  items: LegendItem[];
  className?: string;
}) {
  return (
    <ul className={cn("flex flex-wrap items-center gap-x-4 gap-y-1.5", className)}>
      {items.map((item) => (
        <li
          key={item.label}
          className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground"
        >
          <span
            aria-hidden
            className={cn(
              "inline-block shrink-0",
              item.kind === "rect" && "h-2.5 w-2.5 rounded-[3px]",
              item.kind === "dot" && "h-2.5 w-2.5 rounded-full",
              (item.kind === "line" || !item.kind) && "h-[3px] w-4 rounded-full",
            )}
            style={{ background: item.color }}
          />
          {item.label}
        </li>
      ))}
    </ul>
  );
}
