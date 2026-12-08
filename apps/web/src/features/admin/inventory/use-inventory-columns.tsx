"use client";

import { useLocale, useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { ConditionBadge } from "@/components/ui/ConditionBadge";
import { StatusBadge } from "@/components/ui/StatusBadge";
import type { StatusTone } from "@/components/ui/status-badge-rules";
import { BanIcon, BoxIcon, ChevronDownIcon, ChevronStartIcon, EyeIcon } from "@/components/ui/icons";
import { Link } from "@/i18n/navigation";
import { formatEgp } from "@/lib/format";
import { mediaUrl } from "@/lib/media";
import type { Category } from "../categories/categories-api";
import type { Partner } from "../expenses/expenses-api";
import { BuildStatusBadge } from "../builds/BuildStatusBadge";
import { IconButton } from "../kit/Button";
import type { Column } from "../kit/DataTable";
import { usePermissions } from "../use-permissions";
import { InventoryShortcuts } from "./InventoryShortcuts";
import type { StockItem } from "./inventory-api";
import { categoryPath, expectedProfit, itemCost, itemPartner, photosTooFew, stockAge, stockState, type StockAge, type StockRow } from "./inventory-rules";

interface ColumnsInput {
  tree: readonly Category[];
  partners: readonly Partner[];
  selected: ReadonlySet<string>;
  onToggle: (id: string) => void;
  /** Opens or closes the parts of a build. */
  onToggleBuild: (id: string) => void;
  onQuickEdit: (item: StockItem) => void;
  onToggleHidden: (item: StockItem) => void;
  /** The item whose visibility is being changed right now. */
  busyId: string | null;
}

/** The badge tone of an item's time in stock; a fresh item shows plain text. */
const AGE_TONES: Record<Exclude<StockAge, "fresh">, StatusTone> = { slow: "warning", stale: "danger" };

const asCondition = (condition: string) => (condition === "New" ? "New" : "Used");

/**
 * The inventory columns, sized to fit a laptop without sideways scrolling: the condition, category and partner share sit under the model
 * name, the cost under the sale price, visibility and time in stock under the status, and the shortcuts are one line of icons.
 */
export function useInventoryColumns({ tree, partners, selected, onToggle, onToggleBuild, onQuickEdit, onToggleHidden, busyId }: ColumnsInput): Column<StockRow>[] {
  const t = useTranslations("admin.inventory");
  const locale = useLocale();
  const { has } = usePermissions();
  const canViewCosts = has("Inventory.ViewCosts");
  const canViewPartner = has("Finance.ViewReports");
  const none = <span className="text-ink-muted">{t("none")}</span>;

  const forItem = (cell: (item: StockItem, underBuild: boolean) => ReactNode) => (row: StockRow) => (row.kind === "item" ? cell(row.item, row.underBuild) : null);

  const columns: Column<StockRow>[] = [
    {
      key: "pick",
      header: t("columns.pick"),
      cell: forItem((item) => (
        <input
          type="checkbox" checked={selected.has(item.id)} onChange={() => onToggle(item.id)} aria-label={t("pickRow", { code: item.code })}
          className="h-4 w-4"
        />
      ))
    },
    {
      key: "code",
      header: t("columns.code"),
      cell: (row) => row.kind === "build" ? (
        <Link href={`/admin/builds/${row.build.id}`} dir="ltr" className="inline-block whitespace-nowrap font-mono text-xs font-bold text-orange-text hover:underline">
          {row.build.code}
        </Link>
      ) : (
        <Link href={`/admin/inventory/${row.item.id}`} dir="ltr" className="inline-block whitespace-nowrap font-mono text-xs font-bold text-orange-text hover:underline">
          {row.item.code}
        </Link>
      )
    },
    {
      key: "model",
      header: t("columns.model"),
      phoneFull: true,
      cell: (row) => {
        if (row.kind === "build") {
          return (
            <span className="flex items-center gap-2">
              <IconButton
                icon={row.open ? ChevronDownIcon : ChevronStartIcon} size="sm" label={t(row.open ? "build.collapse" : "build.expand", { name: row.build.name })}
                aria-expanded={row.open} onClick={() => onToggleBuild(row.build.id)}
              />
              <span dir="auto" className="max-w-56 truncate font-bold [unicode-bidi:isolate]">{row.build.name}</span>
              <span className="whitespace-nowrap text-xs text-ink-muted">{t("build.parts", { count: row.count })}</span>
            </span>
          );
        }
        const item = row.item;
        const cat = categoryPath(tree, item.categoryId);
        const partner = canViewPartner ? itemPartner(item, partners) : null;
        const thumb = item.photos[0]?.thumbnailStorageKey;
        return (
          <div className={`flex min-w-0 items-center gap-3 ${row.underBuild ? "ms-4" : ""}`}>
            <Link
              href={`/admin/inventory/${item.id}`}
              aria-hidden="true" tabIndex={-1}
              className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-control border border-line bg-paper text-ink-muted"
            >
              {thumb ? (
                // eslint-disable-next-line @next/next/no-img-element -- API media served through local rewrite
                <img src={mediaUrl(thumb)} alt="" className="h-full w-full object-cover" />
              ) : (
                <BoxIcon size={16} />
              )}
            </Link>
            <div className="flex min-w-0 flex-col gap-0.5">
              <Link href={`/admin/inventory/${item.id}`} dir="auto" className="line-clamp-2 max-w-64 break-words font-bold leading-5 text-ink hover:text-orange-text hover:underline [unicode-bidi:isolate]">
                {item.modelName}
              </Link>
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-ink-muted">
                <ConditionBadge condition={asCondition(item.condition)} />
                {cat ? <span className="max-w-40 truncate">{cat}</span> : null}
                {partner ? <span className="font-semibold text-orange-text">· {t("partnerShare", { name: partner.name, percent: partner.percent })}</span> : null}
                {item.excludedFromStockValue === true ? <StatusBadge tone="neutral">{t("excludedBadge")}</StatusBadge> : null}
              </div>
            </div>
          </div>
        );
      }
    },
    {
      key: "count",
      header: t("columns.count"),
      cell: forItem((item) => <span className="font-bold tabular-nums">{item.availableCount}</span>)
    },
    {
      key: "price",
      header: t("columns.price"),
      cell: forItem((item) => {
        const cost = canViewCosts ? itemCost(item) : null;
        return (
          <div className="flex flex-col items-start gap-0.5 whitespace-nowrap tabular-nums">
            <span className="font-bold text-ink">{formatEgp(item.prices.inBuild, locale)}</span>
            {cost !== null ? (
              <span className="text-[11px] text-ink-muted">{t("columns.cost")}: {formatEgp(cost, locale)}</span>
            ) : null}
          </div>
        );
      })
    }
  ];

  if (canViewCosts) {
    columns.push({
      key: "profit",
      header: t("columns.profit"),
      cell: forItem((item) => {
        const profit = expectedProfit(item);
        if (profit === null) return none;
        return (
          <span className={`whitespace-nowrap font-bold tabular-nums ${profit < 0 ? "text-error-text" : "text-success"}`}>
            {profit > 0 ? "+" : ""}{formatEgp(profit, locale)}
          </span>
        );
      })
    });
  }

  columns.push(
    {
      key: "status",
      header: t("columns.status"),
      cell: (row) => {
        if (row.kind === "build") return <BuildStatusBadge status={row.build.status} />;
        const item = row.item;
        const st = stockState(item);
        const age = stockAge(item.daysInStock, item.availableCount);
        return (
          <div className="flex flex-col items-start gap-1 whitespace-nowrap">
            <StatusBadge tone={st === "available" ? "success" : st === "inBuild" ? "info" : "neutral"}>
              {t(`state.${st}`)}
            </StatusBadge>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-medium">
              {item.isHidden || !photosTooFew(item) ? (
                <span className={`inline-flex items-center gap-1 ${item.isHidden ? "text-ink-muted" : "text-ink"}`}>
                  {item.isHidden ? <BanIcon size={12} /> : <EyeIcon size={12} />}
                  <span>{item.isHidden ? t("hidden") : t("shown")}</span>
                </span>
              ) : (
                <span title={t("needsPhotosHint")}><StatusBadge tone="warning">{t("needsPhotos")}</StatusBadge></span>
              )}
              {/* Time in stock: plain while fresh, a badge once it sits too long. */}
              <span aria-hidden="true" className="text-line">|</span>
              {age === "fresh" ? (
                <span className="tabular-nums text-ink-muted" title={t("columns.days")}>{t("days", { count: item.daysInStock })}</span>
              ) : (
                <StatusBadge tone={AGE_TONES[age]}>{t("days", { count: item.daysInStock })}</StatusBadge>
              )}
            </span>
          </div>
        );
      }
    },
    {
      key: "shortcuts",
      header: t("columns.shortcuts"),
      align: "end",
      pinned: true,
      phoneFull: true,
      cell: forItem((item) => <InventoryShortcuts item={item} onQuickEdit={onQuickEdit} onToggleHidden={onToggleHidden} busy={busyId === item.id} />)
    }
  );

  return columns;
}
