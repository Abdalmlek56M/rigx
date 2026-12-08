"use client";

import { useId, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { formatEgp } from "@/lib/format";
import { niceMax, weeklyPoints, type ChartPoint } from "./dashboard-rules";
import { Panel } from "./Panel";

const compact = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 });

function shortDate(date: string): string {
  return `${Number(date.slice(8, 10))}/${Number(date.slice(5, 7))}`;
}

/** Smooth Catmull-Rom -> cubic Bezier SVG path so curves look refined instead of jagged polylines. */
function smoothPath(coords: readonly { x: number; y: number }[]): string {
  if (coords.length === 0) return "";
  if (coords.length === 1) return `M ${coords[0]!.x} ${coords[0]!.y}`;
  let d = `M ${coords[0]!.x.toFixed(1)} ${coords[0]!.y.toFixed(1)}`;
  for (let i = 0; i < coords.length - 1; i++) {
    const p0 = coords[Math.max(0, i - 1)]!;
    const p1 = coords[i]!;
    const p2 = coords[i + 1]!;
    const p3 = coords[Math.min(coords.length - 1, i + 2)]!;
    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return d;
}

/**
 * Interactive SVG area & smooth spline chart for Sales and Profit over the last 30 days (daily or weekly),
 * with gradient fills, hover crosshair, rich floating tooltip, and a full screen-reader table.
 */
export function SalesChart({ days }: { days: readonly ChartPoint[] }) {
  const t = useTranslations("admin.dashboard.chart");
  const locale = useLocale();
  const gradientId = useId();
  const [weekly, setWeekly] = useState(false);
  const [hovered, setHovered] = useState<number | null>(null);
  const points = weekly ? weeklyPoints(days) : days;

  const top = niceMax(Math.max(0, ...points.map((point) => Math.max(point.grossSales, point.netItemProfit))));
  const bottom = -niceMax(-Math.min(0, ...points.map((point) => point.netItemProfit)));
  const range = Math.max(1, top - bottom);
  const ticks = top === 0 && bottom === 0 ? [0] : [top, ...(bottom < 0 ? [0, bottom] : [top / 2, 0])];
  const labelEvery = Math.max(1, Math.ceil(points.length / 6));

  const W = 680;
  const H = 224;
  const padTop = 14;
  const padBot = 14;
  const plotH = H - padTop - padBot;
  const yOf = (value: number) => padTop + (1 - (value - bottom) / range) * plotH;
  const xOf = (index: number) => (points.length <= 1 ? W / 2 : (index / (points.length - 1)) * W);
  const zeroY = yOf(0);

  const salesCoords = points.map((p, i) => ({ x: xOf(i), y: yOf(p.grossSales) }));
  const profitCoords = points.map((p, i) => ({ x: xOf(i), y: yOf(p.netItemProfit) }));
  const salesLine = smoothPath(salesCoords);
  const profitLine = smoothPath(profitCoords);
  const salesArea = salesCoords.length > 0
    ? `${salesLine} L ${salesCoords[salesCoords.length - 1]!.x.toFixed(1)} ${zeroY.toFixed(1)} L ${salesCoords[0]!.x.toFixed(1)} ${zeroY.toFixed(1)} Z`
    : "";
  const profitArea = profitCoords.length > 0
    ? `${profitLine} L ${profitCoords[profitCoords.length - 1]!.x.toFixed(1)} ${zeroY.toFixed(1)} L ${profitCoords[0]!.x.toFixed(1)} ${zeroY.toFixed(1)} Z`
    : "";

  const totalSales = points.reduce((sum, p) => sum + p.grossSales, 0);
  const totalProfit = points.reduce((sum, p) => sum + p.netItemProfit, 0);
  const activePoint = hovered !== null ? points[hovered] ?? null : null;

  const toggle = (
    <div role="group" aria-label={t("granularity")} className="inline-flex gap-1 rounded-full border border-line bg-paper p-1">
      {[false, true].map((value) => (
        <button
          key={String(value)} type="button" aria-pressed={weekly === value}
          onClick={() => { setWeekly(value); setHovered(null); }}
          className={`h-7 rounded-full px-3.5 text-xs transition-colors ${weekly === value ? "bg-carbon font-bold text-on-carbon shadow-soft" : "font-medium text-ink-muted hover:text-ink"}`}
        >
          {value ? t("weekly") : t("daily")}
        </button>
      ))}
    </div>
  );

  return (
    <Panel title={t("title")} action={toggle}>
      <div aria-hidden="true" className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2.5 text-xs">
          <span className="inline-flex items-center gap-2 rounded-full border border-line bg-paper px-3 py-1">
            <span className="h-2.5 w-2.5 rounded-full bg-[#4f7dff]" />
            <span className="text-ink-muted">{t("sales")}:</span>
            <b className="tabular-nums text-ink">{formatEgp(totalSales, locale)}</b>
          </span>
          <span className="inline-flex items-center gap-2 rounded-full border border-orange/30 bg-orange-soft px-3 py-1">
            <span className="h-2.5 w-2.5 rounded-full bg-orange" />
            <span className="text-ink-muted">{t("profit")}:</span>
            <b className="tabular-nums text-orange-text">{formatEgp(totalProfit, locale)}</b>
          </span>
        </div>
      </div>

      <div aria-hidden="true" className="flex gap-2.5 pt-1" dir="ltr">
        <div className="relative w-11 shrink-0 font-mono text-[11px] text-ink-muted">
          {ticks.map((value) => (
            <span key={value} className="absolute right-0 -translate-y-1/2" style={{ top: `${(yOf(value) / H) * 100}%` }}>
              {compact.format(value)}
            </span>
          ))}
        </div>
        <div className="relative min-w-0 flex-1" onPointerLeave={() => setHovered(null)}>
          <svg viewBox={`0 0 ${W} ${H}`} className="block h-56 w-full overflow-visible">
            <defs>
              <linearGradient id={`${gradientId}-sales`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#4f7dff" stopOpacity="0.28" />
                <stop offset="100%" stopColor="#4f7dff" stopOpacity="0.0" />
              </linearGradient>
              <linearGradient id={`${gradientId}-profit`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#ff6a2b" stopOpacity="0.34" />
                <stop offset="100%" stopColor="#ff6a2b" stopOpacity="0.0" />
              </linearGradient>
            </defs>

            {ticks.map((value) => (
              <line
                key={value} x1={0} x2={W} y1={yOf(value)} y2={yOf(value)}
                stroke={value === 0 ? "var(--input-line)" : "var(--line)"}
                strokeDasharray={value === 0 ? undefined : "4 4"}
              />
            ))}

            {salesArea ? <path d={salesArea} fill={`url(#${gradientId}-sales)`} /> : null}
            {profitArea ? <path d={profitArea} fill={`url(#${gradientId}-profit)`} /> : null}
            {salesLine ? <path d={salesLine} fill="none" stroke="#4f7dff" strokeWidth="2.5" strokeLinecap="round" /> : null}
            {profitLine ? <path d={profitLine} fill="none" stroke="var(--orange)" strokeWidth="2.5" strokeLinecap="round" /> : null}

            {hovered !== null && salesCoords[hovered] && profitCoords[hovered] ? (
              <g>
                <line x1={salesCoords[hovered]!.x} x2={salesCoords[hovered]!.x} y1={padTop} y2={H - padBot} stroke="var(--input-line)" strokeDasharray="3 3" />
                <circle cx={salesCoords[hovered]!.x} cy={salesCoords[hovered]!.y} r="4.5" fill="#4f7dff" stroke="var(--surface)" strokeWidth="2" />
                <circle cx={profitCoords[hovered]!.x} cy={profitCoords[hovered]!.y} r="4.5" fill="var(--orange)" stroke="var(--surface)" strokeWidth="2" />
              </g>
            ) : null}

            {points.map((point, index) => {
              const stepW = points.length > 1 ? W / points.length : W;
              const startX = points.length > 1 ? (index / points.length) * W : 0;
              return (
                <rect
                  key={point.date} x={startX} y={0} width={stepW} height={H}
                  fill="transparent" className="cursor-crosshair"
                  onPointerEnter={() => setHovered(index)}
                />
              );
            })}
          </svg>

          {activePoint && hovered !== null ? (
            <div
              dir={locale === "ar" ? "rtl" : "ltr"}
              style={{ left: `${Math.min(86, Math.max(14, (xOf(hovered) / W) * 100))}%` }}
              className="pointer-events-none absolute top-1 z-10 -translate-x-1/2 whitespace-nowrap rounded-card border border-white/12 bg-chrome px-3 py-2 text-xs text-on-carbon shadow-lift"
            >
              <b className="mb-1 block font-mono text-[11px] text-[#ff9566]">{shortDate(activePoint.date)}</b>
              <div className="flex items-center justify-between gap-3">
                <span className="text-[#c7cdd8]">{t("sales")}:</span>
                <b className="tabular-nums">{formatEgp(activePoint.grossSales, locale)}</b>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-[#c7cdd8]">{t("profit")}:</span>
                <b className="tabular-nums text-[#5ee6a0]">{formatEgp(activePoint.netItemProfit, locale)}</b>
              </div>
            </div>
          ) : null}

          <div className="flex pt-1 font-mono text-[11px] text-ink-muted">
            {points.map((point, index) => (
              <span key={point.date} className="flex-1 text-center">{index % labelEvery === 0 ? shortDate(point.date) : ""}</span>
            ))}
          </div>
        </div>
      </div>

      <table className="sr-only">
        <caption>{t("title")}</caption>
        <thead><tr><th scope="col">{t("date")}</th><th scope="col">{t("sales")}</th><th scope="col">{t("profit")}</th></tr></thead>
        <tbody>
          {points.map((point) => (
            <tr key={point.date}><td>{shortDate(point.date)}</td><td>{formatEgp(point.grossSales, locale)}</td><td>{formatEgp(point.netItemProfit, locale)}</td></tr>
          ))}
        </tbody>
      </table>
    </Panel>
  );
}
