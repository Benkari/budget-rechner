"use client";

import { useMemo, useState } from "react";
import { useContainerWidth } from "./use-container-width";

const SURFACE = "#fcfcfb";
const GRID = "#eae8e2";
const AXIS_INK = "#52514e";
const CROSSHAIR = "#898781";

export interface LineSeries {
  id: string;
  label: string;
  color: string;
  /** Values aligned with `xs`; null = no data point. */
  values: (number | null)[];
  /** Context series (the emphasis form): thinner, behind, not end-dotted. */
  deEmphasis?: boolean;
}

interface LineChartProps {
  /** Shared x positions (years). */
  xs: number[];
  series: LineSeries[];
  /** Formats a value for tooltip and end labels. */
  formatValue: (value: number) => string;
  /** Formats y-axis ticks; defaults to formatValue. */
  formatTick?: (value: number) => string;
  /** Plot height in px, excluding the x-axis band. */
  height?: number;
  /** Wash under the line — only sensible for a single foreground series. */
  area?: boolean;
  /** Include 0 in the y domain instead of zooming to the data. */
  fromZero?: boolean;
  /** Direct labels at the line ends (with collision handling + leaders). */
  endLabels?: boolean;
  /** Vertical milestone markers, e.g. crisis years. */
  markers?: { x: number; label: string }[];
  ariaLabel: string;
}

/** Clean tick steps: 1/2/2.5/5 × 10^n covering the domain with ~4 lines. */
function niceTicks(min: number, max: number, count = 4): number[] {
  if (min === max) return [min];
  const span = max - min;
  const rawStep = span / count;
  const magnitude = 10 ** Math.floor(Math.log10(rawStep));
  const step =
    [1, 2, 2.5, 5, 10].map((m) => m * magnitude).find((s) => span / s <= count + 0.5) ??
    10 * magnitude;
  const start = Math.ceil(min / step) * step;
  const ticks: number[] = [];
  for (let v = start; v <= max + step * 0.01; v += step) {
    ticks.push(Math.round(v * 1e6) / 1e6);
  }
  return ticks;
}

/** Nudge end labels apart (top-down greedy) so they never overlap. */
function resolveLabelYs(desired: number[], minGap: number, top: number, bottom: number) {
  const order = desired
    .map((y, index) => ({ y, index }))
    .sort((a, b) => a.y - b.y);
  const placed: number[] = [];
  for (const [i, item] of order.entries()) {
    const min = i === 0 ? top : placed[i - 1] + minGap;
    placed.push(Math.max(item.y, min));
  }
  // If we ran past the bottom, push the block back up.
  const overflow = placed[placed.length - 1] - bottom;
  if (overflow > 0) {
    for (let i = placed.length - 1; i >= 0; i--) {
      const max = i === placed.length - 1 ? bottom : placed[i + 1] - minGap;
      placed[i] = Math.min(placed[i], max);
    }
  }
  const result = new Array<number>(desired.length);
  order.forEach((item, i) => {
    result[item.index] = placed[i];
  });
  return result;
}

export function LineChart({
  xs,
  series,
  formatValue,
  formatTick = formatValue,
  height = 280,
  area = false,
  fromZero = false,
  endLabels = false,
  markers = [],
  ariaLabel,
}: LineChartProps) {
  const { ref, width } = useContainerWidth<HTMLDivElement>();
  const [hover, setHover] = useState<number | null>(null);

  // On narrow containers the label column would crowd the plot; the
  // legend + tooltip + table twin carry identity there instead.
  const showEndLabels = endLabels && width >= 560;

  const margin = {
    top: markers.length > 0 ? 26 : 14,
    right: showEndLabels ? Math.min(160, Math.max(120, width * 0.24)) : 16,
    bottom: 26,
    left: 46,
  };
  const plotW = Math.max(80, width - margin.left - margin.right);
  const plotH = height - margin.top - margin.bottom;

  const { yMin, yMax, ticks } = useMemo(() => {
    const all = series.flatMap((s) => s.values.filter((v): v is number => v !== null));
    let lo = fromZero ? 0 : Math.min(...all);
    let hi = Math.max(...all);
    const pad = (hi - lo || Math.abs(hi) || 1) * 0.08;
    if (!fromZero) lo -= pad;
    hi += pad;
    return { yMin: lo, yMax: hi, ticks: niceTicks(lo, hi) };
  }, [series, fromZero]);

  const xPos = (index: number) =>
    margin.left + (xs.length === 1 ? plotW / 2 : (index / (xs.length - 1)) * plotW);
  const yPos = (value: number) =>
    margin.top + plotH - ((value - yMin) / (yMax - yMin)) * plotH;

  const xTickIndexes = useMemo(() => {
    if (xs.length <= 8) return xs.map((_, i) => i);
    const step = Math.ceil(xs.length / Math.floor(plotW / 64));
    const indexes = xs.map((_, i) => i).filter((i) => i % step === 0);
    if (indexes[indexes.length - 1] !== xs.length - 1) indexes.push(xs.length - 1);
    return indexes;
  }, [xs, plotW]);

  const paths = useMemo(
    () =>
      series.map((s) => {
        let d = "";
        s.values.forEach((v, i) => {
          if (v === null) return;
          d += `${d ? "L" : "M"}${xPos(i).toFixed(1)},${yPos(v).toFixed(1)}`;
        });
        return d;
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [series, width, yMin, yMax, height],
  );

  const ends = series.map((s) => {
    for (let i = s.values.length - 1; i >= 0; i--) {
      if (s.values[i] !== null) return { index: i, value: s.values[i] as number };
    }
    return null;
  });

  const labelYs = useMemo(() => {
    if (!showEndLabels) return [];
    const desired = ends.map((end) => (end ? yPos(end.value) : 0));
    return resolveLabelYs(desired, 30, margin.top + 10, margin.top + plotH - 4);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showEndLabels, series, width, yMin, yMax, height]);

  const pickIndex = (clientX: number, rect: DOMRect) => {
    const x = clientX - rect.left - margin.left;
    const ratio = Math.min(1, Math.max(0, x / plotW));
    return Math.round(ratio * (xs.length - 1));
  };

  const hoverRows =
    hover === null
      ? []
      : series
          .map((s) => ({ series: s, value: s.values[hover] }))
          .filter((row): row is { series: LineSeries; value: number } => row.value !== null)
          .sort((a, b) => b.value - a.value);

  const tooltipLeft =
    hover === null ? 0 : Math.min(Math.max(xPos(hover), margin.left + 70), width - 86);

  return (
    <div ref={ref} className="relative">
      <div
        role="img"
        aria-label={ariaLabel}
        tabIndex={0}
        className="touch-pan-y rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring/60"
        onPointerMove={(event) =>
          setHover(pickIndex(event.clientX, event.currentTarget.getBoundingClientRect()))
        }
        onPointerLeave={() => setHover(null)}
        onKeyDown={(event) => {
          if (event.key === "ArrowRight") {
            setHover((i) => Math.min(xs.length - 1, (i ?? -1) + 1));
            event.preventDefault();
          } else if (event.key === "ArrowLeft") {
            setHover((i) => Math.max(0, (i ?? xs.length) - 1));
            event.preventDefault();
          } else if (event.key === "Escape") {
            setHover(null);
          }
        }}
      >
        <svg width={width} height={height} className="block">
          {/* grid + y ticks */}
          {ticks.map((tick) => (
            <g key={tick}>
              <line
                x1={margin.left}
                x2={margin.left + plotW}
                y1={yPos(tick)}
                y2={yPos(tick)}
                stroke={GRID}
                strokeWidth={1}
              />
              <text
                x={margin.left - 8}
                y={yPos(tick) + 3.5}
                textAnchor="end"
                fontSize={11}
                fill={AXIS_INK}
                className="tabular-nums"
              >
                {formatTick(tick)}
              </text>
            </g>
          ))}

          {/* x ticks */}
          {xTickIndexes.map((index) => (
            <text
              key={xs[index]}
              x={xPos(index)}
              y={height - 8}
              textAnchor="middle"
              fontSize={11}
              fill={AXIS_INK}
              className="tabular-nums"
            >
              {xs[index]}
            </text>
          ))}

          {/* milestone markers */}
          {markers.map((marker) => {
            const index = xs.indexOf(marker.x);
            if (index === -1) return null;
            return (
              <g key={marker.x}>
                <line
                  x1={xPos(index)}
                  x2={xPos(index)}
                  y1={margin.top}
                  y2={margin.top + plotH}
                  stroke={GRID}
                  strokeWidth={1}
                />
                <text
                  x={xPos(index)}
                  y={margin.top - 8}
                  textAnchor="middle"
                  fontSize={10}
                  fill={AXIS_INK}
                >
                  {marker.label}
                </text>
              </g>
            );
          })}

          {/* area wash (single foreground series) */}
          {area &&
            series.map((s, si) =>
              s.deEmphasis || !paths[si] ? null : (
                <path
                  key={`area-${s.id}`}
                  d={`${paths[si]}L${xPos(s.values.length - 1).toFixed(1)},${(
                    margin.top + plotH
                  ).toFixed(1)}L${xPos(0).toFixed(1)},${(margin.top + plotH).toFixed(1)}Z`}
                  fill={s.color}
                  opacity={0.1}
                />
              ),
            )}

          {/* lines: context first, foreground on top */}
          {[...series.keys()]
            .sort((a, b) => Number(series[b].deEmphasis ?? 0) - Number(series[a].deEmphasis ?? 0))
            .map((si) => {
              const s = series[si];
              return (
                <path
                  key={s.id}
                  d={paths[si]}
                  fill="none"
                  stroke={s.color}
                  strokeWidth={2}
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />
              );
            })}

          {/* crosshair + hover dots */}
          {hover !== null && (
            <g>
              <line
                x1={xPos(hover)}
                x2={xPos(hover)}
                y1={margin.top}
                y2={margin.top + plotH}
                stroke={CROSSHAIR}
                strokeWidth={1}
              />
              {series.map((s) =>
                s.values[hover] === null ? null : (
                  <circle
                    key={s.id}
                    cx={xPos(hover)}
                    cy={yPos(s.values[hover] as number)}
                    r={4.5}
                    fill={s.color}
                    stroke={SURFACE}
                    strokeWidth={2}
                  />
                ),
              )}
            </g>
          )}

          {/* end dots + direct labels with leader lines */}
          {showEndLabels &&
            series.map((s, si) => {
              const end = ends[si];
              if (!end) return null;
              const endX = xPos(end.index);
              const endY = yPos(end.value);
              const labelY = labelYs[si] ?? endY;
              const shifted = Math.abs(labelY - endY) > 5;
              return (
                <g key={`end-${s.id}`}>
                  <circle cx={endX} cy={endY} r={4.5} fill={s.color} stroke={SURFACE} strokeWidth={2} />
                  {shifted && (
                    <line
                      x1={endX + 6}
                      y1={endY}
                      x2={endX + 14}
                      y2={labelY}
                      stroke={GRID}
                      strokeWidth={1}
                    />
                  )}
                  <text x={endX + 17} y={labelY - 2} fontSize={11} fill="#0b0b0b" fontWeight={600} className="tabular-nums">
                    {formatValue(end.value)}
                  </text>
                  <text x={endX + 17} y={labelY + 10} fontSize={10} fill={AXIS_INK}>
                    {s.label}
                  </text>
                </g>
              );
            })}
        </svg>
      </div>

      {/* tooltip: one readout, every series at the hovered x */}
      {hover !== null && hoverRows.length > 0 && (
        <div
          role="tooltip"
          className="pointer-events-none absolute z-20 w-max max-w-[16rem] -translate-x-1/2 rounded-lg bg-[#0b0b0b] px-3 py-2 shadow-lg"
          style={{ left: tooltipLeft, top: Math.max(0, margin.top - 8) }}
        >
          <p className="text-xs font-semibold text-white/90 tabular-nums">{xs[hover]}</p>
          {hoverRows.map(({ series: s, value }) => (
            <p key={s.id} className="mt-1 flex items-center gap-1.5 text-xs">
              <span
                aria-hidden
                className="inline-block h-[3px] w-3 shrink-0 rounded-full"
                style={{ background: s.color }}
              />
              <span className="font-semibold text-white tabular-nums">{formatValue(value)}</span>
              <span className="text-white/60">{s.label}</span>
            </p>
          ))}
        </div>
      )}
    </div>
  );
}
