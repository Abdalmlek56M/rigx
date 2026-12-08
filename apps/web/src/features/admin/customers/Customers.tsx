"use client";

import { useCallback } from "react";
import { useLocale, useTranslations } from "next-intl";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { PhoneIcon, WhatsAppIcon } from "@/components/ui/icons";
import { Link } from "@/i18n/navigation";
import { whatsAppUrl } from "@/lib/contact";
import { formatDate, formatEgp } from "@/lib/format";
import { useLoad, type Load } from "@/lib/hooks/use-load";
import { initials } from "@/features/account/profile-rules";
import { buttonClass, buttonIconSize } from "../kit/Button";
import { actionsColumn, DataTable, type Column } from "../kit/DataTable";
import { RowAction } from "../kit/RowAction";
import { FilterBar, SearchBox } from "../kit/FilterBar";
import { PageHeader } from "../kit/PageHeader";
import { Pager } from "../kit/Pager";
import { pageNumber } from "../kit/url-filters";
import { useUrlFilters } from "../kit/use-url-filters";
import { customerWhatsAppNumber } from "../orders/order-rules";
import { fetchCustomers, type CustomerRow } from "./customers-api";

const FILTERS = { search: "", page: "1" };

/**
 * ADM-Customer list: each customer with their initials, name and code, the phone with call and WhatsApp, the orders, the total spent
 * and the day of the last order; the name opens the customer.
 */
export function Customers() {
  const t = useTranslations("admin.customers");
  const locale = useLocale();
  const { values, set } = useUrlFilters(FILTERS);
  const page = pageNumber(values.page);
  const load = useCallback(() => fetchCustomers({ search: values.search || undefined, page }), [values.search, page]);
  const { state, reload } = useLoad(load);
  const tableState: Load<readonly CustomerRow[]> = state.status === "ready" ? { status: "ready", data: state.data.items } : state;
  const iconButton = `tip ${buttonClass({ variant: "ghost", size: "sm", iconOnly: true })}`;

  const columns: Column<CustomerRow>[] = [
    {
      key: "name",
      header: t("columns.name"),
      phoneFull: true,
      cell: (row) => (
        <span className="flex min-w-0 items-center gap-3">
          <span
            aria-hidden="true"
            className={`flex size-10 shrink-0 items-center justify-center rounded-full text-sm font-bold ${row.customer.isActive ? "bg-orange-soft text-orange-text" : "bg-sunken text-ink-muted"}`}
          >
            {initials(row.customer.name)}
          </span>
          <span className="flex min-w-0 flex-col gap-0.5">
            <span className="flex flex-wrap items-center gap-2">
              <Link href={`/admin/customers/${row.customer.id}`} dir="auto" className="font-bold text-ink hover:text-orange-text hover:underline">{row.customer.name}</Link>
              {row.customer.isActive ? null : <StatusBadge tone="neutral">{t("inactive")}</StatusBadge>}
            </span>
            <span dir="ltr" className="whitespace-nowrap text-start font-mono text-[11px] text-ink-muted">{row.customer.personCode}</span>
          </span>
        </span>
      )
    },
    {
      key: "phone",
      header: t("columns.phone"),
      cell: (row) => {
        const phone = row.customer.phone;
        if (!phone) return <span className="text-ink-muted">{t("none")}</span>;
        const whatsApp = customerWhatsAppNumber(phone);
        return (
          <span className="flex items-center gap-1">
            <span dir="ltr" className="me-1 font-mono text-xs">{phone}</span>
            <a href={`tel:${phone}`} aria-label={t("call")} data-tip={t("call")} className={iconButton}><PhoneIcon size={buttonIconSize("sm")} /></a>
            <a href={whatsAppUrl(whatsApp)} target="_blank" rel="noreferrer" aria-label={t("whatsapp")} data-tip={t("whatsapp")} className={iconButton}>
              <WhatsAppIcon size={buttonIconSize("sm")} />
            </a>
          </span>
        );
      }
    },
    {
      key: "orders",
      header: t("columns.orders"),
      align: "end",
      cell: (row) => (
        <span className={`font-bold tabular-nums ${row.orderCount > 0 ? "text-ink" : "text-ink-muted"}`}>{row.orderCount}</span>
      )
    },
    {
      key: "spent",
      header: t("columns.spent"),
      align: "end",
      cell: (row) => <span className={`whitespace-nowrap font-bold tabular-nums ${row.totalSpent > 0 ? "text-ink" : "text-ink-muted"}`}>{formatEgp(row.totalSpent, locale)}</span>
    },
    {
      key: "lastOrder",
      header: t("columns.lastOrder"),
      cell: (row) => <span className="whitespace-nowrap text-xs font-semibold text-ink-muted">{row.lastOrderAtUtc ? formatDate(row.lastOrderAtUtc, locale) : t("never")}</span>
    },
    actionsColumn((row) => <RowAction kind="view" subject={row.customer.name} href={`/admin/customers/${row.customer.id}`} />)
  ];

  return (
    <>
      <PageHeader title={t("title")} subtitle={t("subtitle")} />
      <FilterBar>
        <SearchBox label={t("search")} value={values.search} onChange={(search) => set({ search, page: "1" })} />
      </FilterBar>
      <DataTable label={t("title")} columns={columns} state={tableState} onRetry={reload} rowKey={(row) => row.customer.id} empty={t("empty")} />
      {state.status === "ready" ? (
        <Pager info={{ page: state.data.page, pageSize: state.data.pageSize, total: state.data.total }} onPage={(next) => set({ page: String(next) })} />
      ) : null}
    </>
  );
}
