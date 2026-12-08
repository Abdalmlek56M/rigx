"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { PolicyBody } from "@/features/policies/PolicyBody";
import { ChevronDownIcon, ClockIcon } from "@/components/ui/icons";
import { formatDateTimeFull } from "@/lib/format";
import { Button } from "../kit/Button";
import type { Policy } from "./policies-api";
import { PolicyStatusBadge } from "./PolicyStatusBadge";

/** Interactive version history timeline: inspect the full Arabic/English text of any archived or published policy version. */
export function PolicyHistory({ versions }: { versions: readonly Policy[] }) {
  const t = useTranslations("admin.policies");
  const locale = useLocale();
  const [openId, setOpenId] = useState<string | null>(null);

  return (
    <section className="flex flex-col gap-3 border-t border-line pt-4">
      <div className="flex items-center gap-2">
        <span aria-hidden="true" className="text-orange-text"><ClockIcon size={16} /></span>
        <h3 className="m-0 text-[15px] font-bold">{t("history")}</h3>
        <span className="text-xs font-semibold tabular-nums text-ink-muted">({versions.length})</span>
      </div>

      {versions.length === 0 ? (
        <p className="m-0 rounded-card border border-dashed border-line bg-paper/60 p-4 text-sm text-ink-muted">{t("noVersions")}</p>
      ) : (
        <ul className="m-0 flex list-none flex-col gap-2 p-0">
          {versions.map((version) => {
            const expanded = openId === version.id;
            return (
              <li key={version.id} className="overflow-hidden rounded-card border border-line bg-paper/55">
                <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5">
                  <div className="flex flex-wrap items-center gap-2.5 text-sm">
                    <span className="rounded-md border border-line bg-surface px-2 py-0.5 text-xs font-bold tabular-nums">
                      {t("version", { version: version.versionNumber })}
                    </span>
                    <PolicyStatusBadge status={version.status} />
                    <span className="text-xs text-ink-muted">
                      {formatDateTimeFull(version.publishedAtUtc ?? version.updatedAtUtc, locale)}
                    </span>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    icon={ChevronDownIcon}
                    onClick={() => setOpenId(expanded ? null : version.id)}
                  >
                    {expanded ? t("hideVersion") : t("inspectVersion")}
                  </Button>
                </div>

                {expanded ? (
                  <div className="grid gap-3 border-t border-line bg-surface p-4 lg:grid-cols-2">
                    <div dir="rtl" className="flex flex-col gap-2 rounded-control border border-line bg-paper/70 p-3.5">
                      <b className="text-sm">{version.titleAr || "—"}</b>
                      {version.bodyAr.trim() ? <PolicyBody body={version.bodyAr} /> : <span className="text-xs text-ink-muted">{t("previewEmpty")}</span>}
                    </div>
                    <div dir="ltr" className="flex flex-col gap-2 rounded-control border border-line bg-paper/70 p-3.5">
                      <b className="text-sm">{version.titleEn || "—"}</b>
                      {version.bodyEn.trim() ? <PolicyBody body={version.bodyEn} /> : <span className="text-xs text-ink-muted">{t("previewEmpty")}</span>}
                    </div>
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
