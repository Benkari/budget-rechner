"use client";

import { useLocale } from "next-intl";
import { CountUp } from "@/components/count-up";
import { formatCurrency } from "@/lib/calculations";
import { cn } from "@/lib/utils";

const LOCALE_TAGS: Record<string, string> = { de: "de-AT", en: "en-IE" };

/**
 * Serializable formatting instruction — client components can't receive
 * functions from the server, so tiles pick their formatter by name.
 */
export type StatFormat =
  | "eur0"
  | "eurPrecise"
  | "bnEur"
  | "mioEur"
  | "pctGdp"
  | "int"
  | "multiple"
  | "km"
  | "tonnes";

export function formatStat(value: number, format: StatFormat, locale: string): string {
  const tag = LOCALE_TAGS[locale] ?? locale;
  const oneDecimal = new Intl.NumberFormat(tag, {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });
  switch (format) {
    case "eur0":
      return formatCurrency(value, locale, { maximumFractionDigits: 0 });
    case "eurPrecise":
      return formatCurrency(value, locale);
    case "bnEur":
      return `${oneDecimal.format(value)} ${locale === "de" ? "Mrd. €" : "bn €"}`;
    case "mioEur":
      return `${oneDecimal.format(value)} ${locale === "de" ? "Mio. €" : "m €"}`;
    case "pctGdp":
      return `${oneDecimal.format(value)} %`;
    case "int":
      return new Intl.NumberFormat(tag, { maximumFractionDigits: 0 }).format(value);
    case "multiple":
      return `${new Intl.NumberFormat(tag, { maximumFractionDigits: 1 }).format(value)}×`;
    case "km":
      return `${new Intl.NumberFormat(tag, { maximumFractionDigits: 0 }).format(value)} km`;
    case "tonnes":
      return `${new Intl.NumberFormat(tag, { maximumFractionDigits: 0 }).format(value)} t`;
  }
}

export interface StatTileData {
  id: string;
  label: string;
  value: number;
  format: StatFormat;
  sub?: string;
}

export function StatTile({ tile, className }: { tile: StatTileData; className?: string }) {
  const locale = useLocale();
  return (
    <div className={cn("rounded-2xl border border-border bg-card p-5", className)}>
      <p className="text-sm text-muted-foreground">{tile.label}</p>
      <p className="mt-1.5 text-3xl font-semibold tracking-tight">
        <CountUp value={tile.value} format={(v) => formatStat(v, tile.format, locale)} />
      </p>
      {tile.sub && <p className="mt-1.5 text-xs text-muted-foreground">{tile.sub}</p>}
    </div>
  );
}

export function StatTileRow({ tiles }: { tiles: StatTileData[] }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {tiles.map((tile) => (
        <StatTile key={tile.id} tile={tile} />
      ))}
    </div>
  );
}
