"use client";

import { useCallback } from "react";
import { useLocale, useTranslations } from "next-intl";
import { ModalSheet } from "@/components/ui/ModalSheet";
import { RefreshIcon } from "@/components/ui/icons";
import { formatDateTime } from "@/lib/format";
import { useLoad, type Load } from "@/lib/hooks/use-load";
import { Button } from "../kit/Button";
import { actionsColumn, DataTable, type Column } from "../kit/DataTable";
import { DateField } from "../kit/DateField";
import { SearchBox } from "../kit/FilterBar";
import { Pager } from "../kit/Pager";
import { RowAction } from "../kit/RowAction";
import { pageNumber } from "../kit/url-filters";
import { AuditOutcomeBadge } from "./AuditOutcomeBadge";
import { SecurityEventDetail } from "./SecurityEventDetail";
import { fetchEvents, type SecurityEvent } from "./audit-api";
import { AUDIT_OUTCOMES, auditRangeUtc, humanizeSecurityEvent, shortId, type AuditSet, type AuditValues } from "./audit-rules";
import { useAuditLabels } from "./use-audit-labels";

/** Sign-in & security audit log: quick outcome pills, balanced 1-row filter bar, humanized event rows, and slide-over detail inspector. */
export function SecurityView({ values, set }: { values: AuditValues; set: AuditSet }) {
  const t = useTranslations("admin.audit");
  const labels = useAuditLabels();
  const locale = useLocale();
  const page = pageNumber(values.page);
  const { fromUtc, toUtc } = auditRangeUtc(values.from, values.to);

  const load = useCallback(
    () =>
      fetchEvents({
        fromUtc: fromUtc ?? undefined,
        toUtc: toUtc ?? undefined,
        eventType: values.eventType || undefined,
        outcome: values.outcome || undefined,
        search: values.search || undefined,
        page
      }),
    [fromUtc, toUtc, values.eventType, values.outcome, values.search, page]
  );

  const { state, reload } = useLoad(load);
  const tableState: Load<readonly SecurityEvent[]> =
    state.status === "ready" ? { status: "ready", data: state.data.items } : state;
  const selected = state.status === "ready" ? state.data.items.find((event) => event.id === values.entry) : undefined;
  const clearEntry = () => set({ entry: "", page: values.page });
  const hasFilters = Boolean(values.outcome || values.eventType || values.search || values.from || values.to);

  const columns: Column<SecurityEvent>[] = [
    {
      key: "time",
      header: t("columns.time"),
      width: "14%",
      cell: (event) => (
        <button
          type="button"
          aria-current={values.entry === event.id ? "true" : undefined}
          onClick={() => set({ entry: event.id, page: values.page })}
          className={`whitespace-nowrap text-xs font-semibold tabular-nums hover:text-orange-text ${
            values.entry === event.id ? "font-bold text-orange-text" : "text-ink"
          }`}
        >
          {formatDateTime(event.occurredAtUtc, locale)}
        </button>
      )
    },
    {
      key: "event",
      header: t("columns.event"),
      width: "35%",
      phoneFull: true,
      cell: (event) => (
        <div className="flex min-w-0 flex-col gap-0.5">
          <span className="text-sm font-bold text-ink">{humanizeSecurityEvent(event.eventType, locale)}</span>
          <span dir="ltr" className="truncate font-mono text-[11px] text-ink-muted">{event.eventType}</span>
        </div>
      )
    },
    {
      key: "outcome",
      header: t("columns.outcome"),
      width: "11%",
      cell: (event) => <AuditOutcomeBadge outcome={event.outcome} />
    },
    {
      key: "actor",
      header: t("columns.actor"),
      width: "15%",
      cell: (event) => (
        <span className="flex flex-col gap-0.5 text-xs">
          <span className="font-bold text-ink">{labels.actor(event.actorKind)}</span>
          {event.actorUserAccountId ? (
            <span dir="ltr" className="font-mono text-ink-muted">#{shortId(event.actorUserAccountId)}</span>
          ) : null}
        </span>
      )
    },
    {
      key: "subject",
      header: t("columns.subject"),
      width: "14%",
      cell: (event) =>
        event.subjectUserAccountId ? (
          <span dir="ltr" className="inline-block rounded bg-paper px-2 py-0.5 font-mono text-xs font-semibold text-ink-muted">
            #{shortId(event.subjectUserAccountId)}
          </span>
        ) : (
          <span className="text-xs text-ink-muted">{t("none")}</span>
        )
    },
    actionsColumn((event) => (
      <RowAction
        kind="view"
        subject={humanizeSecurityEvent(event.eventType, locale)}
        current={values.entry === event.id}
        onClick={() => set({ entry: event.id, page: values.page })}
      />
    ), "11%")
  ];

  return (
    <div className="flex flex-col gap-4">
      {/* Quick Outcome Filter Pills */}
      <div className="flex flex-wrap items-center gap-1.5 rounded-card border border-line bg-surface p-3">
        {["", ...AUDIT_OUTCOMES].map((outcome) => {
          const active = values.outcome === outcome;
          return (
            <button
              key={outcome || "all"}
              type="button"
              onClick={() => set({ outcome, page: "1", entry: "" })}
              className={`min-h-9 rounded-full px-3.5 text-xs font-bold transition-colors ${
                active ? "surface-strong" : "border border-line bg-paper text-ink-muted hover:border-orange/50 hover:text-ink"
              }`}
            >
              {outcome === "" ? t("filters.all") : t(`outcomes.${outcome as (typeof AUDIT_OUTCOMES)[number]}`)}
            </button>
          );
        })}
      </div>

      <div role="search" className="grid items-end gap-2.5 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_165px_165px_auto]">
        <div className="min-w-0 [&>div]:w-full">
          <SearchBox label={t("filters.search")} value={values.search} onChange={(search) => set({ search, page: "1", entry: "" })} />
        </div>
        <div className="min-w-0 [&>div]:w-full">
          <SearchBox label={t("filters.eventType")} value={values.eventType} onChange={(eventType) => set({ eventType, page: "1", entry: "" })} />
        </div>
        <DateField label={t("filters.from")} name="from" value={values.from} onChange={(from) => set({ from, page: "1", entry: "" })} />
        <DateField label={t("filters.to")} name="to" value={values.to} onChange={(to) => set({ to, page: "1", entry: "" })} />
        {hasFilters ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            icon={RefreshIcon}
            onClick={() => set({ outcome: "", eventType: "", search: "", from: "", to: "", page: "1", entry: "" })}
          >
            {t("clearFilters")}
          </Button>
        ) : null}
      </div>

      <DataTable label={t("title")} columns={columns} state={tableState} onRetry={reload} rowKey={(event) => event.id} empty={t("empty")} />

      {state.status === "ready" ? (
        <Pager info={{ page: state.data.page, pageSize: state.data.pageSize, total: state.data.total }} onPage={(next) => set({ page: String(next) })} />
      ) : null}

      <ModalSheet open={Boolean(values.entry && selected)} onClose={clearEntry} label={t("security.title")} edge="end" fullHeight wide>
        <div className="h-full overflow-y-auto overscroll-contain bg-paper p-4 md:p-5">
          {selected ? <SecurityEventDetail event={selected} onClose={clearEntry} /> : null}
        </div>
      </ModalSheet>
    </div>
  );
}
