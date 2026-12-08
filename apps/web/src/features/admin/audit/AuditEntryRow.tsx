"use client";

import { useLocale, useTranslations } from "next-intl";
import {
  BoxIcon,
  CartIcon,
  ChevronStartIcon,
  ClipboardIcon,
  DocumentIcon,
  GearIcon,
  HandshakeIcon,
  KeyIcon,
  TagIcon,
  UserIcon,
  UsersIcon,
  WalletIcon
} from "@/components/ui/icons";
import { formatDateTime, formatTime } from "@/lib/format";
import { AuditActionBadge } from "./AuditActionBadge";
import type { AuditEntry } from "./audit-api";
import { auditGroup, diffRows, entryTitle, type AuditGroup } from "./audit-rules";
import { useAuditLabels } from "./use-audit-labels";

export function AuditGroupIcon({ group, size = 17 }: { group: AuditGroup; size?: number }) {
  switch (group) {
    case "sales":
      return <CartIcon size={size} />;
    case "stock":
      return <BoxIcon size={size} />;
    case "money":
      return <WalletIcon size={size} />;
    case "partners":
      return <HandshakeIcon size={size} />;
    case "catalog":
      return <TagIcon size={size} />;
    case "content":
      return <DocumentIcon size={size} />;
    case "customers":
      return <UsersIcon size={size} />;
    case "accounts":
      return <KeyIcon size={size} />;
    case "settings":
      return <GearIcon size={size} />;
    default:
      return <ClipboardIcon size={size} />;
  }
}

/** Rich scannable activity row: group icon, action badge, entity & record title, changed-fields preview, actor pill, timestamp, and inspect chevron. */
export function AuditEntryRow({
  entry,
  picked,
  showFullDate = false,
  onPick
}: {
  entry: AuditEntry;
  picked: boolean;
  showFullDate?: boolean;
  onPick: (id: string) => void;
}) {
  const t = useTranslations("admin.audit");
  const labels = useAuditLabels();
  const locale = useLocale();
  const title = entryTitle(entry.changes);
  const group = auditGroup(entry.entity);
  const changed = diffRows(entry.changes);
  const fieldPreview = changed
    .slice(0, 3)
    .map((row) => labels.field(row.field))
    .join("، ");
  const actor = entry.actorName ?? labels.actor(entry.actorKind);

  return (
    <li>
      <button
        type="button"
        aria-current={picked ? "true" : undefined}
        onClick={() => onPick(entry.id)}
        className={`group flex w-full min-w-0 items-center gap-3.5 px-4 py-3.5 text-start transition-colors hover:bg-paper/80 ${
          picked ? "bg-orange-soft/75 hover:bg-orange-soft/75" : ""
        }`}
      >
        <span
          aria-hidden="true"
          className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-line bg-paper text-orange-text transition-colors group-hover:border-orange/40"
        >
          <AuditGroupIcon group={group} size={18} />
        </span>

        <span className="flex min-w-0 flex-1 flex-col gap-1">
          <span className="flex flex-wrap items-center gap-2">
            <AuditActionBadge action={entry.action} />
            <span className="text-sm font-bold text-ink">{labels.entity(entry.entity)}</span>
            {title ? (
              <span className="rounded-md border border-line bg-paper px-2 py-0.5 text-xs font-semibold text-ink">
                <span dir="auto" className="[overflow-wrap:anywhere]">{title}</span>
              </span>
            ) : null}
          </span>

          <span className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-muted">
            <span className="inline-flex items-center gap-1 font-medium text-ink/85">
              <UserIcon size={13} />
              <span>{actor}</span>
            </span>
            {changed.length > 0 ? (
              <span className="truncate">
                {t("changedFieldsCount", { count: changed.length })}: <b className="font-semibold text-ink/80">{fieldPreview}</b>
                {changed.length > 3 ? "…" : ""}
              </span>
            ) : null}
          </span>
        </span>

        <span className="flex shrink-0 items-center gap-2.5">
          <span className="whitespace-nowrap text-xs font-medium tabular-nums text-ink-muted">
            {showFullDate ? formatDateTime(entry.occurredAtUtc, locale) : formatTime(entry.occurredAtUtc, locale)}
          </span>
          <span
            aria-hidden="true"
            className="flex size-7 items-center justify-center rounded-lg border border-line bg-surface text-ink-muted transition-colors group-hover:border-orange/50 group-hover:text-orange-text ltr:rotate-180"
          >
            <ChevronStartIcon size={14} />
          </span>
        </span>
      </button>
    </li>
  );
}
