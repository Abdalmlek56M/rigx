"use client";

import { useTranslations } from "next-intl";
import { ClipboardIcon, ShieldIcon } from "@/components/ui/icons";
import { PageHeader } from "../kit/PageHeader";
import { useUrlFilters } from "../kit/use-url-filters";
import { ChangesView } from "./ChangesView";
import { SecurityView } from "./SecurityView";
import { AUDIT_FILTERS, auditView, type AuditView } from "./audit-rules";

/** ADM-Audit: unified Activity & Security Supervision Center with segmented tabs (`Data & Operations` | `Sign-in & Security`). */
export function AuditScreen() {
  const t = useTranslations("admin.audit");
  const { values, set } = useUrlFilters(AUDIT_FILTERS);
  const view = auditView(values.view);

  function switchView(next: AuditView) {
    set({ view: next, entry: "", day: "", page: "1" });
  }

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title={t("title")}
        subtitle={t("subtitle")}
        actions={
          <div role="tablist" aria-label={t("viewLabel")} className="flex items-center gap-1 rounded-card border border-line bg-surface p-1 shadow-soft">
            <button
              type="button"
              role="tab"
              aria-selected={view === "changes"}
              onClick={() => switchView("changes")}
              className={`inline-flex min-h-10 items-center gap-2 rounded-control px-4 text-sm font-bold transition-colors ${
                view === "changes" ? "surface-strong" : "text-ink-muted hover:text-ink"
              }`}
            >
              <ClipboardIcon size={16} />
              <span>{t("views.changes")}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={view === "security"}
              onClick={() => switchView("security")}
              className={`inline-flex min-h-10 items-center gap-2 rounded-control px-4 text-sm font-bold transition-colors ${
                view === "security" ? "surface-strong" : "text-ink-muted hover:text-ink"
              }`}
            >
              <ShieldIcon size={16} />
              <span>{t("views.security")}</span>
            </button>
          </div>
        }
      />

      {view === "changes" ? <ChangesView values={values} set={set} /> : <SecurityView values={values} set={set} />}
    </div>
  );
}
