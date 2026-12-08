"use client";

import { useTranslations } from "next-intl";
import { PageHeader } from "../kit/PageHeader";
import { useUrlFilters } from "../kit/use-url-filters";
import { AuditSideSwitch, AuditViewTabs } from "./AuditSwitches";
import { ChangesView } from "./ChangesView";
import { SecurityView } from "./SecurityView";
import { AUDIT_FILTERS, auditSide, auditView, type AuditSide, type AuditView } from "./audit-rules";

/** Filters that belong to one view or one side; switching either starts them over (the date range stays). */
const FRESH = { module: "", entity: "", action: "", eventType: "", outcome: "", search: "", entry: "", day: "", page: "1" };

/**
 * ADM-Audit: the logs split in two sides, the store team's work and the store's own (customers, guests, background jobs), each with
 * its data changes (feed or month → day archive) and its sign-in and security events.
 */
export function AuditScreen() {
  const t = useTranslations("admin.audit");
  const { values, set } = useUrlFilters(AUDIT_FILTERS);
  const side = auditSide(values.side);
  const view = auditView(values.view);
  const tabs = <AuditViewTabs view={view} onChange={(next: AuditView) => set({ ...FRESH, view: next })} />;

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={t("title")} subtitle={t("subtitle")} />
      <AuditSideSwitch side={side} onChange={(next: AuditSide) => set({ ...FRESH, side: next })} />
      <div key={side} className="swap-in flex min-w-0 flex-col">
        {view === "changes" ? (
          <ChangesView side={side} values={values} set={set} tabs={tabs} />
        ) : (
          <SecurityView side={side} values={values} set={set} tabs={tabs} />
        )}
      </div>
    </div>
  );
}
