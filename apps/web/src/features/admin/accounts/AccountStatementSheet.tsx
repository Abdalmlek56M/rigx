"use client";

import { useCallback, useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { ModalSheet } from "@/components/ui/ModalSheet";
import { StatusBadge } from "@/components/ui/StatusBadge";
import type { StatusTone } from "@/components/ui/status-badge-rules";
import { BankIcon, BoltIcon, CashIcon, CheckIcon, CloseIcon, CopyIcon, SearchIcon, WalletIcon } from "@/components/ui/icons";
import { formatDate, formatEgp } from "@/lib/format";
import { useLoad, type Load } from "@/lib/hooks/use-load";
import { IconButton } from "../kit/Button";
import { DataTable, type Column } from "../kit/DataTable";
import { useToast } from "../kit/Toast";
import { movementSourceKey } from "./account-rules";
import { fetchMovements, type MoneyAccount, type MoneyMovement } from "./accounts-api";

type DirectionFilter = "all" | "in" | "out";

function sourceTone(key: ReturnType<typeof movementSourceKey>): StatusTone {
  if (key === "Sale" || key === "CapitalDeposit") return "success";
  if (key === "TransferIn" || key === "TransferOut") return "info";
  if (key === "Expense" || key === "Purchase" || key === "PartnerPayout") return "warning";
  if (key === "Refund" || key === "CapitalWithdrawal") return "danger";
  return "neutral";
}

function StatementVaultIcon({ kind }: { kind: string }) {
  if (kind === "InstaPay") return <BoltIcon size={19} />;
  if (kind === "Wallet") return <WalletIcon size={19} />;
  if (kind === "BankTransfer") return <BankIcon size={19} />;
  return <CashIcon size={19} />;
}

/** The executive statement drawer of one account: summary totals, direction pills, search, copyable references, and balanced movement rows. */
export function AccountStatementSheet({ account, onClose }: { account: MoneyAccount | null; onClose: () => void }) {
  const t = useTranslations("admin.accounts.statement");
  const tAcc = useTranslations("admin.accounts");
  const tKit = useTranslations("admin.kit");
  const locale = useLocale();
  const toast = useToast();
  const accountId = account?.id ?? null;
  const load = useCallback(() => (accountId ? fetchMovements(accountId) : Promise.resolve([] as MoneyMovement[])), [accountId]);
  const { state, reload } = useLoad(load);
  const [direction, setDirection] = useState<DirectionFilter>("all");
  const [query, setQuery] = useState("");
  const [copiedRef, setCopiedRef] = useState<string | null>(null);

  const movements = useMemo(() => (state.status === "ready" ? state.data : []), [state]);
  const totals = useMemo(() => {
    let inflow = 0;
    let outflow = 0;
    for (const item of movements) {
      if (item.amount >= 0) inflow += item.amount;
      else outflow += Math.abs(item.amount);
    }
    return { inflow, outflow };
  }, [movements]);

  const filteredState: Load<readonly MoneyMovement[]> = useMemo(() => {
    if (state.status !== "ready") return state;
    const needle = query.trim().toLowerCase();
    const list = state.data.filter((movement) => {
      if (direction === "in" && movement.amount < 0) return false;
      if (direction === "out" && movement.amount >= 0) return false;
      if (!needle) return true;
      const sourceLabel = t(`sources.${movementSourceKey(movement.source)}`).toLowerCase();
      return (
        sourceLabel.includes(needle)
        || (movement.reference ?? "").toLowerCase().includes(needle)
        || (movement.note ?? "").toLowerCase().includes(needle)
      );
    });
    return { status: "ready", data: list };
  }, [state, direction, query, t]);

  function copyReference(ref: string) {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      void navigator.clipboard.writeText(ref);
      setCopiedRef(ref);
      toast(t("copied"));
      window.setTimeout(() => setCopiedRef((curr) => (curr === ref ? null : curr)), 1600);
    }
  }

  const columns: Column<MoneyMovement>[] = [
    {
      key: "date",
      header: t("date"),
      width: "18%",
      cell: (movement) => (
        <span className="whitespace-nowrap text-xs font-semibold tabular-nums text-ink-muted">
          {formatDate(`${movement.occurredOn}T00:00:00Z`, locale)}
        </span>
      )
    },
    {
      key: "source",
      header: t("source"),
      width: "36%",
      cell: (movement) => {
        const key = movementSourceKey(movement.source);
        const ref = movement.reference;
        return (
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge tone={sourceTone(key)}>{t(`sources.${key}`)}</StatusBadge>
            {ref ? (
              <button
                type="button" dir="ltr" onClick={() => copyReference(ref)} title={t("copyRef")}
                className="inline-flex items-center gap-1 rounded-md border border-line bg-paper px-2 py-0.5 font-mono text-[11px] font-semibold text-ink-muted transition-colors hover:border-orange/40 hover:text-ink"
              >
                <span>{ref}</span>
                {copiedRef === ref ? <CheckIcon size={12} /> : <CopyIcon size={11} />}
              </button>
            ) : null}
          </div>
        );
      }
    },
    {
      key: "note",
      header: t("note"),
      width: "26%",
      phoneFull: true,
      cell: (movement) => movement.note ? (
        <span dir="auto" className="font-medium text-ink [unicode-bidi:isolate]">{movement.note}</span>
      ) : (
        <span className="text-xs text-ink-muted">{t("autoNote")}</span>
      )
    },
    {
      key: "amount",
      header: t("amount"),
      width: "20%",
      align: "end",
      cell: (movement) => {
        const negative = movement.amount < 0;
        const absFormatted = formatEgp(Math.abs(movement.amount), locale);
        return (
          <span className={`inline-flex items-center gap-1 whitespace-nowrap text-sm font-bold tabular-nums ${negative ? "text-error-text" : "text-ink"}`}>
            <span dir="ltr" className={negative ? "text-error-text" : "text-orange-text"}>{negative ? "−" : "+"}</span>
            <span>{absFormatted}</span>
          </span>
        );
      }
    }
  ];

  const title = t("title", { name: account?.name ?? "" });

  return (
    <ModalSheet open={account !== null} onClose={onClose} label={title} edge="end" fullHeight wide>
      <div className="flex h-full flex-col gap-4 overflow-y-auto overscroll-contain bg-paper p-4 md:p-6">
        <header className="flex items-start justify-between gap-3 rounded-card border border-line bg-surface p-4 shadow-soft">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-control bg-orange/15 text-orange-text">
              <StatementVaultIcon kind={account?.kind ?? "Cash"} />
            </span>
            <div className="flex min-w-0 flex-col gap-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="m-0 type-section-title">{title}</h2>
                {account ? (
                  <StatusBadge tone={account.isActive ? "success" : "neutral"}>
                    {tAcc(account.isActive ? "on" : "off")}
                  </StatusBadge>
                ) : null}
              </div>
              <p className="m-0 text-xs text-ink-muted">{t("hint")}</p>
            </div>
          </div>
          <IconButton icon={CloseIcon} label={tKit("close")} onClick={onClose} />
        </header>

        <div className="grid gap-3 sm:grid-cols-3">
          <div className="flex flex-col gap-1 rounded-card border border-line bg-surface p-3.5">
            <span className="text-xs font-semibold text-ink-muted">{t("totalIn")}</span>
            <strong className="inline-flex items-center gap-1 whitespace-nowrap text-lg font-bold tabular-nums text-ink">
              <span dir="ltr" className="text-success">+</span>
              <span>{formatEgp(totals.inflow, locale)}</span>
            </strong>
          </div>
          <div className="flex flex-col gap-1 rounded-card border border-line bg-surface p-3.5">
            <span className="text-xs font-semibold text-ink-muted">{t("totalOut")}</span>
            <strong className="inline-flex items-center gap-1 whitespace-nowrap text-lg font-bold tabular-nums text-error-text">
              <span dir="ltr">−</span>
              <span>{formatEgp(totals.outflow, locale)}</span>
            </strong>
          </div>
          <div className="flex flex-col gap-1 rounded-card border border-orange/30 bg-orange-soft/35 p-3.5">
            <span className="text-xs font-semibold text-ink-muted">{t("currentBalance")}</span>
            <strong className="text-lg font-bold tabular-nums text-ink">{formatEgp(account?.balance ?? 0, locale)}</strong>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-card border border-line bg-surface p-2.5">
          <div role="group" className="flex flex-wrap items-center gap-1">
            {([
              { key: "all", label: t("filterAll") },
              { key: "in", label: t("filterIn") },
              { key: "out", label: t("filterOut") }
            ] as const).map((tab) => (
              <button
                key={tab.key} type="button" aria-pressed={direction === tab.key} onClick={() => setDirection(tab.key)}
                className={`h-8 rounded-control px-3 text-xs font-bold transition-colors ${direction === tab.key ? "surface-strong shadow-soft" : "text-ink-muted hover:bg-paper hover:text-ink"}`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <label className="relative flex min-w-52 flex-1 items-center sm:max-w-xs">
            <span className="pointer-events-none absolute inset-y-0 start-3 flex items-center text-ink-muted">
              <SearchIcon size={14} />
            </span>
            <input
              type="search" value={query} onChange={(event) => setQuery(event.target.value)}
              placeholder={t("searchPlaceholder")}
              className="h-9 w-full rounded-control border border-line bg-paper ps-8 pe-3 text-xs text-ink placeholder:text-ink-muted focus:border-orange focus:outline-none"
            />
          </label>
        </div>

        <DataTable label={title} columns={columns} state={filteredState} onRetry={reload} rowKey={(movement) => movement.id} empty={t("empty")} />
      </div>
    </ModalSheet>
  );
}
