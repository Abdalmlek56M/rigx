import { useLocale, useTranslations } from "next-intl";
import { parseCondition } from "@/lib/condition";
import { formatEgp, listSeparator } from "@/lib/format";
import { parseUsage } from "@/lib/usage";
import type { DashboardData } from "./dashboard-api";
import { withShares } from "./dashboard-rules";
import { Empty, Panel } from "./Panel";

function Bar({ width, tone = "bg-carbon" }: { width: number; tone?: string }) {
  return (
    <span aria-hidden="true" className="block h-2 overflow-hidden rounded-full bg-line">
      <span className={`block h-full rounded-full transition-[width] duration-300 ${tone}`} style={{ width: `${width}%` }} />
    </span>
  );
}

/** Orders per answer (lead source or usage): a bar, the share and the count. */
function ShareList({ rows }: { rows: readonly { label: string; orders: number }[] }) {
  const locale = useLocale();
  return (
    <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
      {withShares(rows, (row) => row.orders).map((row) => (
        <li key={row.label} className="grid grid-cols-[minmax(0,130px)_1fr_auto] items-center gap-2.5 text-[13px]">
          <span className="truncate font-medium">{row.label}</span>
          <Bar width={row.width} tone="bg-[#4f7dff]" />
          <span dir="ltr" className="font-mono text-xs text-ink-muted">{row.percent}%{listSeparator(locale)}{row.orders}</span>
        </li>
      ))}
    </ul>
  );
}

const UNANSWERED = "Unknown";

export function LeadSourcesPanel({ rows }: { rows: DashboardData["leadSources"] }) {
  const t = useTranslations("admin.dashboard");
  const labelled = rows.map((row) => ({ ...row, label: row.label === UNANSWERED ? t("unanswered") : row.label }));
  return (
    <Panel title={t("leadSources.title")} note={t("leadSources.note")}>
      {rows.length ? <ShareList rows={labelled} /> : <Empty message={t("empty")} />}
    </Panel>
  );
}

export function UsagesPanel({ rows }: { rows: DashboardData["usages"] }) {
  const t = useTranslations("admin.dashboard");
  const tUsage = useTranslations("usage");
  const labelled = rows.map((row) => {
    const usage = parseUsage(row.label);
    return { ...row, label: usage ? tUsage(usage) : row.label === UNANSWERED ? t("unanswered") : row.label };
  });
  return (
    <Panel title={t("usages.title")} note={t("usages.note")}>
      {rows.length ? <ShareList rows={labelled} /> : <Empty message={t("empty")} />}
    </Panel>
  );
}

export function CategoriesPanel({ rows }: { rows: DashboardData["topCategories"] }) {
  const t = useTranslations("admin.dashboard");
  const locale = useLocale();
  return (
    <Panel title={t("categories.title")}>
      {rows.length ? (
        <ul className="m-0 flex list-none flex-col gap-3 p-0">
          {withShares(rows, (row) => row.sales).map((row, index) => (
            <li key={row.categoryId ?? `none-${index}`} className="flex flex-col gap-1.5 text-[13px]">
              <span className="flex justify-between gap-2">
                <span className="truncate font-bold">{row.categoryName ?? t("categories.none")}</span>
                <span className="whitespace-nowrap text-ink-muted">{t("categories.salesMargin", { sales: formatEgp(row.sales, locale), margin: row.marginPercent })}</span>
              </span>
              <Bar width={row.width} tone="bg-orange" />
            </li>
          ))}
        </ul>
      ) : <Empty message={t("empty")} />}
    </Panel>
  );
}

/** New against used (sales and margin), whole builds against parts sold from builds, and how long used items take to sell. */
export function ConditionPanel({ data }: { data: DashboardData }) {
  const t = useTranslations("admin.dashboard.condition");
  const tCondition = useTranslations("common.condition");
  const locale = useLocale();
  const { buildSales } = data;
  const facts = [
    { label: t("fullBuilds"), value: t("builds", { count: buildSales.fullBuildCount, sales: formatEgp(buildSales.fullBuildSales, locale) }) },
    { label: t("splitParts"), value: t("parts", { count: buildSales.splitPartsCount, sales: formatEgp(buildSales.splitPartsSales, locale) }) },
    { label: t("singleItems"), value: t("parts", { count: buildSales.singleItemsCount, sales: formatEgp(buildSales.singleItemsSales, locale) }) },
    { label: t("daysToSellUsed"), value: data.avgDaysToSellUsed === null ? "—" : t("days", { count: Math.round(data.avgDaysToSellUsed) }) }
  ];

  return (
    <Panel title={t("title")}>
      <div className="grid grid-cols-2 gap-3">
        {data.newVsUsed.map((row) => {
          const condition = parseCondition(row.condition);
          const isNew = condition === "New";
          return (
            <div key={row.condition} className={`flex flex-col gap-1 rounded-card border p-3 ${isNew ? "border-orange/30 bg-orange-soft/50" : "border-line bg-paper"}`}>
              <span className={`text-[13px] font-bold ${isNew ? "text-orange-text" : ""}`}>{condition ? tCondition(condition) : row.condition}</span>
              <span className="text-lg font-bold tabular-nums">{formatEgp(row.sales, locale)}</span>
              <span className="text-xs text-ink-muted">{t("margin", { percent: row.marginPercent })}</span>
            </div>
          );
        })}
      </div>
      <dl className="m-0 flex flex-col text-[13px]">
        {facts.map((fact) => (
          <div key={fact.label} className="flex justify-between gap-2 border-b border-line py-2 last:border-b-0">
            <dt className="text-ink-muted">{fact.label}</dt>
            <dd className="m-0 text-end font-bold tabular-nums">{fact.value}</dd>
          </div>
        ))}
      </dl>
    </Panel>
  );
}
