"use client";

import { useLocale, useTranslations } from "next-intl";
import { TruckIcon } from "@/components/ui/icons";
import { formatEgp } from "@/lib/format";
import { freeShippingHint, freeShippingReached, freeShippingRemaining } from "./free-shipping";

/** The shipping line of a cart summary: "free" once the total reaches the store's minimum, otherwise the usual note. */
export function CartShippingRow({ label, note, minimum, total }: { label: string; note: string; minimum: number | null; total: number }) {
  const t = useTranslations("freeShipping");
  const free = freeShippingReached(minimum, total);
  return (
    <div className="flex justify-between gap-2.5">
      <dt className="text-ink-muted">{label}</dt>
      <dd className={`m-0 ${free ? "font-bold text-success" : ""}`}>{free ? t("free") : note}</dd>
    </div>
  );
}

/** "Add X for free shipping" with a visual progress bar toward the free-shipping threshold. */
export function FreeShippingHint({ minimum, total, remaining }: { minimum: number | null; total: number; remaining?: number | null }) {
  const t = useTranslations("freeShipping");
  const locale = useLocale();
  const amount = freeShippingHint(minimum, remaining === undefined ? freeShippingRemaining(minimum, total) : remaining);
  if (amount === null || minimum === null || minimum <= 0) return null;
  const pct = Math.min(100, Math.max(8, Math.round(((minimum - amount) / minimum) * 100)));

  return (
    <div className="flex flex-col gap-2 rounded-control border border-orange/25 bg-orange-soft/60 px-3 py-2.5 text-[13px] leading-5">
      <div className="flex items-center gap-2 text-ink">
        <span aria-hidden="true" className="shrink-0 text-orange-text"><TruckIcon size={16} /></span>
        <span className="font-medium">{t("hint", { amount: formatEgp(amount, locale) })}</span>
      </div>
      <div aria-hidden="true" className="h-1.5 overflow-hidden rounded-full bg-surface">
        <div className="h-full rounded-full bg-orange transition-[width] duration-300 motion-reduce:transition-none" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
