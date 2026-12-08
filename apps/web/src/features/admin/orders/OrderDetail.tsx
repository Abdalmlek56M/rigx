"use client";

import { useCallback, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link, getPathname } from "@/i18n/navigation";
import { whatsAppUrl } from "@/lib/contact";
import { formatDateTime, formatEgp, joinValues } from "@/lib/format";
import { useLoad } from "@/lib/hooks/use-load";
import { OrderStatusBadge, PaymentStatusBadge } from "./OrderBadges";
import { OrderItems, OrderTimeline, OrderUnits } from "./OrderBody";
import { OrderBlacklistAction } from "./OrderBlacklistAction";
import { OrderCustomer, OrderDelivery, OrderMoney } from "./OrderCustomer";
import { OrderFulfillmentActions } from "./OrderFulfillmentActions";
import { OrderPaymentActions } from "./OrderPaymentActions";
import { OrderStatusActions } from "./OrderStatusActions";
import { fetchShippingRates } from "../customers/customers-api";
import { fetchMoneyAccounts } from "../expenses/expenses-api";
import { LoadingCard } from "../kit/LoadState";
import { SectionCard } from "../kit/SectionCard";
import { usePermissions } from "../use-permissions";
import { fetchOrder, type Order } from "./orders-api";
import { OrderUnreachableAction } from "./OrderUnreachableAction";
import { forwardKey } from "./order-labels";
import {
  canSetPaymentStatus, canTakePayment, canWaivePayment, completeBlock, hasShipping, holdsReservation,
  nextStatus, nextStatusBlock, orderTrail, orderWhatsAppNumber
} from "./order-rules";
import {
  AlertIcon, BoxIcon, CheckIcon, ClockIcon, CloseIcon, CopyIcon, ExternalIcon,
  GearIcon, RefreshIcon, SparkleIcon, TruckIcon, UserIcon, WalletIcon, WhatsAppIcon
} from "@/components/ui/icons";
import { cardClass } from "@/components/ui/Card";
import { Button, IconButton, buttonClass, buttonIconSize } from "../kit/Button";

type DrawerTab = "workflow" | "items" | "customer" | "history";

function Trail({ order }: { order: Order }) {
  const t = useTranslations("admin.orders");
  const steps = orderTrail(order);
  const current = steps.findIndex((step) => step === order.status);
  const next = nextStatus(order);
  if (order.status === "Cancelled") return <p role="status" className="m-0 rounded-control bg-error px-3 py-2 text-sm font-bold text-surface">{t("detail.cancelled")}</p>;
  return (
    <ol aria-label={t("detail.trailLabel")} className="m-0 grid list-none grid-cols-2 gap-1.5 p-0 sm:grid-cols-3 md:grid-cols-6">
      {steps.map((step, index) => {
        const isCurrent = index === current;
        const isDone = index < current;
        const isNext = step === next;
        return (
          <li
            key={step} aria-current={isCurrent ? "step" : undefined}
            className={`flex items-center justify-center gap-1.5 rounded-control border px-2 py-2 text-center text-xs font-bold transition-colors ${isCurrent ? "border-carbon bg-carbon text-on-carbon shadow-soft" : isNext ? "border-orange bg-orange-soft text-orange-text" : isDone ? "border-success/30 bg-success/12 text-success" : "border-line bg-paper text-ink-muted"}`}
          >
            <span className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[10px] ${isCurrent ? "bg-orange text-on-orange" : isDone ? "bg-success text-white" : "bg-line text-ink-muted"}`}>
              {isDone ? "✓" : index + 1}
            </span>
            <span className="truncate">{t(`statuses.${step}`)}</span>
          </li>
        );
      })}
    </ol>
  );
}

function SmartNextStepBanner({ order }: { order: Order }) {
  const t = useTranslations("admin.orders");
  const locale = useLocale();
  if (order.status === "Cancelled") return null;
  if (order.status === "Completed") {
    return (
      <div className="flex items-center gap-2.5 rounded-card border border-success/35 bg-success/10 px-3.5 py-2.5 text-xs font-bold text-success">
        <CheckIcon size={16} />
        <span>{t("nextStep.completed")}</span>
      </div>
    );
  }
  const next = nextStatus(order);
  const forward = forwardKey(next);
  const block = nextStatusBlock(order);
  if (block) {
    return (
      <div className="flex items-start gap-2.5 rounded-card border border-orange/40 bg-orange-soft px-3.5 py-2.5 text-xs font-bold text-orange-text">
        <span className="mt-0.5 shrink-0"><AlertIcon size={16} /></span>
        <span>{t(`actions.blocks.${block}`, { amount: formatEgp(order.upfrontDue, locale) })}</span>
      </div>
    );
  }
  if (order.status === "Delivered") {
    const cBlock = completeBlock(order);
    return cBlock ? (
      <div className="flex items-start gap-2.5 rounded-card border border-orange/40 bg-orange-soft px-3.5 py-2.5 text-xs font-bold text-orange-text">
        <span className="mt-0.5 shrink-0"><AlertIcon size={16} /></span>
        <span>{t(`actions.complete.blocks.${cBlock}`)}</span>
      </div>
    ) : (
      <div className="flex items-center gap-2.5 rounded-card border border-success/35 bg-success/10 px-3.5 py-2.5 text-xs font-bold text-success">
        <SparkleIcon size={16} />
        <span>{t("nextStep.readyComplete")}</span>
      </div>
    );
  }
  if (forward) {
    return (
      <div className="flex items-center gap-2.5 rounded-card border border-line bg-surface px-3.5 py-2.5 text-xs font-bold text-ink">
        <span className="flex text-orange-text"><SparkleIcon size={16} /></span>
        <span>{t("nextStep.readyAdvance", { action: t(`actions.next.${forward}`) })}</span>
      </div>
    );
  }
  return null;
}

function Tracking({ token }: { token: string }) {
  const t = useTranslations("admin.orders.detail.tracking");
  const locale = useLocale();
  const [copied, setCopied] = useState(false);
  const path = getPathname({ href: `/t/${token}`, locale });
  async function copy() {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}${path}`);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }
  return (
    <>
      <Button icon={copied ? CheckIcon : CopyIcon} onClick={() => void copy()}>{copied ? t("copied") : t("copy")}</Button>
      <Link href={`/t/${token}`} target="_blank" className={buttonClass()}><ExternalIcon size={buttonIconSize()} />{t("open")}</Link>
    </>
  );
}

/** Guided, tabbed order detail drawer: header + money strip + lifecycle stepper + 4 focused tabs so staff never scroll 2300px. */
export function OrderDetail({ id, onClose, onChanged, onBlacklistChanged }: { id: string; onClose: () => void; onChanged: () => void; onBlacklistChanged: () => void }) {
  const t = useTranslations("admin.orders");
  const locale = useLocale();
  const { has } = usePermissions();
  const canSeeAccounts = has("Finance.ViewVaults");
  const load = useCallback(
    () => Promise.all([fetchOrder(id), fetchShippingRates(), canSeeAccounts ? fetchMoneyAccounts().catch(() => null) : Promise.resolve(null)])
      .then(([detail, rates, accounts]) => ({ ...detail, governorates: rates.governorates, accounts })),
    [id, canSeeAccounts]
  );
  const { state, reload } = useLoad(load);
  const [updated, setUpdated] = useState<Order | null>(null);
  const [tab, setTab] = useState<DrawerTab>("workflow");

  if (state.status === "loading") return <LoadingCard className="h-64" label={t("loading")} />;
  if (state.status === "error") {
    return (
      <div role="alert" className={cardClass({ className: "items-start gap-3" })}>
        <p className="m-0 font-bold">{t("detail.failed")}</p>
        <div className="flex flex-wrap gap-2">
          <Button variant="primary" icon={RefreshIcon} onClick={reload}>{t("detail.retry")}</Button>
          <Button icon={CloseIcon} onClick={onClose}>{t("close")}</Button>
        </div>
      </div>
    );
  }

  const order = updated ?? state.data.order;
  const actionProps = {
    order,
    accounts: state.data.accounts?.filter((account) => account.isActive) ?? null,
    onUpdated: (next: Order) => {
      setUpdated(next);
      onChanged();
    },
    onStale: () => {
      setUpdated(null);
      reload();
    }
  };
  const formKey = order.rowVersion;
  const payment = has("Finance.VerifyPayment") && (canTakePayment(order) || canSetPaymentStatus(order) || canWaivePayment(order));
  const whatsApp = orderWhatsAppNumber(order);
  const fulfillment = has("Sales.ApproveOrder") && (holdsReservation(order) || hasShipping(order));
  const remaining = Math.max(0, order.total - order.paidAmount - order.refundedAmount);

  const tabs: { key: DrawerTab; label: string; icon: typeof CheckIcon }[] = [
    { key: "workflow", label: t("drawerTabs.workflow"), icon: CheckIcon },
    { key: "items", label: t("drawerTabs.items", { count: order.items.length }), icon: BoxIcon },
    { key: "customer", label: t("drawerTabs.customer"), icon: UserIcon },
    { key: "history", label: t("drawerTabs.history"), icon: ClockIcon }
  ];

  return (
    <div className="flex min-w-0 flex-col gap-3.5">
      <header className="flex flex-col gap-3 rounded-card border border-line bg-surface p-4 shadow-soft">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <h2 className="m-0 text-[18px] font-bold">
              {t("detail.heading")} <span dir="ltr" className="font-mono text-orange-text">#{order.reference}</span>
            </h2>
            <OrderStatusBadge status={order.status} />
            <PaymentStatusBadge status={order.paymentStatus} />
          </div>
          <div className="flex items-center gap-1.5">
            {whatsApp ? (
              <a href={whatsAppUrl(whatsApp)} target="_blank" rel="noreferrer" className={buttonClass({ size: "sm" })}>
                <WhatsAppIcon size={buttonIconSize("sm")} />
                <span className="hidden sm:inline">{t("actions.whatsapp")}</span>
              </a>
            ) : null}
            <IconButton icon={CloseIcon} label={t("close")} onClick={onClose} />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted">
          <span>
            <b className="text-ink">{order.customerName}</b> · {joinValues([t(`channels.${order.channel === "Store" ? "Store" : "Online"}`), t("detail.created", { date: formatDateTime(order.createdAtUtc, locale) })], locale)}
          </span>
        </div>

        <dl className="m-0 grid grid-cols-3 gap-2 rounded-control border border-line bg-paper p-2.5 text-xs">
          <div className="flex flex-col gap-0.5">
            <dt className="text-ink-muted">{t("summaryStrip.total")}</dt>
            <dd className="m-0 text-sm font-bold tabular-nums">{formatEgp(order.total, locale)}</dd>
          </div>
          <div className="flex flex-col gap-0.5">
            <dt className="text-ink-muted">{t("summaryStrip.paid")}</dt>
            <dd className="m-0 text-sm font-bold tabular-nums text-success">{formatEgp(order.paidAmount, locale)}</dd>
          </div>
          <div className="flex flex-col gap-0.5">
            <dt className="text-ink-muted">{t("summaryStrip.remaining")}</dt>
            <dd className={`m-0 text-sm font-bold tabular-nums ${remaining > 0 ? "text-orange-text" : "text-success"}`}>
              {remaining > 0 ? formatEgp(remaining, locale) : t("summaryStrip.settled")}
            </dd>
          </div>
        </dl>

        <Trail order={order} />
      </header>

      {order.isBlacklisted ? <p role="status" className="m-0 rounded-control border border-error bg-error/10 px-3 py-2 text-sm font-bold text-error-text">{t("detail.blacklistWarning")}</p> : null}
      {order.reservationExpiredAtUtc ? <p role="status" className="m-0 rounded-control border border-orange bg-orange-soft px-3 py-2 text-sm font-bold text-orange-text">{t("detail.reservationExpired")}</p> : null}

      <SmartNextStepBanner order={order} />

      <div role="tablist" aria-label={t("drawerTabs.label")} className="grid grid-cols-2 gap-1.5 rounded-card border border-line bg-surface p-1.5 sm:grid-cols-4">
        {tabs.map((entry) => {
          const TabIcon = entry.icon;
          const active = tab === entry.key;
          return (
            <button
              key={entry.key} type="button" role="tab" aria-selected={active} onClick={() => setTab(entry.key)}
              className={`flex h-9 items-center justify-center gap-1.5 rounded-control px-2.5 text-xs font-bold transition-colors ${active ? "bg-carbon text-on-carbon shadow-soft" : "text-ink-muted hover:bg-paper hover:text-ink"}`}
            >
              <TabIcon size={14} />
              <span className="truncate">{entry.label}</span>
            </button>
          );
        })}
      </div>

      {tab === "workflow" ? (
        <div className="tab-rise flex flex-col gap-3.5">
          <SectionCard title={t("statusCard.title")} icon={CheckIcon}>
            <OrderStatusActions {...actionProps} />
          </SectionCard>
          {payment ? (
            <SectionCard title={t("payment.title")} icon={WalletIcon}>
              <OrderPaymentActions key={`payment-${formKey}`} {...actionProps} />
            </SectionCard>
          ) : null}
          {fulfillment ? (
            <SectionCard title={t("fulfillmentCard.title")} icon={TruckIcon}>
              <OrderFulfillmentActions key={`fulfillment-${formKey}`} {...actionProps} />
            </SectionCard>
          ) : null}
          <OrderMoney order={order} />
        </div>
      ) : null}

      {tab === "items" ? (
        <div className="tab-rise flex flex-col gap-3.5">
          <OrderItems order={order} />
          <OrderUnits units={state.data.units} />
        </div>
      ) : null}

      {tab === "customer" ? (
        <div className="tab-rise flex flex-col gap-3.5">
          <OrderCustomer order={order} governorates={state.data.governorates} />
          <OrderDelivery order={order} />
        </div>
      ) : null}

      {tab === "history" ? (
        <div className="tab-rise flex flex-col gap-3.5">
          <SectionCard title={t("moreCard.title")} icon={GearIcon}>
            <div className="flex flex-wrap items-center gap-2">
              {whatsApp ? (
                <a href={whatsAppUrl(whatsApp)} target="_blank" rel="noreferrer" className={buttonClass({ variant: "primary" })}>
                  <WhatsAppIcon size={buttonIconSize()} />
                  {t("actions.whatsapp")}
                </a>
              ) : null}
              <Tracking token={order.trackingToken} />
              <OrderUnreachableAction {...actionProps} />
            </div>
            <OrderBlacklistAction order={order} onAdded={onBlacklistChanged} />
          </SectionCard>
          <OrderTimeline order={order} />
        </div>
      ) : null}
    </div>
  );
}
