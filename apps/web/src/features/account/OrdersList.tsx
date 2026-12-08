"use client";

import { useState } from "react";
import { BoxIcon, CheckIcon, CopyIcon, EyeIcon, TruckIcon } from "@/components/ui/icons";
import { useLocale, useTranslations } from "next-intl";
import { ButtonLink } from "@/components/ui/Button";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { orderTone } from "@/components/ui/status-badge-rules";
import { formatDate, formatEgp } from "@/lib/format";
import { orderStatusKey } from "@/features/tracking/tracking-steps";
import { itemsPreview } from "./account-labels";
import { fetchOrders, type Order } from "./account-api";
import { CouponHistory } from "./CouponHistory";
import { OrderItemsAccordion } from "./OrderItemsAccordion";
import { EmptyState, LoadBoundary } from "./LoadBoundary";
import { OrderProgress } from "./OrderProgress";
import { useLoad } from "@/lib/hooks/use-load";

const PREVIEW_ITEMS = 2;
type OrderFilter = "all" | "open" | "done";
const isDoneOrder = (status: string) => ["Delivered", "Completed", "Cancelled"].includes(status);

function OrderCard({ order }: { order: Order }) {
  const t = useTranslations("account.orders");
  const tStatus = useTranslations("orderStatus");
  const locale = useLocale();
  const [copied, setCopied] = useState(false);
  const { shown, more } = itemsPreview(order.items.map((item) => item.name), PREVIEW_ITEMS);
  const status = orderStatusKey(order.status);
  const count = order.items.reduce((sum, item) => sum + item.quantity, 0);

  function copyRef() {
    if (typeof navigator === "undefined" || !navigator.clipboard) return;
    void navigator.clipboard.writeText(order.reference);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  }

  return (
    <li className="flex min-w-0 flex-col overflow-hidden rounded-card border border-line bg-surface shadow-soft transition-colors hover:border-orange/40">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-line bg-sunken/60 px-4 py-3 md:px-5">
        <span aria-hidden="true" className="icon-tile"><BoxIcon size={19} /></span>
        <span className="flex min-w-0 flex-col">
          <button type="button" onClick={copyRef} className="inline-flex w-fit items-center gap-1.5 font-mono text-[13.5px] font-bold text-ink transition-colors hover:text-orange-text">
            <span dir="ltr">{order.reference}</span>
            <span aria-hidden="true" className={copied ? "text-success" : "text-ink-muted"}>{copied ? <CheckIcon size={12} /> : <CopyIcon size={12} />}</span>
          </button>
          <span className="text-xs font-medium text-ink-muted">{formatDate(order.createdAtUtc, locale)} · {t("itemCount", { count })}</span>
        </span>
        <span className="ms-auto"><StatusBadge tone={orderTone(status)}>{tStatus(status)}</StatusBadge></span>
      </div>
      <div className="flex flex-col gap-3.5 px-4 py-4 md:px-5">
        <OrderProgress order={order} />
        <p dir="auto" className="m-0 text-[14.5px] font-semibold text-ink [unicode-bidi:isolate]">
          {shown.join("، ")}
          {more > 0 ? <span className="font-medium text-ink-muted">{` ${t("more", { count: more })}`}</span> : ""}
        </p>
        <OrderItemsAccordion order={order} />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-3 md:px-5">
        <span className="type-figure text-[20px]">{formatEgp(order.total, locale)}</span>
        <div className="flex flex-wrap items-center gap-2">
          <ButtonLink href={`/t/${order.trackingToken}`} variant="secondary" size="sm" icon={TruckIcon}>{t("track")}</ButtonLink>
          <ButtonLink href={`/account/orders/${order.id}`} variant="primary" size="sm" icon={EyeIcon}>{t("details")}</ButtonLink>
        </div>
      </div>
    </li>
  );
}

/** "طلباتي": the person's orders with 1-click active/completed filter pills, progress bar, and actions. */
export function OrdersList() {
  const t = useTranslations("account.orders");
  const { state, reload } = useLoad(fetchOrders);
  const [filter, setFilter] = useState<OrderFilter>("all");

  return (
    <div className="flex flex-col gap-4">
      <h2 className="sr-only">{t("title")}</h2>
      <LoadBoundary state={state} reload={reload}>
        {(orders) => {
          if (orders.length === 0) {
            return <EmptyState icon={BoxIcon} message={t("empty")} action={<ButtonLink href="/products" variant="secondary" size="sm">{t("browse")}</ButtonLink>} />;
          }
          const openOrders = orders.filter((order) => !isDoneOrder(order.status));
          const doneOrders = orders.filter((order) => isDoneOrder(order.status));
          const visible = filter === "open" ? openOrders : filter === "done" ? doneOrders : orders;
          return (
            <>
              <div role="group" aria-label={t("title")} className="flex w-fit max-w-full flex-wrap items-center gap-1 rounded-[22px] border border-line bg-surface p-1 shadow-soft">
                {([
                  { key: "all", label: t("filterAll", { count: orders.length }) },
                  { key: "open", label: t("filterOpen", { count: openOrders.length }) },
                  { key: "done", label: t("filterDone", { count: doneOrders.length }) }
                ] as const).map((pill) => (
                  <button
                    key={pill.key}
                    type="button"
                    aria-pressed={filter === pill.key}
                    onClick={() => setFilter(pill.key)}
                    className={`h-9 rounded-full px-4 text-[13px] font-semibold tabular-nums transition-colors ${
                      filter === pill.key ? "bg-flame text-white" : "text-ink-muted hover:bg-sunken hover:text-ink"
                    }`}
                  >
                    {pill.label}
                  </button>
                ))}
              </div>

              {visible.length === 0 ? (
                <EmptyState icon={BoxIcon} message={t("empty")} />
              ) : (
                <ul className="reveal-kids m-0 flex list-none flex-col gap-3 p-0">
                  {visible.map((order) => <OrderCard key={order.id} order={order} />)}
                </ul>
              )}
            </>
          );
        }}
      </LoadBoundary>
      <CouponHistory />
    </div>
  );
}
