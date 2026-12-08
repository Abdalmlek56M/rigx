"use client";

import { useRef, type ReactNode } from "react";
import { useLocale, useTranslations } from "next-intl";
import { FormSection } from "@/features/checkout/form-parts";
import { formatEgp } from "@/lib/format";
import { STORE_PAYMENT_METHODS, type StorePaymentMethod } from "../orders/order-rules";
import { MoneyInput, usePosError, type SetForm } from "./pos-parts";
import { fillRemaining, moneyValid, paidTotal, paymentState, type PaymentRow, type PosField, type PosForm } from "./pos-rules";
import {
  AlertIcon, BankIcon, BoltIcon, CashIcon, CheckIcon, ClockIcon, CloseIcon, DocumentIcon, PlusIcon, SparkleIcon, TagIcon, WalletIcon
} from "@/components/ui/icons";
import { Button, IconButton } from "../kit/Button";

interface PosPaymentsProps {
  form: PosForm;
  set: SetForm;
  errors: readonly PosField[];
  /** The server's total for the cart (after the discount); null before the first preview. */
  total: number | null;
}

const METHOD_META: Record<StorePaymentMethod, { icon: typeof CashIcon; accent: string }> = {
  Cash: { icon: CashIcon, accent: "bg-success/15 text-success" },
  InstaPay: { icon: BoltIcon, accent: "bg-[#4f7dff]/15 text-[#4f7dff]" },
  Wallet: { icon: WalletIcon, accent: "bg-orange/15 text-orange-text" },
  BankTransfer: { icon: BankIcon, accent: "bg-warning/15 text-warning" }
};

function Line({ icon: RowIcon, label, children, tone }: { icon: typeof CashIcon; label: string; children: ReactNode; tone?: "due" | "done" | "error" }) {
  const color = tone === "due" ? "text-orange-text" : tone === "done" ? "text-success" : tone === "error" ? "text-error-text" : "";
  return (
    <div className="flex min-h-11 items-center justify-between gap-3">
      <dt className="flex items-center gap-2 text-sm text-ink-muted">
        <span aria-hidden="true" className={`flex ${color || "text-ink-muted"}`}><RowIcon size={16} /></span>
        {label}
      </dt>
      <dd className={`m-0 text-end font-bold tabular-nums ${color}`}>{children}</dd>
    </div>
  );
}

/** Counter payment panel with vector icons, quick method chips, instant fill-remaining, and clear math. */
export function PosPayments({ form, set, errors, total }: PosPaymentsProps) {
  const t = useTranslations("admin.pos.payments");
  const methods = useTranslations("admin.orders.methods");
  const locale = useLocale();
  const error = usePosError(errors);
  const nextKey = useRef(1);
  const rows = form.payments;
  const paid = paidTotal(rows);
  const state = paymentState(total, paid);
  const egp = (amount: number) => <span dir="ltr">{formatEgp(amount, locale)}</span>;
  const setRows = (next: PaymentRow[]) => set("payments", next);
  const patch = (key: string, change: Partial<PaymentRow>) => setRows(rows.map((row) => (row.key === key ? { ...row, ...change } : row)));
  const problems = (["payments", "overpaid", "discount"] as const).map(error).filter((message) => message !== null);

  return (
    <FormSection title={t("title")}>
      {rows.length === 1 ? (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {STORE_PAYMENT_METHODS.map((method) => {
            const MethodIcon = METHOD_META[method].icon;
            const active = rows[0]!.method === method;
            return (
              <button
                key={method} type="button" onClick={() => patch(rows[0]!.key, { method })}
                className={`flex h-11 items-center justify-center gap-2 rounded-control border px-2.5 text-xs font-bold transition-colors sm:text-sm ${active ? "border-orange bg-orange-soft text-orange-text shadow-soft" : "border-line bg-paper text-ink-muted hover:border-input-line hover:text-ink"}`}
              >
                <MethodIcon size={16} />
                <span className="truncate">{methods(method)}</span>
              </button>
            );
          })}
        </div>
      ) : null}

      <ul aria-label={t("methods")} className="m-0 flex list-none flex-col gap-2 p-0">
        {rows.map((row) => {
          const meta = METHOD_META[row.method];
          const RowIcon = meta.icon;
          return (
            <li key={row.key} className="flex flex-wrap items-center gap-2 rounded-control border border-line bg-paper p-2.5">
              <span aria-hidden="true" className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-control ${meta.accent}`}>
                <RowIcon size={19} />
              </span>
              <select
                aria-label={t("method")} value={row.method} onChange={(event) => patch(row.key, { method: event.target.value as PaymentRow["method"] })}
                className="h-11 min-w-0 flex-1 rounded-control border border-input-line bg-surface px-2.5 text-sm font-bold sm:flex-none sm:basis-48"
              >
                {STORE_PAYMENT_METHODS.map((method) => <option key={method} value={method}>{methods(method)}</option>)}
              </select>
              <MoneyInput
                label={t("amount")} placeholder={t("amount")} value={row.amount} onChange={(amount) => patch(row.key, { amount })}
                invalid={row.amount.trim() !== "" && !moneyValid(row.amount)} className="min-w-0 flex-1"
              />
              {rows.length > 1 ? (
                <IconButton icon={CloseIcon} label={t("remove")} variant="ghost" onClick={() => setRows(rows.filter((other) => other.key !== row.key))} />
              ) : null}
            </li>
          );
        })}
      </ul>

      <div className="flex flex-wrap gap-2">
        <Button size="sm" icon={PlusIcon} onClick={() => setRows([...rows, { key: `p${nextKey.current++}`, method: "Cash", amount: "" }])}>{t("add")}</Button>
        {state.kind === "due" ? (
          <Button size="sm" variant="primary" icon={WalletIcon} onClick={() => setRows(fillRemaining(rows, total ?? 0))}>{t("fill")}</Button>
        ) : null}
      </div>

      <dl aria-label={t("summary")} className="m-0 flex flex-col divide-y divide-line rounded-card border border-line bg-paper/50 px-4 py-1">
        <Line icon={TagIcon} label={t("discount")}>
          <MoneyInput label={t("discount")} placeholder="0" value={form.discount} onChange={(value) => set("discount", value)} invalid={error("discount") !== null} className="w-32 font-normal" />
        </Line>
        <Line icon={DocumentIcon} label={t("total")}>
          {total === null ? <span className="text-sm font-normal text-ink-muted">{t("unpriced")}</span> : egp(total)}
        </Line>
        <Line icon={CheckIcon} label={t("paid")}>{egp(paid)}</Line>
        {state.kind === "due" ? <Line icon={ClockIcon} label={t("remaining")} tone="due">{egp(state.amount)}</Line> : null}
        {state.kind === "settled" ? <Line icon={SparkleIcon} label={t("remaining")} tone="done">{t("settled")}</Line> : null}
        {state.kind === "over" ? <Line icon={AlertIcon} label={t("over")} tone="error">{egp(state.amount)}</Line> : null}
      </dl>
      {problems.map((message) => <p key={message} role="alert" className="m-0 text-xs text-error-text">{message}</p>)}
    </FormSection>
  );
}
