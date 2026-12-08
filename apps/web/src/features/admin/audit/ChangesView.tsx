"use client";

import { useCallback, useState, type ReactNode } from "react";
import { useLocale, useTranslations } from "next-intl";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ClockIcon, LayersIcon, RefreshIcon } from "@/components/ui/icons";
import { formatMonthYear } from "@/lib/format";
import { useLoad } from "@/lib/hooks/use-load";
import { Button } from "../kit/Button";
import { DateField } from "../kit/DateField";
import { FilterBar, FilterSelect, QuickPill } from "../kit/FilterBar";
import { EmptyPanel, ErrorPanel, LoadingCard } from "../kit/LoadState";
import { Pager } from "../kit/Pager";
import { SectionCard } from "../kit/SectionCard";
import { pageNumber } from "../kit/url-filters";
import { AuditEntryRow } from "./AuditEntryRow";
import { DaySheet } from "./DaySheet";
import { MonthSection } from "./MonthSection";
import { fetchAuditFilters, fetchEntries, fetchMonths } from "./audit-api";
import { defaultOpenMonth, type AuditSet, type AuditSide, type AuditValues } from "./audit-rules";
import { useAuditLabels } from "./use-audit-labels";

const QUICK_ACTIONS = ["", "Created", "Updated", "SoftDeleted", "Deleted", "ValuesRestored"] as const;
const MODES = [{ key: "feed", icon: LayersIcon }, { key: "calendar", icon: ClockIcon }] as const;
type Mode = (typeof MODES)[number]["key"];

/**
 * The data changes of one side: one filter panel (the view tabs and action pills over the kind, table and dates), then either the
 * latest changes as one list panel or the archive month → day; an entry or a day opens in the side sheet.
 */
export function ChangesView({ side, values, set, tabs }: { side: AuditSide; values: AuditValues; set: AuditSet; tabs: ReactNode }) {
  const t = useTranslations("admin.audit");
  const locale = useLocale();
  const labels = useAuditLabels();
  const [mode, setMode] = useState<Mode>("feed");
  const [toggled, setToggled] = useState<Readonly<Record<string, boolean>>>({});

  const page = pageNumber(values.page);
  const filters = useLoad(useCallback(() => fetchAuditFilters(), []));
  const kind = { side, module: values.module || undefined, entity: values.entity || undefined, action: values.action || undefined };

  const feed = useLoad(
    useCallback(
      () => fetchEntries({ side, module: values.module || undefined, entity: values.entity || undefined, action: values.action || undefined, from: values.from || undefined, to: values.to || undefined, page }),
      [side, values.module, values.entity, values.action, values.from, values.to, page]
    )
  );
  const months = useLoad(
    useCallback(
      () => fetchMonths({ side, module: values.module || undefined, entity: values.entity || undefined, action: values.action || undefined }),
      [side, values.module, values.entity, values.action]
    )
  );

  const options = filters.state.status === "ready" ? filters.state.data : { modules: [], entities: [], actions: [] };
  const monthList = months.state.status === "ready" ? months.state.data : null;
  const startOpen = monthList ? defaultOpenMonth(monthList, values.day) : "";
  const hasFilters = Boolean(values.module || values.entity || values.action || values.from || values.to);
  const narrow = (changes: Partial<AuditValues>) => set({ ...changes, page: "1", entry: "" });

  return (
    <div className="flex flex-col gap-4">
      <FilterBar
        pills={
          <>
            {tabs}
            <span aria-hidden="true" className="mx-1 h-6 w-px bg-line max-sm:hidden" />
            {QUICK_ACTIONS.map((action) => (
              <QuickPill key={action || "all"} active={values.action === action} onClick={() => narrow({ action })}>
                {action === "" ? t("filters.all") : labels.action(action)}
              </QuickPill>
            ))}
          </>
        }
        actions={
          <div role="group" aria-label={t("modes.label")} className="flex items-center gap-1 rounded-control border border-line bg-paper p-1 max-sm:w-full">
            {MODES.map(({ key, icon: Icon }) => (
              <button
                key={key} type="button" aria-pressed={mode === key} onClick={() => setMode(key)}
                className={`inline-flex min-h-9 items-center justify-center gap-1.5 whitespace-nowrap rounded-[8px] px-3 text-xs font-bold transition-colors max-sm:flex-1 ${
                  mode === key ? "bg-surface text-ink shadow-soft ring-1 ring-line" : "text-ink-muted hover:text-ink"
                }`}
              >
                <Icon size={14} />
                {t(`modes.${key}`)}
              </button>
            ))}
          </div>
        }
      >
        {/* Two per row on phones, one line on wider screens. */}
        <div className="grid w-full grid-cols-2 items-end gap-2 sm:flex sm:w-auto sm:flex-wrap [&_select]:w-full">
          <FilterSelect
            titled label={t("filters.module")} value={values.module} onChange={(module) => narrow({ module })}
            options={[{ value: "", label: t("filters.all") }, ...options.modules.map((m) => ({ value: m, label: labels.module(m) }))]}
          />
          <FilterSelect
            titled label={t("filters.entity")} value={values.entity} onChange={(entity) => narrow({ entity })}
            options={[{ value: "", label: t("filters.all") }, ...options.entities.map((e) => ({ value: e, label: labels.entity(e) }))]}
          />
          {mode === "feed" ? (
            <>
              <div className="min-w-0 sm:w-40"><DateField label={t("filters.from")} name="audit-from" value={values.from} onChange={(from) => narrow({ from })} /></div>
              <div className="min-w-0 sm:w-40"><DateField label={t("filters.to")} name="audit-to" value={values.to} onChange={(to) => narrow({ to })} /></div>
            </>
          ) : null}
        </div>
        {hasFilters ? (
          <Button type="button" variant="ghost" size="sm" icon={RefreshIcon} onClick={() => narrow({ module: "", entity: "", action: "", from: "", to: "" })}>
            {t("clearFilters")}
          </Button>
        ) : null}
      </FilterBar>

      {mode === "feed" ? (
        <div className="flex min-w-0 flex-col gap-3">
          {feed.state.status === "loading" ? <LoadingCard className="h-64" /> : null}
          {feed.state.status === "error" ? <ErrorPanel message={t("failed")} retryLabel={t("retry")} onRetry={feed.reload} /> : null}
          {feed.state.status === "ready" && feed.state.data.items.length === 0 ? <EmptyPanel message={t(`emptySide.${side}`)} /> : null}
          {feed.state.status === "ready" && feed.state.data.items.length > 0 ? (
            <>
              <SectionCard
                flush title={t(`feed.${side}`)} icon={LayersIcon}
                actions={<StatusBadge tone="neutral">{t("changes.count", { count: feed.state.data.total })}</StatusBadge>}
              >
                <ul className="m-0 list-none divide-y divide-line p-0">
                  {feed.state.data.items.map((entry) => (
                    <AuditEntryRow key={entry.id} entry={entry} picked={values.entry === entry.id} showFullDate onPick={(id) => set({ day: "", entry: id })} />
                  ))}
                </ul>
              </SectionCard>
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
          {months.state.status === "error" ? <ErrorPanel message={t("failed")} retryLabel={t("retry")} onRetry={months.reload} /> : null}
          {monthList && monthList.length === 0 ? <EmptyPanel message={t(`emptySide.${side}`)} /> : null}
          {monthList?.map(({ month, count }) => (
            <MonthSection
              key={month} month={month} count={count} title={formatMonthYear(`${month}-15T12:00:00Z`, locale)}
              open={toggled[month] ?? month === startOpen}
              onToggle={() => setToggled((current) => ({ ...current, [month]: !(current[month] ?? month === startOpen) }))}
              kind={kind} onPickDay={(day) => set({ day, entry: "", page: "1" })}
            />
          ))}
        </div>
      )}

      <DaySheet side={side} values={values} set={set} onEntryRestored={feed.reload} />
    </div>
  );
}
