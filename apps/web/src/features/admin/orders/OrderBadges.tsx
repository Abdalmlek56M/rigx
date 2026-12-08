"use client";

import { useTranslations } from "next-intl";
import { StatusBadge } from "@/components/ui/StatusBadge";
import type { StatusTone } from "@/components/ui/status-badge-rules";
import { ORDER_STATUSES, orderStatusKey, paymentStatusKey, type OrderStatus, type PaymentStatus } from "./order-rules";

const STATUS_TONES: Record<OrderStatus, StatusTone> = {
  New: "warning",
  Confirmed: "info",
  Preparing: "info",
  Shipped: "info",
  Delivered: "success",
  Completed: "success",
  Cancelled: "danger"
};

const PAYMENT_TONES: Record<PaymentStatus, StatusTone> = { Unpaid: "neutral", PendingVerification: "warning", Paid: "success", Refunded: "neutral", Waived: "neutral" };

export function OrderStatusBadge({ status }: { status: string }) {
  const t = useTranslations("admin.orders.statuses");
  const key = orderStatusKey(status);
  return <StatusBadge tone={STATUS_TONES[key]}>{t(key)}</StatusBadge>;
}

export function PaymentStatusBadge({ status }: { status: string }) {
  const t = useTranslations("admin.orders.paymentStatuses");
  const key = paymentStatusKey(status);
  return <StatusBadge tone={PAYMENT_TONES[key]}>{t(key)}</StatusBadge>;
}

/** The status filter as a segmented control (All + every status). */
export function OrderTabs({ active, counts, onChange }: { active: string; counts: Partial<Record<OrderStatus, number>>; onChange: (status: string) => void }) {
  const t = useTranslations("admin.orders");
  const tabs: ("" | OrderStatus)[] = ["", ...ORDER_STATUSES];
  return (
    <div role="group" aria-label={t("tabsLabel")} className="flex max-w-full flex-wrap gap-1.5 rounded-card border border-line bg-surface p-1.5 shadow-soft">
      {tabs.map((status) => {
        const current = active === status;
        const count = status ? counts[status] : undefined;
        const tone = current ? "bg-white/20 text-on-carbon" : status === "New" ? "bg-flame text-white" : "bg-sunken text-ink";
        return (
          <button
            key={status || "all"} type="button" aria-pressed={current} onClick={() => onChange(status)}
            className={`flex h-9 items-center gap-2 whitespace-nowrap rounded-control px-3.5 text-[13px] transition-colors ${current ? "surface-strong font-bold shadow-soft" : "font-medium text-ink-muted hover:bg-paper hover:text-ink"}`}
          >
            {t(`statuses.${status || "All"}`)}
            {count ? <span className={`badge-pop flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 font-mono text-[11px] font-bold ${tone}`}>{count}</span> : null}
          </button>
        );
      })}
    </div>
  );
}
