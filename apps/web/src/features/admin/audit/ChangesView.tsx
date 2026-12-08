"use client";

import { useCallback, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Card } from "@/components/ui/Card";
import { ClockIcon, LayersIcon, PencilIcon, PlusIcon, RefreshIcon, TrashIcon } from "@/components/ui/icons";
import { formatMonthYear } from "@/lib/format";
import { useLoad } from "@/lib/hooks/use-load";
import { Button } from "../kit/Button";
import { DateField } from "../kit/DateField";
import { FilterBar, FilterSelect } from "../kit/FilterBar";
import { EmptyPanel, ErrorPanel, LoadingCard } from "../kit/LoadState";
import { Pager } from "../kit/Pager";
import { pageNumber } from "../kit/url-filters";
import { AuditEntryRow } from "./AuditEntryRow";
import { DaySheet } from "./DaySheet";
import { MonthSection } from "./MonthSection";
import { fetchAuditFilters, fetchEntries, fetchMonths } from "./audit-api";
import { defaultOpenMonth, type AuditSet, type AuditValues } from "./audit-rules";
import { useAuditLabels } from "./use-audit-labels";

const QUICK_ACTIONS = ["", "Created", "Updated", "SoftDeleted", "Deleted", "ValuesRestored"] as const;

/** Data-change & operations log: instant Live Recent Feed by default, plus Monthly/Daily Calendar archive, KPI counters, and 1-click action filters. */
export function ChangesView({ values, set }: { values: AuditValues; set: AuditSet }) {
  const t = useTranslations("admin.audit");
  const locale = useLocale();
  const labels = useAuditLabels();
  const [mode, setMode] = useState<"feed" | "calendar">("feed");
  const [toggled, setToggled] = useState<Readonly<Record<string, boolean>>>({});

  const page = pageNumber(values.page);
  const filters = useLoad(useCallback(() => fetchAuditFilters(), []));

  const feed = useLoad(
    useCallback(
      () =>
        fetchEntries({
          module: values.module || undefined,
          entity: values.entity || undefined,
          action: values.action || undefined,
          from: values.from || undefined,
          to: values.to || undefined,
          page
        }),
      [values.module, values.entity, values.action, values.from, values.to, page]
    )
  );

  const months = useLoad(
    useCallback(
      () =>
        fetchMonths({
          module: values.module || undefined,
          entity: values.entity || undefined,
          action: values.action || undefined
        }),
      [values.module, values.entity, values.action]
    )
  );

  const options = filters.state.status === "ready" ? filters.state.data : { modules: [], entities: [], actions: [] };
  const monthList = months.state.status === "ready" ? months.state.data : null;
  const startOpen = monthList ? defaultOpenMonth(monthList, values.day) : "";
  const pickDay = (day: string) => set({ day, entry: "", page: "1" });

  const feedItems = feed.state.status === "ready" ? feed.state.data.items : [];
  const totalCount = feed.state.status === "ready" ? feed.state.data.total : 0;
  const createdCount = feedItems.filter((item) => item.action === "Created").length;
  const updatedCount = feedItems.filter((item) => item.action === "Updated").length;
  const deletedCount = feedItems.filter((item) => item.action === "Deleted" || item.action === "SoftDeleted").length;
  const hasFilters = Boolean(values.module || values.entity || values.action || values.from || values.to);

  return (
    <div className="flex flex-col gap-4">
      {/* 4-Card Summary Strip */}
      {feed.state.status === "ready" ? (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Card padding="sm" className="flex-row items-center justify-between gap-3">
            <div className="flex flex-col gap-0.5">
              <span className="text-xs font-semibold text-ink-muted">{t("stats.shown")}</span>
              <span className="text-2xl font-bold tabular-nums">{totalCount}</span>
            </div>
            <span className="flex size-10 items-center justify-center rounded-xl bg-paper text-ink-muted ring-1 ring-line">
              <LayersIcon size={19} />
            </span>
          </Card>
          <Card padding="sm" className="flex-row items-center justify-between gap-3">
            <div className="flex flex-col gap-0.5">
              <span className="text-xs font-semibold text-ink-muted">{t("stats.created")}</span>
              <span className="text-2xl font-bold tabular-nums text-success">{createdCount}</span>
            </div>
            <span className="flex size-10 items-center justify-center rounded-xl bg-success/12 text-success">
              <PlusIcon size={19} />
            </span>
          </Card>
          <Card padding="sm" className="flex-row items-center justify-between gap-3">
            <div className="flex flex-col gap-0.5">
              <span className="text-xs font-semibold text-ink-muted">{t("stats.updated")}</span>
              <span className="text-2xl font-bold tabular-nums text-ink">{updatedCount}</span>
            </div>
            <span className="flex size-10 items-center justify-center rounded-xl bg-orange-soft text-orange-text">
              <PencilIcon size={19} />
            </span>
          </Card>
          <Card padding="sm" className="flex-row items-center justify-between gap-3">
            <div className="flex flex-col gap-0.5">
              <span className="text-xs font-semibold text-ink-muted">{t("stats.deleted")}</span>
              <span className="text-2xl font-bold tabular-nums text-error-text">{deletedCount}</span>
            </div>
            <span className="flex size-10 items-center justify-center rounded-xl bg-error/12 text-error-text">
              <TrashIcon size={19} />
            </span>
          </Card>
        </div>
      ) : null}

      {/* Mode Toggle + Quick Action Filter Chips */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-line bg-surface p-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {QUICK_ACTIONS.map((act) => {
            const selected = values.action === act;
            return (
              <button
                key={act || "all"}
                type="button"
                onClick={() => set({ action: act, page: "1", entry: "" })}
                className={`min-h-9 rounded-full px-3.5 text-xs font-bold transition-colors ${
                  selected ? "surface-strong" : "border border-line bg-paper text-ink-muted hover:border-orange/50 hover:text-ink"
                }`}
              >
                {act === "" ? t("filters.all") : labels.action(act)}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1 rounded-control border border-line bg-paper p-1">
          <button
            type="button"
            onClick={() => setMode("feed")}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-bold transition-colors ${
              mode === "feed" ? "bg-surface text-ink shadow-soft ring-1 ring-line" : "text-ink-muted hover:text-ink"
            }`}
          >
            <LayersIcon size={14} />
            {t("modes.feed")}
          </button>
          <button
            type="button"
            onClick={() => setMode("calendar")}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-bold transition-colors ${
              mode === "calendar" ? "bg-surface text-ink shadow-soft ring-1 ring-line" : "text-ink-muted hover:text-ink"
            }`}
          >
            <ClockIcon size={14} />
            {t("modes.calendar")}
          </button>
        </div>
      </div>

      {/* Unified Filter Bar */}
      <FilterBar>
        <FilterSelect
          titled
          label={t("filters.module")}
          value={values.module}
          onChange={(module) => set({ module, page: "1", entry: "" })}
          options={[{ value: "", label: t("filters.all") }, ...options.modules.map((m) => ({ value: m, label: labels.module(m) }))]}
        />
        <FilterSelect
          titled
          label={t("filters.entity")}
          value={values.entity}
          onChange={(entity) => set({ entity, page: "1", entry: "" })}
          options={[{ value: "", label: t("filters.all") }, ...options.entities.map((e) => ({ value: e, label: labels.entity(e) }))]}
        />
        {mode === "feed" ? (
          <>
            <div className="w-40">
              <DateField label={t("filters.from")} name="audit-from" value={values.from} onChange={(from) => set({ from, page: "1", entry: "" })} />
            </div>
            <div className="w-40">
              <DateField label={t("filters.to")} name="audit-to" value={values.to} onChange={(to) => set({ to, page: "1", entry: "" })} />
            </div>
          </>
        ) : null}
        {hasFilters ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            icon={RefreshIcon}
            onClick={() => set({ module: "", entity: "", action: "", from: "", to: "", page: "1", entry: "" })}
          >
            {t("clearFilters")}
          </Button>
        ) : null}
      </FilterBar>

      {mode === "feed" ? (
        <div className="flex min-w-0 flex-col gap-3">
          {feed.state.status === "loading" ? <LoadingCard className="h-64" /> : null}
          {feed.state.status === "error" ? (
            <ErrorPanel message={t("failed")} retryLabel={t("retry")} onRetry={feed.reload} />
          ) : null}
          {feed.state.status === "ready" && feedItems.length === 0 ? <EmptyPanel message={t("empty")} /> : null}
          {feed.state.status === "ready" && feedItems.length > 0 ? (
            <>
              <div className="overflow-hidden rounded-card border border-line bg-surface shadow-soft">
                <ul className="m-0 list-none divide-y divide-line p-0">
                  {feedItems.map((entry) => (
                    <AuditEntryRow
                      key={entry.id}
                      entry={entry}
                      picked={values.entry === entry.id}
                      showFullDate
                      onPick={(id) => set({ day: "", entry: id })}
                    />
                  ))}
                </ul>
              </div>
              <Pager
                info={{ page: feed.state.data.page, pageSize: feed.state.data.pageSize, total: feed.state.data.total }}
                onPage={(next) => set({ page: String(next) })}
              />
            </>
          ) : null}
        </div>
      ) : (
        <div className="flex min-w-0 flex-col gap-4">
          {months.state.status === "loading" ? <LoadingCard className="h-40" /> : null}
          {months.state.status === "error" ? (
            <ErrorPanel message={t("failed")} retryLabel={t("retry")} onRetry={months.reload} />
          ) : null}
          {monthList && monthList.length === 0 ? <EmptyPanel message={t("empty")} /> : null}
          {monthList?.map(({ month, count }) => (
            <MonthSection
              key={month}
              month={month}
              count={count}
              title={formatMonthYear(`${month}-15T12:00:00Z`, locale)}
              open={toggled[month] ?? month === startOpen}
              onToggle={() => setToggled((current) => ({ ...current, [month]: !(current[month] ?? month === startOpen) }))}
              kind={values}
              onPickDay={pickDay}
            />
          ))}
        </div>
      )}

      <DaySheet values={values} set={set} onEntryRestored={feed.reload} />
    </div>
  );
}
