"use client";

import { useCallback, useMemo } from "react";
import { useLocale, useTranslations } from "next-intl";
import { formatDate, formatWeekday } from "@/lib/format";
import { useLoad } from "@/lib/hooks/use-load";
import { CloseIcon } from "@/components/ui/icons";
import { ModalSheet } from "@/components/ui/ModalSheet";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { IconButton } from "../kit/Button";
import { EmptyPanel, ErrorPanel, LoadingCard } from "../kit/LoadState";
import { Pager } from "../kit/Pager";
import { pageNumber } from "../kit/url-filters";
import { AuditEntryDetail } from "./AuditEntryDetail";
import { AuditEntryRow, AuditGroupIcon } from "./AuditEntryRow";
import { fetchEntries } from "./audit-api";
import { groupByKind, type AuditSet, type AuditSide, type AuditValues } from "./audit-rules";

/** Slide-over sheet for a picked day (or a single entry picked directly from the live feed). */
export function DaySheet({ side, values, set, onEntryRestored }: { side: AuditSide; values: AuditValues; set: AuditSet; onEntryRestored?: () => void }) {
  const t = useTranslations("admin.audit");
  const open = values.day !== "" || values.entry !== "";
  const close = () => set({ day: "", entry: "" });

  return (
    <ModalSheet open={open} onClose={close} label={t("changes.title")} edge="end" fullHeight wide>
      <div className="h-full overflow-y-auto overscroll-contain bg-paper p-4 md:p-5">
        {values.day === "" && values.entry !== "" ? (
          <AuditEntryDetail
            id={values.entry}
            onClose={close}
            onRestored={() => onEntryRestored?.()}
          />
        ) : (
          <DayContent side={side} values={values} set={set} onClose={close} onEntryRestored={onEntryRestored} />
        )}
      </div>
    </ModalSheet>
  );
}

function DayContent({
  side,
  values,
  set,
  onClose,
  onEntryRestored
}: {
  side: AuditSide;
  values: AuditValues;
  set: AuditSet;
  onClose: () => void;
  onEntryRestored?: () => void;
}) {
  const t = useTranslations("admin.audit");
  const locale = useLocale();
  const page = pageNumber(values.page);
  const entries = useLoad(
    useCallback(
      () =>
        fetchEntries({
          side,
          module: values.module || undefined,
          entity: values.entity || undefined,
          action: values.action || undefined,
          from: values.day,
          to: values.day,
          page
        }),
      [side, values.module, values.entity, values.action, values.day, page]
    )
  );
  const items = entries.state.status === "ready" ? entries.state.data.items : null;
  const groups = useMemo(() => (items ? groupByKind(items) : []), [items]);
  const noon = `${values.day}T12:00:00Z`;

  if (values.entry) {
    return (
      <AuditEntryDetail
        id={values.entry}
        onBack={() => set({ entry: "" })}
        onClose={onClose}
        onRestored={() => {
          entries.reload();
          onEntryRestored?.();
        }}
      />
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <header className="flex items-start justify-between gap-3 rounded-card border border-line bg-surface p-4 shadow-soft">
        <div className="flex flex-col gap-1">
          <h2 className="type-section-title m-0">{formatDate(noon, locale)}</h2>
          <p className="m-0 flex flex-wrap items-center gap-2 text-sm text-ink-muted">
            <span>{formatWeekday(noon, locale)}</span>
            {entries.state.status === "ready" ? (
              <StatusBadge tone="info">{t("changes.count", { count: entries.state.data.total })}</StatusBadge>
            ) : null}
          </p>
        </div>
        <IconButton icon={CloseIcon} label={t("close")} onClick={onClose} />
      </header>
      {entries.state.status === "loading" ? <LoadingCard className="h-64" /> : null}
      {entries.state.status === "error" ? (
        <ErrorPanel message={t("failed")} retryLabel={t("retry")} onRetry={entries.reload} />
      ) : null}
      {items && items.length === 0 ? <EmptyPanel message={t("empty")} /> : null}
      {groups.map(({ group, entries: rows }) => (
        <div key={group} className="overflow-hidden rounded-card border border-line bg-surface shadow-soft">
          <h3 className="m-0 flex items-center gap-2 border-b border-line bg-sunken/60 px-4 py-2.5 text-[13px] font-bold text-ink">
            <span aria-hidden="true" className="text-orange-text"><AuditGroupIcon group={group} size={15} /></span>
            <span>{t(`groups.${group}`)}</span>
            <span className="ms-auto text-xs font-semibold tabular-nums text-ink-muted">{rows.length}</span>
          </h3>
          <ul className="m-0 list-none divide-y divide-line p-0">
            {rows.map((entry) => (
              <AuditEntryRow key={entry.id} entry={entry} picked={false} onPick={(id) => set({ entry: id })} />
            ))}
          </ul>
        </div>
      ))}
      {entries.state.status === "ready" ? (
        <Pager
          info={{ page: entries.state.data.page, pageSize: entries.state.data.pageSize, total: entries.state.data.total }}
          onPage={(next) => set({ page: String(next) })}
        />
      ) : null}
    </div>
  );
}
