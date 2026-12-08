"use client";

import { useCallback, useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { ModalSheet } from "@/components/ui/ModalSheet";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { CheckIcon, CloseIcon, CopyIcon } from "@/components/ui/icons";
import { Button, IconButton } from "../kit/Button";
import { useToast } from "../kit/Toast";
import { formatDateTime, formatEgp } from "@/lib/format";
import { useLoad, type Load } from "@/lib/hooks/use-load";
import { usePermissions } from "../use-permissions";
import { actionsColumn, DataTable, type Column } from "../kit/DataTable";
import { RowAction } from "../kit/RowAction";
import { FilterBar, FilterSelect, SearchBox } from "../kit/FilterBar";
import { PageHeader } from "../kit/PageHeader";
import { useUrlFilters } from "../kit/use-url-filters";
import { BlacklistPanel } from "./BlacklistPanel";
import { OrderDetail } from "./OrderDetail";
import { OrderNextStep } from "./OrderNextStep";
import { OrderStatusBadge, OrderTabs, PaymentStatusBadge } from "./OrderBadges";
import { fetchOrders, setOrderStatus, type Order } from "./orders-api";
import { confirmableOrders, filterOrders, matchesOrderTodo, orderContent, orderTodoKey, ORDER_CHANNELS, reservationState, statusCounts } from "./order-rules";

const FILTERS = { status: "", channel: "", q: "", id: "", todo: "" };

/** The API returns the newest orders only, up to this many. */
const LIST_LIMIT = 300;

function ReservationCell({ order }: { order: Order }) {
  const t = useTranslations("admin.orders");
  const state = reservationState(order, new Date());
  if (state.kind === "held") return <span className="whitespace-nowrap">{t("reservation.held", { hours: state.hoursLeft })}</span>;
  if (state.kind === "expired") return <span className="whitespace-nowrap font-bold text-error-text">{t("reservation.expired")}</span>;
  return <span className="text-ink-muted">{t("none")}</span>;
}

/**
 * The bar over the list when new orders can be confirmed together: how many are ready, select all / clear, and one button that
 * confirms the picked ones one after another (each with its own row version), then says how many went through.
 */
function BulkConfirmBar({ ready, picked, busy, onPickAll, onClear, onConfirm }: {
  ready: number;
  picked: number;
  busy: boolean;
  onPickAll: () => void;
  onClear: () => void;
  onConfirm: () => void;
}) {
  const t = useTranslations("admin.orders.bulk");
  return (
    <div className={`flex flex-wrap items-center gap-2.5 rounded-card border bg-surface px-3 py-2.5 shadow-soft transition-colors ${picked > 0 ? "border-orange/45" : "border-line"}`}>
      <span aria-hidden="true" className="flex size-9 shrink-0 items-center justify-center rounded-[11px] bg-orange-soft text-orange-text"><CheckIcon size={17} /></span>
      <span className="text-sm font-semibold text-ink">{t("ready", { count: ready })}</span>
      <Button size="sm" variant="ghost" onClick={picked === ready ? onClear : onPickAll}>{picked === ready ? t("clear") : t("selectAll")}</Button>
      <span className="ms-auto flex flex-wrap items-center gap-2.5">
        <span aria-live="polite" className="text-sm font-bold text-ink">{t("picked", { count: picked })}</span>
        <Button size="sm" variant="primary" icon={CheckIcon} loading={busy} disabled={picked === 0} onClick={onConfirm}>{t("confirm")}</Button>
      </span>
    </div>
  );
}

/** ADM-Orders: the order list with status tabs, quick triage pills, balanced columns, drawer detail, bulk confirm and blacklist. */
export function Orders() {
  const t = useTranslations("admin.orders");
  const locale = useLocale();
  const toast = useToast();
  const { has } = usePermissions();
  const { values, set } = useUrlFilters(FILTERS);
  const { state, reload: reloadList } = useLoad(useCallback(() => fetchOrders(values.status), [values.status]));
  // The tab counts need every status; on "All" the list already has them, on a status tab one more (unfiltered) read does.
  const { state: allState, reload: reloadAll } = useLoad(useCallback(() => (values.status ? fetchOrders("") : Promise.resolve(null)), [values.status]));
  const reload = () => {
    reloadList();
    reloadAll();
  };
  const counted = values.status ? (allState.status === "ready" ? allState.data : null) : (state.status === "ready" ? state.data : null);
  const counts = useMemo(() => (counted ? statusCounts(counted) : {}), [counted]);
  const canApprove = has("Sales.ApproveOrder");
  // Bumped when the blacklist changes: the open order and the panel read it again.
  const [blacklistVersion, setBlacklistVersion] = useState(0);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [picked, setPicked] = useState<ReadonlySet<string>>(() => new Set());
  const [confirming, setConfirming] = useState(false);

  const todo = orderTodoKey(values.todo);
  const tableState: Load<readonly Order[]> = useMemo(
    () => (state.status === "ready" ? { status: "ready", data: filterOrders(state.data, values).filter((order) => matchesOrderTodo(order, todo)) } : state),
    [state, values, todo]
  );
  const confirmable = useMemo(() => (canApprove && tableState.status === "ready" ? confirmableOrders(tableState.data) : []), [canApprove, tableState]);
  const confirmableIds = new Set(confirmable.map((order) => order.id));
  const pickedOrders = confirmable.filter((order) => picked.has(order.id));
  const togglePicked = (id: string) => setPicked((current) => {
    const next = new Set(current);
    if (!next.delete(id)) next.add(id);
    return next;
  });

  async function confirmPicked() {
    setConfirming(true);
    let done = 0;
    for (const order of pickedOrders) {
      try {
        await setOrderStatus(order.id, "Confirmed", null, order.rowVersion);
        done += 1;
      } catch {
        // Counted below: the order changed meanwhile or the server refused it; the list reloads either way.
      }
    }
    const failed = pickedOrders.length - done;
    toast(failed === 0 ? t("bulk.done", { count: done }) : t("bulk.partial", { done, failed }), failed === 0 ? "success" : "error");
    setPicked(new Set());
    setConfirming(false);
    reload();
  }

  const blacklistChanged = () => {
    setBlacklistVersion((version) => version + 1);
    reload();
  };

  function copyOrderRef(order: Order) {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      void navigator.clipboard.writeText(order.reference);
      setCopiedId(order.id);
      toast(t("copiedRef", { ref: order.reference }));
      window.setTimeout(() => setCopiedId((curr) => (curr === order.id ? null : curr)), 1600);
    }
  }

  const pickColumn: Column<Order> = {
    key: "pick",
    header: "",
    width: "4%",
    cell: (order) => (confirmableIds.has(order.id) ? (
      <input
        type="checkbox" checked={picked.has(order.id)} onChange={() => togglePicked(order.id)} aria-label={t("bulk.pick", { ref: order.reference })}
        className="size-4 cursor-pointer accent-[var(--orange)]"
      />
    ) : null)
  };

  const columns: Column<Order>[] = [
    ...(canApprove ? [pickColumn] : []),
    {
      key: "order",
      header: t("columns.order"),
      width: canApprove ? "15%" : "17%",
      cell: (order) => (
        <span className="flex flex-col items-start gap-0.5">
          <button
            type="button" dir="ltr" aria-current={values.id === order.id ? "true" : undefined} onClick={() => set({ id: order.id })}
            className={`min-h-7 whitespace-nowrap font-mono text-[13px] font-bold transition-colors hover:text-orange-text ${values.id === order.id ? "text-orange-text" : "text-ink"}`}
          >
            {order.reference}
          </button>
          <span className="flex items-center gap-1">
            <span className="whitespace-nowrap text-xs tabular-nums text-ink-muted">{formatDateTime(order.createdAtUtc, locale)}</span>
            <IconButton
              icon={copiedId === order.id ? CheckIcon : CopyIcon}
              size="sm"
              label={`${t("copyRef")}: ${order.reference}`}
              className="size-6 text-ink-muted hover:text-orange-text"
              onClick={() => copyOrderRef(order)}
            />
          </span>
        </span>
      )
    },
    {
      key: "customer",
      header: t("columns.customer"),
      width: "13%",
      cell: (order) => (
        <span className="flex flex-col items-start gap-0.5">
          <span className="flex flex-wrap items-center gap-1.5">
            <span className="whitespace-nowrap font-semibold text-ink">{order.customerName}</span>
            {order.isBlacklisted ? <StatusBadge tone="danger">{t("blacklisted")}</StatusBadge> : null}
          </span>
          <span className="whitespace-nowrap text-xs text-ink-muted">{t(`channels.${order.channel === "Store" ? "Store" : "Online"}`)}</span>
        </span>
      )
    },
    {
      key: "content",
      header: t("columns.content"),
      width: canApprove ? "11%" : "13%",
      cell: (order) => {
        const { first, more } = orderContent(order);
        return (
          <span className="flex items-center gap-1.5">
            <span dir="auto" className="max-w-44 truncate font-medium text-ink [unicode-bidi:isolate]">{first}</span>
            {more > 0 ? (
              <span dir="ltr" className="rounded-md border border-line bg-paper px-1.5 py-0.5 font-mono text-[11px] font-semibold text-ink-muted">
                {t("moreItems", { count: more })}
              </span>
            ) : null}
          </span>
        );
      }
    },
    {
      key: "total",
      header: t("columns.total"),
      width: "10%",
      cell: (order) => <span className="whitespace-nowrap font-bold tabular-nums text-ink">{formatEgp(order.total, locale)}</span>
    },
    { key: "status", header: t("columns.status"), width: "10%", cell: (order) => <OrderStatusBadge status={order.status} /> },
    { key: "payment", header: t("columns.payment"), width: "9%", cell: (order) => <PaymentStatusBadge status={order.paymentStatus} /> },
    { key: "reservation", header: t("columns.reservation"), width: "10%", cell: (order) => <ReservationCell order={order} /> },
    actionsColumn((order) => (
      <span className="flex items-center justify-end gap-1.5">
        {canApprove ? <OrderNextStep order={order} onDone={reload} /> : null}
        <RowAction kind="view" subject={order.reference} current={values.id === order.id} onClick={() => set({ id: order.id })} />
      </span>
    ), "18%")
  ];

  return (
    <>
      <PageHeader title={t("title")} />
      <OrderTabs active={values.status} counts={counts} onChange={(status) => set({ status, id: "", todo: "" })} />

      <div className="flex flex-wrap items-center gap-1.5">
        {([
          { key: "all", active: !values.status && !todo, apply: () => set({ status: "", todo: "", id: "" }), label: t("quickFilters.all") },
          { key: "needsConfirm", active: values.status === "New" && !todo, apply: () => set({ status: values.status === "New" ? "" : "New", todo: "", id: "" }), label: t("quickFilters.needsConfirm") },
          { key: "awaitingPayment", active: todo === "awaitingPayment", apply: () => set({ status: "", todo: todo === "awaitingPayment" ? "" : "awaitingPayment", id: "" }), label: t("quickFilters.awaitingPayment") },
          { key: "expired", active: todo === "expiredReservations", apply: () => set({ status: "", todo: todo === "expiredReservations" ? "" : "expiredReservations", id: "" }), label: t("todo.expiredReservations") }
        ] as const).map((pill) => (
          <button
            key={pill.key} type="button" aria-pressed={pill.active} onClick={pill.apply}
            className={`h-8 rounded-full border px-3.5 text-xs font-bold transition-colors ${pill.active ? "border-orange bg-orange-soft text-orange-text" : "border-line bg-surface text-ink-muted hover:border-input-line hover:text-ink"}`}
          >
            {pill.label}
          </button>
        ))}
        {todo ? (
          <Button size="sm" variant="ghost" icon={CloseIcon} onClick={() => set({ todo: "" })}>{t("todo.clear")}</Button>
        ) : null}
      </div>

      <FilterBar>
        <SearchBox label={t("search")} value={values.q} onChange={(q) => set({ q })} />
        <FilterSelect
          label={t("channelLabel")} value={values.channel} onChange={(channel) => set({ channel })}
          options={[{ value: "", label: t("channels.All") }, ...ORDER_CHANNELS.map((channel) => ({ value: channel, label: t(`channels.${channel}`) }))]}
        />
      </FilterBar>
      {confirmable.length > 0 ? (
        <BulkConfirmBar
          ready={confirmable.length} picked={pickedOrders.length} busy={confirming}
          onPickAll={() => setPicked(new Set(confirmable.map((order) => order.id)))} onClear={() => setPicked(new Set())} onConfirm={() => void confirmPicked()}
        />
      ) : null}
      <DataTable label={t("title")} columns={columns} state={tableState} onRetry={reload} rowKey={(order) => order.id} empty={t("empty")} />
      {state.status === "ready" && state.data.length >= LIST_LIMIT ? <p className="m-0 text-sm text-ink-muted">{t("newestOnly", { count: LIST_LIMIT })}</p> : null}
      <ModalSheet open={values.id !== ""} onClose={() => set({ id: "" })} label={t("detail.heading")} edge="end" fullHeight wide>
        <div className="h-full overflow-y-auto overscroll-contain bg-paper p-4 md:p-5">
          <OrderDetail
            key={`${values.id}-${blacklistVersion}`} id={values.id} onClose={() => set({ id: "" })}
            onChanged={reload} onBlacklistChanged={blacklistChanged}
          />
        </div>
      </ModalSheet>
      {has("Sales.ViewCustomerContact") ? <BlacklistPanel reloadKey={blacklistVersion} onChanged={blacklistChanged} canManage={has("Sales.ApproveOrder")} /> : null}
    </>
  );
}
