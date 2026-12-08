"use client";

import { useCallback, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { BankIcon, BoltIcon, CashIcon, DocumentIcon, PencilIcon, PlusIcon, SwapIcon, TrashIcon, WalletIcon } from "@/components/ui/icons";
import { toFormErrors } from "../kit/form-errors";
import { useLoad } from "@/lib/hooks/use-load";
import { formatEgp } from "@/lib/format";
import { Button, IconButton } from "../kit/Button";
import { ConfirmDialog } from "../kit/ConfirmDialog";
import { actionsColumn, DataTable, type Column } from "../kit/DataTable";
import { GuideBanner } from "../kit/GuideBanner";
import { PageHeader } from "../kit/PageHeader";
import { SectionCard } from "../kit/SectionCard";
import { useToast } from "../kit/Toast";
import { usePermissions } from "../use-permissions";
import { cairoToday } from "../dashboard/dashboard-rules";
import { AccountDialog } from "./AccountDialog";
import { AccountStatementSheet } from "./AccountStatementSheet";
import { TransferDialog } from "./TransferDialog";
import { activeBalance } from "./account-rules";
import { deleteAccount, fetchAccounts, type MoneyAccount } from "./accounts-api";
import { StatusBadge } from "@/components/ui/StatusBadge";

function kindStyle(kind: string) {
  if (kind === "InstaPay") return { badge: "bg-[#4f7dff]/15 text-[#4f7dff]", bar: "bg-[#4f7dff]" };
  if (kind === "Wallet") return { badge: "bg-orange/15 text-orange-text", bar: "bg-orange" };
  if (kind === "BankTransfer") return { badge: "bg-warning/15 text-warning", bar: "bg-warning" };
  return { badge: "bg-success/15 text-success", bar: "bg-success" };
}

function VaultKindIcon({ kind, size = 18 }: { kind: string; size?: number }) {
  if (kind === "InstaPay") return <BoltIcon size={size} />;
  if (kind === "Wallet") return <WalletIcon size={size} />;
  if (kind === "BankTransfer") return <BankIcon size={size} />;
  return <CashIcon size={size} />;
}

/** ADM-Accounts: visual vault cards with share-of-liquidity + ledger statement & transfer actions, backed by the full table. */
export function Accounts() {
  const t = useTranslations("admin.accounts");
  const locale = useLocale();
  const toast = useToast();
  const { has } = usePermissions();
  const canManage = has("Finance.Disburse");
  const { state, reload } = useLoad(useCallback(() => fetchAccounts(), []));
  const [editing, setEditing] = useState<MoneyAccount | "new" | null>(null);
  const [deleting, setDeleting] = useState<MoneyAccount | null>(null);
  const [transferring, setTransferring] = useState(false);
  const [statementOf, setStatementOf] = useState<MoneyAccount | null>(null);
  const [today] = useState(() => cairoToday(new Date()));

  async function remove(account: MoneyAccount) {
    try {
      await deleteAccount(account.id);
      toast(t("deleted"));
      reload();
    } catch (error) {
      toast(toFormErrors(error, t("deleteFailed")).general ?? t("deleteFailed"), "error");
      throw error;
    }
  }

  const accounts = state.status === "ready" ? state.data : [];
  const usable = accounts.filter((account) => account.isActive);
  const totalActive = activeBalance(accounts);
  const denom = Math.max(1, usable.reduce((sum, acc) => sum + Math.max(0, acc.balance), 0));

  const columns: Column<MoneyAccount>[] = [
    {
      key: "name",
      header: t("name"),
      width: "25%",
      cell: (account) => {
        const style = kindStyle(account.kind);
        return (
          <div className="flex items-center gap-2.5">
            <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-control ${style.badge}`}>
              <VaultKindIcon kind={account.kind} size={17} />
            </span>
            <button
              type="button" onClick={() => setStatementOf(account)}
              className="truncate text-start font-bold text-ink transition-colors hover:text-orange-text"
            >
              {account.name}
            </button>
          </div>
        );
      }
    },
    {
      key: "kind",
      header: t("kind"),
      width: "18%",
      cell: (account) => <span className="font-medium text-ink-muted">{t(`kinds.${account.kind as "Cash"}`)}</span>
    },
    {
      key: "balance",
      header: t("balance"),
      width: "19%",
      cell: (account) => <span className="whitespace-nowrap text-[15px] font-bold tabular-nums text-ink">{formatEgp(account.balance, locale)}</span>
    },
    {
      key: "status",
      header: t("status"),
      width: "12%",
      cell: (account) => <StatusBadge tone={account.isActive ? "success" : "neutral"}>{t(account.isActive ? "on" : "off")}</StatusBadge>
    },
    actionsColumn((account) => (
      <span className="flex flex-wrap items-center justify-end gap-1.5">
        <Button size="sm" icon={DocumentIcon} onClick={() => setStatementOf(account)}>{t("statement.shortOpen")}</Button>
        {canManage && usable.length >= 2 && account.isActive ? (
          <Button size="sm" variant="ghost" icon={SwapIcon} onClick={() => setTransferring(true)}>{t("statement.quickTransfer")}</Button>
        ) : null}
        {canManage ? <IconButton icon={PencilIcon} size="sm" label={t("edit", { name: account.name })} className="border border-line bg-paper hover:bg-surface" onClick={() => setEditing(account)} /> : null}
        {canManage ? <IconButton icon={TrashIcon} size="sm" variant="dangerGhost" label={t("delete", { name: account.name })} className="border border-line/70 bg-paper" onClick={() => setDeleting(account)} /> : null}
      </span>
    ), "26%")
  ];

  return (
    <>
      <PageHeader
        title={t("title")}
        actions={canManage ? (
          <>
            <Button icon={SwapIcon} disabled={usable.length < 2} onClick={() => setTransferring(true)}>{t("transfer.open")}</Button>
            <Button variant="primary" icon={PlusIcon} onClick={() => setEditing("new")}>{t("add")}</Button>
          </>
        ) : null}
      />

      <GuideBanner title={t("guideTitle")} body={t("guideBody")} />

      {accounts.length > 0 ? (
        <>
          <div data-theme="dark" className="bg-forge flex flex-wrap items-center justify-between gap-4 rounded-panel p-5 shadow-lift md:p-6">
            <div className="flex flex-col gap-1.5">
              <span className="text-sm font-semibold text-white/75">{t("total")}</span>
              <strong className="type-figure text-[34px] leading-none text-white">{formatEgp(totalActive, locale)}</strong>
            </div>
            {canManage && usable.length >= 2 ? (
              <Button variant="secondary" icon={SwapIcon} onClick={() => setTransferring(true)}>{t("transfer.open")}</Button>
            ) : null}
          </div>

          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {accounts.map((account) => {
              const style = kindStyle(account.kind);
              const share = account.isActive ? Math.round((Math.max(0, account.balance) / denom) * 100) : 0;
              return (
                <article key={account.id} className={`lift flex flex-col justify-between gap-3 rounded-card border border-line bg-surface p-4 shadow-soft ${account.isActive ? "" : "opacity-65"}`}>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex min-w-0 flex-col gap-0.5">
                      <span className="truncate text-base font-bold text-ink">{account.name}</span>
                      <span className="text-xs text-ink-muted">{t(`kinds.${account.kind as "Cash"}`)}</span>
                    </div>
                    <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-control ${style.badge}`}>
                      <VaultKindIcon kind={account.kind} size={19} />
                    </span>
                  </div>

                  <div className="flex items-baseline justify-between gap-2">
                    <strong className="text-2xl font-bold tabular-nums">{formatEgp(account.balance, locale)}</strong>
                    <StatusBadge tone={account.isActive ? "success" : "neutral"}>{t(account.isActive ? "on" : "off")}</StatusBadge>
                  </div>

                  <div className="flex flex-col gap-1">
                    <span className="block h-1.5 overflow-hidden rounded-full bg-line">
                      <span className={`block h-full rounded-full ${style.bar}`} style={{ width: `${share}%` }} />
                    </span>
                    <span className="text-[11px] text-ink-muted">{t("shareOfTotal", { percent: share })}</span>
                  </div>

                  <div className="flex items-center justify-between gap-2 border-t border-line pt-2.5">
                    <Button size="sm" icon={DocumentIcon} onClick={() => setStatementOf(account)}>{t("statement.shortOpen")}</Button>
                    {canManage ? <IconButton icon={PencilIcon} size="sm" label={t("edit", { name: account.name })} className="border border-line bg-paper hover:bg-surface" onClick={() => setEditing(account)} /> : null}
                  </div>
                </article>
              );
            })}
          </div>
        </>
      ) : null}

      <SectionCard title={t("listTitle")}>
        <p className="m-0 text-sm text-ink-muted">{t("hint")}</p>
        <DataTable label={t("title")} columns={columns} state={state} onRetry={reload} rowKey={(account) => account.id} empty={t("empty")} />
      </SectionCard>

      {editing ? (
        <AccountDialog account={editing === "new" ? null : editing} onSaved={reload} onStale={reload} onClose={() => setEditing(null)} />
      ) : null}
      {transferring ? <TransferDialog accounts={usable} today={today} onDone={reload} onClose={() => setTransferring(false)} /> : null}
      <AccountStatementSheet account={statementOf} onClose={() => setStatementOf(null)} />
      <ConfirmDialog
        open={deleting !== null} title={t("deleteTitle", { name: deleting?.name ?? "" })} body={t("deleteBody")} confirmLabel={t("deleteConfirm")} danger
        onClose={() => setDeleting(null)} onConfirm={() => (deleting ? remove(deleting) : Promise.resolve())}
      />
    </>
  );
}
