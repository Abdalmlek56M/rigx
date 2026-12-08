"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { EXPENSE_PERIODS, type ExpensePeriod } from "./expense-rules";
import { CheckIcon } from "@/components/ui/icons";
import { Button } from "../kit/Button";
import { DateField } from "../kit/DateField";

const segment = "h-9 whitespace-nowrap rounded-control px-3.5 text-[13px]";

/** This month / last month / this year / a custom range (two dates and "show"), in one panel over the figures. */
export function ExpensePeriodSwitch({ period, from, to, onChange }: {
  period: ExpensePeriod;
  from: string;
  to: string;
  onChange: (changes: { period: ExpensePeriod; from?: string; to?: string }) => void;
}) {
  const t = useTranslations("admin.expenses.period");
  const [draft, setDraft] = useState({ from, to });
  const draftValid = Boolean(draft.from && draft.to && draft.from <= draft.to);

  return (
    <div className="flex flex-wrap items-end gap-2.5 rounded-card border border-line bg-surface p-3 shadow-soft md:px-4">
      <div role="group" aria-label={t("label")} className="inline-flex max-w-full flex-wrap gap-1 rounded-control border border-line bg-paper p-1">
        {EXPENSE_PERIODS.map((key) => (
          <button
            key={key} type="button" aria-pressed={period === key}
            onClick={() => onChange(key === "custom" ? { period: key } : { period: key, from: "", to: "" })}
            className={`${segment} ${period === key ? "bg-carbon font-bold text-on-carbon shadow-soft" : "font-medium text-ink-muted hover:bg-surface hover:text-ink"}`}
          >
            {t(key)}
          </button>
        ))}
      </div>
      {period === "custom" ? (
        <form
          className="flex flex-wrap items-end gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            if (draftValid) onChange({ period, ...draft });
          }}
        >
          <div className="w-40"><DateField label={t("from")} name="periodFrom" max={draft.to || undefined} value={draft.from} onChange={(from) => setDraft({ ...draft, from })} /></div>
          <div className="w-40"><DateField label={t("to")} name="periodTo" min={draft.from || undefined} value={draft.to} onChange={(to) => setDraft({ ...draft, to })} /></div>
          <Button type="submit" variant="primary" icon={CheckIcon} disabled={!draftValid}>{t("apply")}</Button>
        </form>
      ) : null}
    </div>
  );
}
