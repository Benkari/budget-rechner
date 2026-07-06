"use client";

const SURFACE = "#fcfcfb";
const CONNECTOR = "#e1e0d9";

export interface DumbbellRow {
  id: string;
  label: string;
  a: number;
  b: number;
  displayA: string;
  displayB: string;
}

/**
 * Two entities compared item by item: a dot per entity, a hairline
 * connector between them. Values live in the hover tooltip and the
 * table-view twin the caller renders alongside.
 */
export function Dumbbell({
  rows,
  colorA,
  colorB,
  labelA,
  labelB,
  max,
  ariaLabel,
}: {
  rows: DumbbellRow[];
  colorA: string;
  colorB: string;
  labelA: string;
  labelB: string;
  max?: number;
  ariaLabel: string;
}) {
  const domainMax = max ?? Math.max(...rows.flatMap((row) => [row.a, row.b])) * 1.12;
  const pos = (value: number) => `${(value / domainMax) * 100}%`;

  return (
    <ul aria-label={ariaLabel} className="flex flex-col">
      {rows.map((row) => (
        <li
          key={row.id}
          className="group relative flex items-center gap-3 border-b border-border/40 py-2.5 last:border-b-0"
        >
          <span className="w-[8.5rem] shrink-0 text-[13px] text-muted-foreground sm:w-44">
            {row.label}
          </span>
          <span className="relative h-6 min-w-0 flex-1">
            <span
              aria-hidden
              className="absolute top-1/2 h-[2px] -translate-y-1/2 rounded-full"
              style={{
                left: pos(Math.min(row.a, row.b)),
                width: `calc(${((Math.abs(row.a - row.b) / domainMax) * 100).toFixed(2)}% )`,
                background: CONNECTOR,
              }}
            />
            {[
              { value: row.a, color: colorA },
              { value: row.b, color: colorB },
            ].map((dot, index) => (
              <span
                key={index}
                aria-hidden
                className="absolute top-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full transition-[left] duration-500 ease-out motion-reduce:transition-none"
                style={{
                  left: pos(dot.value),
                  background: dot.color,
                  boxShadow: `0 0 0 2px ${SURFACE}`,
                }}
              />
            ))}
          </span>
          <span className="sr-only">
            {labelA}: {row.displayA}, {labelB}: {row.displayB}
          </span>
          <span
            role="tooltip"
            className="pointer-events-none absolute bottom-full left-44 z-20 mb-1 w-max rounded-lg bg-[#0b0b0b] px-3 py-2 opacity-0 shadow-lg transition-opacity duration-150 group-hover:opacity-100"
          >
            {[
              { label: labelA, display: row.displayA, color: colorA },
              { label: labelB, display: row.displayB, color: colorB },
            ].map((entry) => (
              <span key={entry.label} className="flex items-center gap-1.5 text-xs">
                <span
                  aria-hidden
                  className="inline-block size-2 shrink-0 rounded-full"
                  style={{ background: entry.color }}
                />
                <span className="font-semibold text-white tabular-nums">{entry.display}</span>
                <span className="text-white/60">{entry.label}</span>
              </span>
            ))}
          </span>
        </li>
      ))}
    </ul>
  );
}
