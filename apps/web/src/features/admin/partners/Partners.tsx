"use client";

import { useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { formatEgp } from "@/lib/format";
import { useLoad } from "@/lib/hooks/use-load";
import { cairoToday } from "../dashboard/dashboard-rules";
import { fetchPartners, type Partner } from "../expenses/expenses-api";
import { actionsColumn, DataTable, type Column } from "../kit/DataTable";
import { GuideBanner } from "../kit/GuideBanner";
import { RowAction } from "../kit/RowAction";
import { PageHeader } from "../kit/PageHeader";
import { useReveal } from "../kit/use-reveal";
import { useUrlFilters } from "../kit/use-url-filters";
import { usePermissions } from "../use-permissions";
import { MonthClosePanel } from "./MonthClosePanel";
import { NewPartnerDialog } from "./NewPartnerDialog";
import { PartnerDetail } from "./PartnerDetail";
import { basisKey, partnerTotals } from "./partner-rules";
import { BoxIcon, CashIcon, PlusIcon, UndoIcon, WalletIcon } from "@/components/ui/icons";
import { Button } from "../kit/Button";

const FILTERS = { partner: "" };

/** ADM-Partners: the partners with their capital and what they are owed, and the picked partner (agreement, financed parts, capital, payouts, statement) below. */
export function Partners() {
  const t = useTranslations("admin.partners");
  const basis = useTranslations("admin.partners.form.bases");
  const locale = useLocale();
  const { has } = usePermissions();
  const { values, set } = useUrlFilters(FILTERS);
  const { state, reload } = useLoad(fetchPartners);
  const [today] = useState(() => cairoToday(new Date()));
  const [creating, setCreating] = useState(false);
  const detailRef = useReveal<HTMLDivElement>(values.partner || null);
  const totals = useMemo(() => (state.status === "ready" ? partnerTotals(state.data) : null), [state]);
  const canManage = has("Finance.ManagePartnerAgreements");
  const money = (value: number) => <span className="whitespace-nowrap">{formatEgp(value, locale)}</span>;

  const columns: Column<Partner>[] = [
    {
      key: "name",
      header: t("columns.name"),
      cell: (partner) => (
        <button
          type="button" aria-current={values.partner === partner.id ? "true" : undefined} onClick={() => set({ partner: partner.id })}
          className={`min-h-8 text-start font-bold ${values.partner === partner.id ? "text-orange-text" : ""}`}
        >
          <span dir="auto" className="[unicode-bidi:isolate]">{partner.name}</span>
        </button>
      )
    },
    { key: "basis", header: t("columns.basis"), cell: (partner) => <span className="whitespace-nowrap">{basis(basisKey(partner.basis))}</span> },
    { key: "percent", header: t("columns.percent"), align: "end", cell: (partner) => t("percent", { percent: partner.defaultPercent }) },
    { key: "capital", header: t("columns.capital"), align: "end", cell: (partner) => money(partner.capitalBalance) },
    { key: "units", header: t("columns.units"), align: "end", cell: (partner) => partner.unsoldFinancedUnits },
    { key: "due", header: t("columns.due"), align: "end", cell: (partner) => <span className={partner.due > 0 ? "font-bold" : "text-ink-muted"}>{money(partner.due)}</span> },
    { key: "active", header: t("columns.active"), cell: (partner) => <span className={partner.isActive ? "" : "text-ink-muted"}>{partner.isActive ? t("active") : t("inactive")}</span> },
    actionsColumn((partner) => (
      <RowAction kind={canManage ? "viewEdit" : "view"} subject={partner.name} current={values.partner === partner.id} onClick={() => set({ partner: partner.id })} />
    ))
  ];

  const kpis = totals
    ? [
        { key: "capital", label: t("kpi.capital"), value: money(totals.capital), icon: CashIcon, accent: "bg-orange/14 text-orange-text" },
        { key: "due", label: t("kpi.due"), value: money(totals.due), icon: WalletIcon, accent: "bg-success/14 text-success" },
        { key: "recoverable", label: t("kpi.recoverable"), value: money(totals.recoverable), icon: UndoIcon, accent: "bg-warning/15 text-warning" },
        { key: "units", label: t("kpi.units"), value: totals.unsoldUnits, icon: BoxIcon, accent: "bg-carbon/10 text-ink" }
      ]
    : [];

  return (
    <>
      <PageHeader
        title={t("title")}
        actions={canManage ? <Button variant="primary" icon={PlusIcon} onClick={() => setCreating(true)}>{t("new")}</Button> : null}
      />
      <GuideBanner title={t("guideTitle")} body={t("guideBody")} />
      {kpis.length > 0 ? (
        <dl className="m-0 grid grid-cols-2 gap-3 xl:grid-cols-4">
          {kpis.map((kpi) => {
            const KpiIcon = kpi.icon;
            return (
              <div key={kpi.key} className="lift flex flex-col justify-between gap-2 rounded-card border border-line bg-surface p-4 shadow-soft">
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-[13px] font-medium text-ink-muted">{kpi.label}</dt>
                  <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-control ${kpi.accent}`}>
                    <KpiIcon size={18} />
                  </span>
                </div>
                <dd className="m-0 text-[21px] font-bold tabular-nums">{kpi.value}</dd>
              </div>
            );
          })}
        </dl>
      ) : null}
      <DataTable label={t("title")} columns={columns} state={state} onRetry={reload} rowKey={(partner) => partner.id} empty={t("empty")} />
      <div ref={detailRef} className="scroll-mt-20 empty:hidden">
        {values.partner ? <PartnerDetail key={values.partner} id={values.partner} today={today} onClose={() => set({ partner: "" })} onChanged={reload} /> : null}
      </div>
      {canManage ? <MonthClosePanel today={today} onClosed={reload} /> : null}
      {creating ? (
        <NewPartnerDialog
          today={today} onClose={() => setCreating(false)}
          onCreated={(partner) => {
            setCreating(false);
            reload();
            set({ partner: partner.id });
          }}
        />
      ) : null}
    </>
  );
}
