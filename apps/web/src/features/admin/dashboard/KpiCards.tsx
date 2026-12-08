"use client";

import { useLocale, useTranslations } from "next-intl";
import type { ComponentType, ReactNode } from "react";
import { CountUp } from "@/components/ui/CountUp";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { BoxIcon, CashIcon, ClipboardIcon, HandshakeIcon, SparkleIcon, WalletIcon } from "@/components/ui/icons";
import { formatEgp } from "@/lib/format";
import { StatCard, type StatTone } from "../kit/StatCard";
import { changeDirection } from "./dashboard-rules";
import type { DashboardData } from "./dashboard-api";

function MiniSparkline({ values, color }: { values: readonly number[]; color: string }) {
  if (values.length < 2) return null;
  const recent = values.slice(-14);
  const max = Math.max(1, ...recent);
  const min = Math.min(0, ...recent);
  const span = Math.max(1, max - min);
  const points = recent
    .map((val, idx) => {
      const x = (idx / (recent.length - 1)) * 72;
      const y = 22 - ((val - min) / span) * 18;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");

  return (
    <svg width="72" height="24" viewBox="0 0 72 24" fill="none" aria-hidden="true" className="shrink-0 opacity-85">
      <polyline points={points} stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

type StatIcon = ComponentType<{ size?: number }>;

/** A headline figure that counts up, with a sparkline of the last two weeks when there is one. */
function Card({ label, amount, format, note, icon, tone, sparkline, sparkColor }: {
  label: string; amount: number; format: (value: number) => string; note: ReactNode; icon: StatIcon; tone: StatTone;
  sparkline?: readonly number[]; sparkColor?: string;
}) {
  return (
    <StatCard
      label={label} value={<CountUp value={amount} format={format} />} note={note} icon={icon} tone={tone}
      aside={sparkline && sparkColor ? <MiniSparkline values={sparkline} color={sparkColor} /> : null}
    />
  );
}

/** "▲ 12.5% vs the previous period" in green, "▼" in red, or nothing to compare with. */
function Change({ value }: { value: number | null }) {
  const t = useTranslations("admin.dashboard.kpi");
  const direction = changeDirection(value);
  if (direction === null || value === null) return <>{t("noComparison")}</>;
  const arrow = direction === "up" ? "▲" : direction === "down" ? "▼" : "•";
  return <StatusBadge tone={direction === "up" ? "success" : direction === "down" ? "danger" : "neutral"}>{t("change", { arrow, percent: Math.abs(value) })}</StatusBadge>;
}

/** The six headline numbers: period sales, net profit and orders (against the previous period), and the shop now. */
export function KpiCards({ data }: { data: DashboardData }) {
  const t = useTranslations("admin.dashboard.kpi");
  const locale = useLocale();
  const money = (amount: number) => formatEgp(amount, locale);
  const count = (amount: number) => String(amount);
  const { current, changes, snapshot, days } = data;
  const salesSeries = days.map((point) => point.grossSales);
  const profitSeries = days.map((point) => point.netItemProfit);

  return (
    <div className="reveal-kids grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
      <Card
        label={t("sales")} amount={current.grossSales} format={money} note={<Change value={changes.grossSales} />}
        icon={CashIcon} tone="orange" sparkline={salesSeries} sparkColor="var(--orange)"
      />
      <Card
        label={t("netProfit")} amount={current.netProfit} format={money} note={<Change value={changes.netProfit} />}
        icon={SparkleIcon} tone="success" sparkline={profitSeries} sparkColor="var(--success)"
      />
      <Card
        label={t("orders")} amount={current.orders} format={count} note={t("averageOrder", { amount: money(current.averageOrder) })}
        icon={ClipboardIcon} tone="violet"
      />
      <Card
        label={t("stockValue")} amount={snapshot.stockValueAtCost} format={money} note={t("atCost")}
        icon={BoxIcon} tone="warning"
      />
      <Card
        label={t("partnerDues")} amount={snapshot.partnerDues} format={money} note={t("partnerDuesNote")}
        icon={HandshakeIcon} tone="violet"
      />
      <Card
        label={t("cash")} amount={snapshot.cashAvailable} format={money} note={t("cashNote")}
        icon={WalletIcon} tone="success"
      />
    </div>
  );
}
