"use client";

import { useCallback, useState } from "react";
import { useTranslations } from "next-intl";
import { useLoad } from "@/lib/hooks/use-load";
import { ErrorPanel, LoadingCard } from "../kit/LoadState";
import { PageHeader } from "../kit/PageHeader";
import { useUrlFilters } from "../kit/use-url-filters";
import { AccountsPanel, AgingPanel, DemandPanel, PartnersPanel } from "./StockPanels";
import { CategoriesPanel, ConditionPanel, LeadSourcesPanel, UsagesPanel } from "./BreakdownPanels";
import { CommandCenter } from "./CommandCenter";
import { fetchDashboard, type AdminDashboard } from "./dashboard-api";
import { cairoToday, parsePeriod, periodRange, type DateRange, type Period } from "./dashboard-rules";
import { KpiCards } from "./KpiCards";
import { PeriodSwitch } from "./PeriodSwitch";
import { SalesChart } from "./SalesChart";

const FILTERS = { period: "month", from: "", to: "" };

function Skeleton() {
  return (
    <div aria-hidden="true" className="flex flex-col gap-4">
      <LoadingCard className="h-64" />
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, index) => <LoadingCard key={index} className="h-[124px]" />)}
      </div>
      <LoadingCard className="h-80" />
    </div>
  );
}

function Content({ from, to }: DateRange) {
  const t = useTranslations("admin.dashboard");
  const load = useCallback(() => fetchDashboard({ from, to }), [from, to]);
  const { state, reload } = useLoad<AdminDashboard>(load);

  if (state.status === "loading") return <div role="status" aria-label={t("loading")}><Skeleton /></div>;
  if (state.status === "error") {
    return (
      <ErrorPanel message={t("failed")} retryLabel={t("retry")} onRetry={reload} />
    );
  }

  const { dashboard: data, newRequests, notifyMeDemand } = state.data;
  return (
    <>
      <CommandCenter data={data} newRequests={newRequests} />
      <KpiCards data={data} />
      <div className="reveal-kids grid gap-4 xl:grid-cols-[2fr_1fr]">
        <SalesChart days={data.days} />
        <AccountsPanel rows={data.snapshot.accounts} />
      </div>
      <div className="reveal-kids grid gap-4 lg:grid-cols-3">
        <ConditionPanel data={data} />
        <CategoriesPanel rows={data.topCategories} />
        <LeadSourcesPanel rows={data.leadSources} />
      </div>
      <div className="reveal-kids grid gap-4 lg:grid-cols-3">
        <UsagesPanel rows={data.usages} />
        <DemandPanel rows={notifyMeDemand} />
        <PartnersPanel rows={data.partnerProfitsThisMonth} />
      </div>
      {data.stockAging.count > 0 ? <div className="reveal"><AgingPanel aging={data.stockAging} /></div> : null}
    </>
  );
}

/** ADM-Dashboard: the owner's overview for a period (kept in the URL), against the previous period of the same length. */
export function Dashboard() {
  const t = useTranslations("admin.dashboard");
  const { values, set } = useUrlFilters(FILTERS);
  const period: Period = parsePeriod(values.period);
  const [today] = useState(() => cairoToday(new Date()));
  const range = periodRange(period, today, values);

  return (
    <>
      <PageHeader
        title={t("title")}
        actions={<PeriodSwitch key={`${values.from}|${values.to}`} period={period} from={values.from} to={values.to} onChange={set} />}
      />
      {range ? <Content from={range.from} to={range.to} /> : <p className="m-0 text-sm text-ink-muted">{t("pickRange")}</p>}
    </>
  );
}
