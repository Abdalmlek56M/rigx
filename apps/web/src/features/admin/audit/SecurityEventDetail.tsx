"use client";

import { useLocale, useTranslations } from "next-intl";
import { cardClass } from "@/components/ui/Card";
import { CloseIcon, ShieldIcon } from "@/components/ui/icons";
import { formatDateTimeFull } from "@/lib/format";
import { IconButton } from "../kit/Button";
import { AuditField as Row } from "./AuditField";
import { AuditOutcomeBadge } from "./AuditOutcomeBadge";
import type { SecurityEvent } from "./audit-api";
import { humanizeSecurityEvent } from "./audit-rules";
import { useAuditLabels } from "./use-audit-labels";

const METADATA_LABELS: Readonly<Record<string, { ar: string; en: string }>> = {
  provider: { ar: "المزوّد", en: "Provider" },
  method: { ar: "الطريقة", en: "Method" },
  channel: { ar: "القناة", en: "Channel" },
  reason: { ar: "السبب", en: "Reason" },
  policy: { ar: "السياسة", en: "Policy" },
  kind: { ar: "النوع", en: "Kind" },
  section: { ar: "القسم", en: "Section" },
  sections: { ar: "الأقسام", en: "Sections" },
  dataset: { ar: "البيانات", en: "Dataset" },
  format: { ar: "الصيغة", en: "Format" },
  rows: { ar: "عدد السجلات", en: "Rows" },
  from: { ar: "من", en: "From" },
  to: { ar: "إلى", en: "To" },
  error: { ar: "الخطأ", en: "Error" },
  backupRunId: { ar: "رقم النسخة", en: "Backup ID" },
  id: { ar: "المعرّف", en: "ID" }
};

function metadataLabel(key: string, locale: string): string | null {
  if (!Object.hasOwn(METADATA_LABELS, key)) return null;
  const label = METADATA_LABELS[key]!;
  return locale === "en" ? label.en : label.ar;
}

/** Detailed security & sign-in event inspector inside a slide-over drawer. */
export function SecurityEventDetail({ event, onClose }: { event: SecurityEvent; onClose: () => void }) {
  const t = useTranslations("admin.audit");
  const labels = useAuditLabels();
  const locale = useLocale();
  const metadata = Object.entries(event.metadata);

  return (
    <section className={cardClass({ padding: "lg", className: "gap-4" })}>
      <header className="flex items-start justify-between gap-3 border-b border-line pb-3.5">
        <div className="flex items-start gap-3">
          <span aria-hidden="true" className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-orange-soft text-orange-text">
            <ShieldIcon size={21} />
          </span>
          <div className="flex flex-col gap-1">
            <div className="flex flex-wrap items-center gap-2">
              <AuditOutcomeBadge outcome={event.outcome} />
              <span dir="ltr" className="font-mono text-xs text-ink-muted">{event.eventType}</span>
            </div>
            <h2 className="m-0 text-base font-bold text-ink">{humanizeSecurityEvent(event.eventType, locale)}</h2>
          </div>
        </div>
        <IconButton icon={CloseIcon} label={t("close")} onClick={onClose} />
      </header>

      <dl className="m-0 grid gap-2.5 sm:grid-cols-2">
        <Row label={t("columns.time")} value={formatDateTimeFull(event.occurredAtUtc, locale)} />
        <Row label={t("security.actorKind")} value={labels.actor(event.actorKind)} />
        <Row label={t("columns.actor")} value={event.actorName} />
        <Row label={t("columns.subject")} value={event.subjectName} />
        <Row label={t("security.id")} value={event.id} mono />
        <Row label={t("security.correlation")} value={event.correlationId} mono />
        <Row label={t("security.actorId")} value={event.actorUserAccountId} mono />
        <Row label={t("security.subjectId")} value={event.subjectUserAccountId} mono />
      </dl>

      <div className="flex flex-col gap-2.5 border-t border-line pt-3.5">
        <h3 className="m-0 text-[15px] font-bold">{t("security.metadata")}</h3>
        {metadata.length === 0 ? (
          <p className="m-0 rounded-card border border-dashed border-line bg-paper/60 p-4 text-sm text-ink-muted">
            {t("security.noMetadata")}
          </p>
        ) : (
          <ul className="m-0 flex list-none flex-col gap-2 p-0">
            {metadata.map(([key, value]) => {
              const friendly = metadataLabel(key, locale);
              return (
                <li
                  key={key}
                  className="grid gap-1.5 rounded-control border border-line bg-paper/75 px-3.5 py-2.5 text-sm sm:grid-cols-[200px_minmax(0,1fr)]"
                >
                  <span className="flex flex-col gap-0.5">
                    {friendly ? <span className="text-xs font-bold text-ink">{friendly}</span> : null}
                    <span dir="ltr" className="font-mono text-[11px] font-semibold text-ink-muted">{key}</span>
                  </span>
                  <span dir="auto" className="font-semibold text-ink [overflow-wrap:anywhere]">{value}</span>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
