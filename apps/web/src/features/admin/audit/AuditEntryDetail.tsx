"use client";

import { useCallback, useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { cardClass } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/StatusBadge";
import type { StatusTone } from "@/components/ui/status-badge-rules";
import { ArrowBackIcon, ArrowEndIcon, CheckIcon, CloseIcon, CopyIcon } from "@/components/ui/icons";
import { formatDateTimeFull } from "@/lib/format";
import { useLoad } from "@/lib/hooks/use-load";
import { Button, IconButton } from "../kit/Button";
import { ErrorPanel, LoadingCard } from "../kit/LoadState";
import { usePermissions } from "../use-permissions";
import { AuditActionBadge } from "./AuditActionBadge";
import { AuditGroupIcon } from "./AuditEntryRow";
import { AuditField as Row } from "./AuditField";
import { AuditRestore } from "./AuditRestore";
import { fetchEntry } from "./audit-api";
import { auditGroup, deviceOf, diffRows, entryTitle, shortId, type AuditValue, type DiffRow, type DiffStatus } from "./audit-rules";
import { useAuditLabels } from "./use-audit-labels";

/** Executive data-change inspector: actor/device/IP metadata tiles, diff counters, side-by-side Before → After cards, and safe value restore. */
export function AuditEntryDetail({
  id,
  onClose,
  onBack,
  onRestored
}: {
  id: string;
  onClose: () => void;
  /** Optional "back to day list" callback when opened inside DaySheet. */
  onBack?: () => void;
  onRestored: () => void;
}) {
  const t = useTranslations("admin.audit");
  const labels = useAuditLabels();
  const locale = useLocale();
  const load = useCallback(() => fetchEntry(id), [id]);
  const { state, reload } = useLoad(load);
  const { has } = usePermissions();
  const [copied, setCopied] = useState(false);

  const linkedNames = useMemo(
    () => new Map(Object.entries(state.status === "ready" ? state.data.linkedNames : {})),
    [state]
  );

  if (state.status === "loading") return <LoadingCard className="h-64" />;
  if (state.status === "error") return <ErrorPanel message={t("failed")} retryLabel={t("retry")} onRetry={reload} />;

  const entry = state.data;
  const rows = diffRows(entry.changes);
  const title = entryTitle(entry.changes);
  const group = auditGroup(entry.entity);
  const device = deviceOf(entry.device);
  const deviceText = !entry.device
    ? null
    : device?.browser && device.os
      ? t("device.full", { browser: device.browser, os: device.os })
      : device?.browser ?? device?.os ?? t("device.unknown");

  const changedCount = rows.filter((r) => r.status === "changed").length;
  const addedCount = rows.filter((r) => r.status === "added").length;
  const removedCount = rows.filter((r) => r.status === "removed").length;

  function copyId() {
    navigator.clipboard?.writeText(entry.id).then(() => {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    }).catch(() => undefined);
  }

  return (
    <section className={cardClass({ padding: "lg", className: "gap-4" })} aria-label={t("changes.title")}>
      {/* Top Navigation & Identity Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
        <div className="flex items-center gap-2">
          {onBack ? (
            <Button type="button" size="sm" variant="secondary" icon={ArrowBackIcon} onClick={onBack}>
              {t("backToList")}
            </Button>
          ) : null}
          <button
            type="button"
            onClick={copyId}
            className="inline-flex items-center gap-1.5 rounded-md border border-line bg-paper px-2.5 py-1 font-mono text-xs font-semibold text-ink-muted transition-colors hover:border-orange/50 hover:text-ink"
          >
            <span dir="ltr">#{shortId(entry.id)}</span>
            {copied ? <CheckIcon size={13} /> : <CopyIcon size={13} />}
          </button>
        </div>
        <IconButton icon={CloseIcon} label={t("close")} onClick={onClose} />
      </div>

      <header className="flex items-start gap-3.5">
        <span aria-hidden="true" className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-orange-soft text-orange-text">
          <AuditGroupIcon group={group} size={22} />
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <AuditActionBadge action={entry.action} />
            <span className="rounded-md bg-paper px-2 py-0.5 text-xs font-semibold text-ink-muted ring-1 ring-line">
              {t(`groups.${group}`)}
            </span>
          </div>
          <h2 className="m-0 text-lg font-bold text-ink">
            {labels.entity(entry.entity)}
            {title ? (
              <span className="font-semibold text-orange-text">
                {" "}«<span dir="auto" className="[overflow-wrap:anywhere]">{title}</span>»
              </span>
            ) : null}
          </h2>
        </div>
      </header>

      <dl className="m-0 grid gap-2.5 sm:grid-cols-2">
        <Row label={t("changes.time")} value={formatDateTimeFull(entry.occurredAtUtc, locale)} />
        <Row label={t("changes.actor")} value={entry.actorName ?? labels.actor(entry.actorKind)} />
        <Row label={t("changes.device")} value={deviceText} />
        <Row label={t("changes.ip")} value={entry.actorIp} mono />
      </dl>

      {entry.restoredFromEntryId ? (
        <div className="rounded-control border border-orange/30 bg-orange-soft/60 px-3.5 py-2.5 text-xs font-semibold text-orange-text">
          {t("changes.restored")}
        </div>
      ) : null}

      <div className="flex flex-col gap-3 border-t border-line pt-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="m-0 text-[15px] font-bold">{t("changes.fields")}</h3>
          <div className="flex flex-wrap items-center gap-1.5">
            {changedCount > 0 ? <StatusBadge tone="warning">{t("diff.changed")}: {changedCount}</StatusBadge> : null}
            {addedCount > 0 ? <StatusBadge tone="success">{t("diff.added")}: {addedCount}</StatusBadge> : null}
            {removedCount > 0 ? <StatusBadge tone="danger">{t("diff.removed")}: {removedCount}</StatusBadge> : null}
          </div>
        </div>

        {rows.length === 0 ? (
          <p className="m-0 rounded-card border border-dashed border-line bg-paper/60 p-4 text-sm text-ink-muted">{t("changes.noChanges")}</p>
        ) : (
          <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
            {rows.map((row) => (
              <DiffItem key={row.field} entity={entry.entity} row={row} linkedNames={linkedNames} />
            ))}
          </ul>
        )}
      </div>

      {has("Audit.Restore") && entry.canRestore && rows.length > 0 ? (
        <AuditRestore
          id={entry.id}
          onRestored={() => {
            reload();
            onRestored();
          }}
        />
      ) : null}
    </section>
  );
}

const STATUS_TONE: Record<DiffStatus, { item: string; chip: StatusTone }> = {
  changed: { item: "border-orange/35", chip: "warning" },
  added: { item: "border-success/35", chip: "success" },
  removed: { item: "border-error/35", chip: "danger" }
};

function DiffItem({ entity, row, linkedNames }: { entity: string; row: DiffRow; linkedNames: ReadonlyMap<string, string> }) {
  const t = useTranslations("admin.audit");
  const labels = useAuditLabels();
  const tone = STATUS_TONE[row.status];
  const name = (text: string) => labels.value(entity, row.field, text);
  const linkSwap =
    row.status === "changed" &&
    row.before.kind === "linked" &&
    row.after.kind === "linked" &&
    !(isNamed(row.before, linkedNames) && isNamed(row.after, linkedNames));

  return (
    <li className={`flex flex-col gap-2.5 rounded-card border bg-surface p-3.5 ${tone.item}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-sm font-bold text-ink">{labels.field(row.field)}</span>
        <StatusBadge tone={tone.chip}>{t(`diff.${row.status}`)}</StatusBadge>
      </div>
      {linkSwap ? (
        <p className="m-0 text-sm text-ink-muted">{t("diff.linkedChanged")}</p>
      ) : row.status === "changed" ? (
        <div className="grid items-stretch gap-2 text-sm sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
          <Side label={t("changes.before")} value={row.before} name={name} linkedNames={linkedNames} variant="before" />
          <span aria-hidden="true" className="hidden items-center justify-center text-ink-muted sm:flex">
            <ArrowEndIcon size={15} />
          </span>
          <Side label={t("changes.after")} value={row.after} name={name} linkedNames={linkedNames} variant="after" />
        </div>
      ) : row.status === "added" ? (
        <Side label={t("changes.after")} value={row.after} name={name} linkedNames={linkedNames} variant="after" />
      ) : (
        <Side label={t("changes.before")} value={row.before} name={name} linkedNames={linkedNames} variant="before" />
      )}
    </li>
  );
}

const isNamed = (value: AuditValue, linkedNames: ReadonlyMap<string, string>) =>
  value.kind === "linked" && value.ids.every((id) => linkedNames.has(id));

function Side({
  label,
  value,
  name,
  linkedNames,
  variant
}: {
  label: string;
  value: AuditValue;
  name: (text: string) => string;
  linkedNames: ReadonlyMap<string, string>;
  variant: "before" | "after";
}) {
  const box =
    variant === "before"
      ? "border-error/20 bg-error/5"
      : "border-success/30 bg-success/10";
  return (
    <div className={`flex min-w-0 flex-col gap-1 rounded-control border px-3 py-2 ${box}`}>
      <span className="text-[11px] font-bold text-ink-muted">{label}</span>
      <ValueText value={value} name={name} linkedNames={linkedNames} struck={variant === "before"} />
    </div>
  );
}

function ValueText({
  value,
  name,
  linkedNames,
  struck = false
}: {
  value: AuditValue;
  name: (text: string) => string;
  linkedNames: ReadonlyMap<string, string>;
  struck?: boolean;
}) {
  const t = useTranslations("admin.audit.diff");
  const locale = useLocale();
  const tone = struck ? "text-ink-muted line-through" : "font-bold text-ink";
  switch (value.kind) {
    case "data":
      return (
        <pre
          dir="ltr"
          className={`m-0 max-h-48 overflow-auto whitespace-pre-wrap rounded-control bg-surface p-2 font-mono text-xs [overflow-wrap:anywhere] ${
            struck ? "text-ink-muted" : "text-ink"
          }`}
        >
          {value.text}
        </pre>
      );
    case "text":
      return <span dir="auto" className={`text-sm [overflow-wrap:anywhere] ${tone}`}>{name(value.text)}</span>;
    case "time":
      return <span className={`text-sm ${tone}`}>{formatDateTimeFull(value.iso, locale)}</span>;
    case "linked":
      return (
        <span dir="auto" className={`text-sm [overflow-wrap:anywhere] ${tone}`}>
          {isNamed(value, linkedNames) ? value.ids.map((id) => linkedNames.get(id)).join("، ") : t("linked")}
        </span>
      );
    default:
      return <span className={`text-sm ${tone}`}>{t(value.kind)}</span>;
  }
}
