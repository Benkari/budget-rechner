"use client";

import { useTranslations } from "next-intl";
import { useId, useState } from "react";
import { Button } from "@/components/ui/button";

export interface ChartTableRow {
  label: string;
  color?: string;
  values: string[];
}

/**
 * The table-view twin every chart ships with: same numbers, no color
 * required to read them. Collapsed by default behind a ghost toggle.
 */
export function ChartTable({
  caption,
  columns,
  rows,
}: {
  caption: string;
  columns: string[];
  rows: ChartTableRow[];
}) {
  const t = useTranslations("charts");
  const [open, setOpen] = useState(false);
  const id = useId();

  return (
    <div className="mt-2">
      <Button
        variant="ghost"
        size="sm"
        className="text-muted-foreground"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-controls={id}
      >
        {open ? t("hideTable") : t("showTable")}
      </Button>
      {open && (
        <div
          id={id}
          className="mt-2 overflow-x-auto rounded-2xl border border-border bg-card"
        >
          <table className="w-full min-w-[480px] text-sm">
            <caption className="sr-only">{caption}</caption>
            <thead>
              <tr className="border-b border-border text-left text-xs tracking-wide text-muted-foreground uppercase">
                <th scope="col" className="px-4 py-2.5 font-medium" />
                {columns.map((column) => (
                  <th key={column} scope="col" className="px-3 py-2.5 text-right font-medium">
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.label} className="border-b border-border/60 last:border-b-0">
                  <th scope="row" className="px-4 py-2 text-left font-medium">
                    <span className="flex items-center gap-2">
                      {row.color && (
                        <span
                          aria-hidden
                          className="size-2.5 shrink-0 rounded-full"
                          style={{ background: row.color }}
                        />
                      )}
                      {row.label}
                    </span>
                  </th>
                  {row.values.map((value, index) => (
                    <td
                      key={`${columns[index]}-${index}`}
                      className="px-3 py-2 text-right whitespace-nowrap tabular-nums"
                    >
                      {value}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
