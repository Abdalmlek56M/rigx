"use client";

import { useCallback, type ReactNode } from "react";
import { useLocale, useTranslations } from "next-intl";
import { ModalSheet } from "@/components/ui/ModalSheet";
import { RefreshIcon } from "@/components/ui/icons";
import { formatDateTime } from "@/lib/format";
import { useLoad, type Load } from "@/lib/hooks/use-load";
import { Button } from "../kit/Button";
import { actionsColumn, DataTable, type Column } from "../kit/DataTable";
import { DateField } from "../kit/DateField";
import { FilterBar, FilterSelect, QuickPill, SearchBox } from "../kit/FilterBar";
import { Pager } from "../kit/Pager";
import { RowAction } from "../kit/RowAction";
import { pageNumber } from "../kit/url-filters";
import { AuditOutcomeBadge } from "./AuditOutcomeBadge";
import { SecurityEventDetail } from "./SecurityEventDetail";
import { fetchEvents, type SecurityEvent } from "./audit-api";
import { AUDIT_OUTCOMES, EVENT_KINDS, auditRangeUtc, humanizeSecurityEvent, type AuditSet, type AuditSide, type AuditValues } from "./audit-rules";
import { useAuditLabels } from "./use-audit-labels";

/**
 * The sign-in and security events of one side: one filter panel (the view tabs and outcome pills over the kind of event, a search
 * and the dates), the events as a table that names who acted and whom it was about, and the event in the side sheet.
 */
export function SecurityView({ side, values, set, tabs }: { side: AuditSide; values: AuditValues; set: AuditSet; tabs: ReactNode }) {
  const t = useTranslations("admin.audit");
  const labels = useAuditLabels();
  const locale = useLocale();
  const page = pageNumber(values.page);
  const { fromUtc, toUtc } = auditRangeUtc(values.from, values.to);

  const load = useCallback(
    () =>
      fetchEvents({
        side, fromUtc: fromUtc ?? undefined, toUtc: toUtc ?? undefined, eventType: values.eventType || undefined,
        outcome: values.outcome || undefined, search: values.search || undefined, page
      }),
    [side, fromUtc, toUtc, values.eventType, values.outcome, values.search, page]
  );

  const { state, reload } = useLoad(load);
  const tableState: Load<readonly SecurityEvent[]> = state.status === "ready" ? { status: "ready", data: state.data.items } : state;
  const selected = state.status === "ready" ? state.data.items.find((event) => event.id === values.entry) : undefined;
  const open = (event: SecurityEvent) => set({ entry: event.id, page: values.page });
  const clearEntry = () => set({ entry: "", page: values.page });
  const narrow = (changes: Partial<AuditValues>) => set({ ...changes, page: "1", entry: "" });
  const hasFilters = Boolean(values.outcome || values.eventType || values.search || values.from || values.to);

  const columns: Column<SecurityEvent>[] = [
    {
      key: "time",
      header: t("columns.time"),
      width: "15%",
      cell: (event) => (
        <button
          type="button" aria-current={values.entry === event.id ? "true" : undefined} onClick={() => open(event)}
          className={`whitespace-nowrap text-xs font-semibold tabular-nums hover:text-orange-text ${values.entry === event.id ? "font-bold text-orange-text" : "text-ink"}`}
        >
          {formatDateTime(event.occurredAtUtc, locale)}
        </button>
      )
    },
    {
      key: "event",
      header: t("columns.event"),
      width: "32%",
      phoneFull: true,
      cell: (event) => (
        <div className="flex min-w-0 flex-col gap-0.5">
          <span className="text-sm font-bold text-ink">{humanizeSecurityEvent(event.eventType, locale)}</span>
          <span dir="ltr" className="truncate font-mono text-[11px] text-ink-muted">{event.eventType}</span>
        </div>
      )
    },
    { key: "outcome", header: t("columns.outcome"), width: "11%", cell: (event) => <AuditOutcomeBadge outcome={event.outcome} /> },
    {
      key: "actor",
      header: t("columns.actor"),
      width: "16%",
      cell: (event) => (
        <span className="flex min-w-0 flex-col gap-0.5 text-xs">
          <span dir="auto" className="truncate font-bold text-ink">{event.actorName ?? labels.actor(event.actorKind)}</span>
          {event.actorName ? <span className="text-ink-muted">{labels.actor(event.actorKind)}</span> : null}
        </span>
      )
    },
    {
      key: "subject",
      header: t("columns.subject"),
      width: "15%",
      cell: (event) =>
        event.subjectName ? (
          <span dir="auto" className="inline-block max-w-full truncate rounded-md border border-line bg-paper px-2 py-0.5 text-xs font-semibold text-ink">
            {event.subjectName}
          </span>
        ) : (
          <span className="text-xs text-ink-muted">{t("none")}</span>
        )
    },
    actionsColumn((event) => (
      <RowAction kind="view" subject={humanizeSecurityEvent(event.eventType, locale)} current={values.entry === event.id} onClick={() => open(event)} />
    ), "11%")
  ];

  return (
    <div className="flex flex-col gap-4">
      <FilterBar
        pills={
          <>
            {tabs}
            <span aria-hidden="true" className="mx-1 h-6 w-px bg-line max-sm:hidden" />
            {["", ...AUDIT_OUTCOMES].map((outcome) => (
              <QuickPill key={outcome || "all"} active={values.outcome === outcome} onClick={() => narrow({ outcome })}>
                {outcome === "" ? t("filters.all") : t(`outcomes.${outcome as (typeof AUDIT_OUTCOMES)[number]}`)}
              </QuickPill>
            ))}
          </>
        }
      >
        {/* The kind across a phone, the dates two per row; one line on wider screens. */}
        <div className="grid w-full grid-cols-2 items-end gap-2 sm:flex sm:w-auto sm:flex-wrap [&_select]:w-full">
          <div className="col-span-2">
            <FilterSelect
              titled label={t("filters.eventKind")} value={values.eventType} onChange={(eventType) => narrow({ eventType })}
              options={[{ value: "", label: t("filters.all") }, ...EVENT_KINDS.map(({ key, match }) => ({ value: match, label: t(`eventKinds.${key}`) }))]}
            />
          </div>
          <div className="min-w-0 sm:w-40"><DateField label={t("filters.from")} name="from" value={values.from} onChange={(from) => narrow({ from })} /></div>
          <div className="min-w-0 sm:w-40"><DateField label={t("filters.to")} name="to" value={values.to} onChange={(to) => narrow({ to })} /></div>
        </div>
        <div className="flex min-w-48 flex-1 self-end [&>div]:w-full">
          <SearchBox label={t("filters.search")} value={values.search} onChange={(search) => narrow({ search })} />
        </div>
        {hasFilters ? (
          <Button type="button" variant="ghost" size="sm" icon={RefreshIcon} onClick={() => narrow({ outcome: "", eventType: "", search: "", from: "", to: "" })}>
            {t("clearFilters")}
          </Button>
        ) : null}
      </FilterBar>

      <DataTable label={t("views.security")} columns={columns} state={tableState} onRetry={reload} rowKey={(event) => event.id} empty={t(`emptySide.${side}`)} />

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
