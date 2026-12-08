"use client";

import type { ReactNode } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Button } from "@/components/ui/Button";
import { ConditionBadge } from "@/components/ui/ConditionBadge";
import { CheckIcon, ImagePlaceholderIcon, LockIcon, ShieldIcon, WalletIcon } from "@/components/ui/icons";
import { Link } from "@/i18n/navigation";
import { formatEgp } from "@/lib/format";
import { mediaUrl } from "@/lib/media";
import type { CartLine } from "@/features/cart/cart-rules";
import { FieldAlert, useFieldError, type SectionProps } from "./form-parts";
import { FreeShippingHint } from "@/features/cart/FreeShipping";
import { CouponBox, type AppliedCoupon } from "./CouponBox";
import type { Quote } from "./use-quote";

interface OrderSummaryProps extends Pick<SectionProps, "form" | "set" | "errors"> {
  lines: CartLine[];
  subtotal: number;
  quote: Quote | null;
  /** Set when the order is below the store's minimum. */
  minimum: number | null;
  /** The total from which shipping is free; null while the store has no free shipping. */
  freeShippingMinimum: number | null;
  busy: boolean;
  coupon: {
    applied: AppliedCoupon | null;
    problem: string | null;
    phone: string | null;
    onApplied: (coupon: AppliedCoupon) => void;
    onRemoved: () => void;
    onProblem: (problem: string | null) => void;
  };
  /** Why the last send failed (already worded), shown above the button. */
  problem: ReactNode;
}

function Row({ label, value, tone }: { label: string; value: string; tone?: "success" }) {
  return (
    <div className="flex items-baseline justify-between gap-3 text-sm">
      <dt className="font-medium text-ink-muted">{label}</dt>
      <dd className={`m-0 font-bold tabular-nums ${tone === "success" ? "text-success-text" : "text-ink"}`}>{value}</dd>
    </div>
  );
}

const policyLink = "font-semibold text-orange-text underline underline-offset-2 hover:text-orange-text-hover";

/**
 * The checkout's order desk, laid out like an invoice: the lines as tiles, the coupon, the amounts, the total on a dark band,
 * the terms tick, the confirm button and the two promises (serial-registered warranty, tested parts).
 */
export function OrderSummary({ form, set, errors, lines, subtotal, quote, minimum, freeShippingMinimum, busy, coupon, problem }: OrderSummaryProps) {
  const t = useTranslations("checkout.summary");
  const locale = useLocale();
  const error = useFieldError(errors);
  const shipping = quote ? (quote.shippingFee > 0 ? formatEgp(quote.shippingFee, locale) : t("freeShipping")) : t("shippingPending");
  const total = subtotal - (coupon.applied?.discount ?? 0);
  const itemCount = lines.reduce((sum, line) => sum + line.quantity, 0);

  return (
    <aside aria-labelledby="order-summary-title" className="flex flex-col overflow-hidden rounded-panel border border-line bg-surface shadow-soft lg:sticky lg:top-24 lg:self-start">
      <header className="flex items-center gap-3 border-b border-line bg-sunken/60 px-4 py-3 md:px-5">
        <span aria-hidden="true" className="flex size-10 shrink-0 items-center justify-center rounded-[13px] bg-flame text-white shadow-[0_10px_22px_-12px_var(--orange-glow)]">
          <WalletIcon size={19} />
        </span>
        <h2 id="order-summary-title" className="m-0 type-section-title">{t("title")}</h2>
        <span className="ms-auto rounded-full bg-surface px-2.5 py-1 text-xs font-bold text-ink ring-1 ring-line">{t("itemsCount", { count: itemCount })}</span>
      </header>

      <div className="flex flex-col gap-4 p-4 md:p-5">
        <ul className="m-0 flex max-h-[320px] list-none flex-col gap-2 overflow-y-auto p-0 [scrollbar-width:thin]">
          {lines.map((line) => (
            <li key={`${line.code}:${line.priceOption}`} className="flex items-center gap-3 rounded-[14px] bg-sunken/60 p-2 ring-1 ring-line">
              <span className="relative flex size-13 shrink-0 items-center justify-center overflow-hidden rounded-[11px] bg-surface text-muted ring-1 ring-line">
                {line.thumbnailStorageKey ? (
                  // eslint-disable-next-line @next/next/no-img-element -- media is served by the API through the same-origin rewrite
                  <img src={mediaUrl(line.thumbnailStorageKey)} alt="" className="product-photo h-full w-full object-cover" />
                ) : (
                  <ImagePlaceholderIcon size={20} />
                )}
                {line.quantity > 1 ? (
                  <span className="absolute end-0.5 top-0.5 min-w-5 rounded-full bg-ink px-1 text-center text-[10px] font-bold leading-5 text-surface tabular-nums">
                    {line.quantity}×
                  </span>
                ) : null}
              </span>
              <span className="flex min-w-0 flex-1 flex-col gap-1">
                <span className="line-clamp-2 text-[13px] font-bold leading-5 text-ink"><bdi dir="auto">{line.modelName}</bdi></span>
                <span className="flex flex-wrap items-center gap-1.5">
                  {line.condition ? <ConditionBadge condition={line.condition} /> : null}
                  <span dir="ltr" className="font-mono text-[11px] font-medium text-ink-muted">{line.code}</span>
                </span>
              </span>
              <b className="type-figure self-start whitespace-nowrap pt-0.5 text-[14px]">{formatEgp(line.unitPrice * line.quantity, locale)}</b>
            </li>
          ))}
        </ul>

        <CouponBox
          orderTotal={subtotal} phone={coupon.phone} applied={coupon.applied} problem={coupon.problem}
          onApplied={coupon.onApplied} onRemoved={coupon.onRemoved} onProblem={coupon.onProblem}
        />

        <dl className="m-0 flex flex-col gap-2.5 rounded-[16px] bg-sunken/60 px-3.5 py-3 ring-1 ring-line">
          <Row label={t("subtotal")} value={formatEgp(subtotal, locale)} />
          {coupon.applied ? <Row label={t("couponDiscount")} value={`− ${formatEgp(coupon.applied.discount, locale)}`} tone="success" /> : null}
          <Row label={t("shipping")} value={shipping} tone={quote?.freeShipping ? "success" : undefined} />
          {quote && quote.upfrontTotal > 0 ? <Row label={t("upfront")} value={formatEgp(quote.upfrontTotal, locale)} /> : null}
        </dl>

        <div data-theme="dark" className="bg-forge relative isolate flex items-center justify-between gap-3 overflow-hidden rounded-[18px] border border-line px-4 py-3.5 text-ink">
          <span aria-hidden="true" className="pointer-events-none absolute -end-10 -top-12 -z-10 size-32 rounded-full bg-orange/25 blur-[50px]" />
          <span className="text-sm font-bold">{t("total")}</span>
          <span className="type-figure whitespace-nowrap text-[28px] leading-none">{formatEgp(total + (quote?.shippingFee ?? 0), locale)}</span>
        </div>

        <FreeShippingHint minimum={freeShippingMinimum} total={total} remaining={quote ? (quote.freeShippingRemaining ?? null) : undefined} />

        <label
          className={`flex cursor-pointer items-start gap-2.5 rounded-[14px] p-3 text-xs leading-6 ring-1 transition-colors ${
            form.termsAccepted ? "bg-success-soft/60 ring-success/30" : errors.includes("terms") ? "bg-error/8 ring-error/40" : "bg-sunken/60 ring-line"
          }`}
        >
          <input
            type="checkbox" name="termsAccepted" checked={form.termsAccepted} onChange={(event) => set("termsAccepted", event.target.checked)}
            aria-invalid={errors.includes("terms") ? true : undefined} className="mt-1 h-[18px] w-[18px] shrink-0 accent-orange"
          />
          <span>
            {t.rich("terms", {
              terms: (chunks) => <Link href="/policies/terms" className={policyLink}>{chunks}</Link>,
              warranty: (chunks) => <Link href="/policies/warranty" className={policyLink}>{chunks}</Link>,
              returns: (chunks) => <Link href="/policies/returns" className={policyLink}>{chunks}</Link>
            })}
          </span>
        </label>
        <FieldAlert>{error("terms")}</FieldAlert>
        {minimum !== null ? <p role="alert" className="m-0 text-sm font-semibold text-error-text">{t("minimum", { amount: formatEgp(minimum, locale) })}</p> : null}
        {problem}
        <Button type="submit" variant="accent" icon={LockIcon} loading={busy} disabled={minimum !== null} className="h-13 w-full text-[15px]">
          {busy ? t("sending") : t("confirm")}
        </Button>
        <p className="m-0 text-center text-xs leading-5 text-ink-muted">{t("callNote")}</p>
      </div>

      <div className="grid grid-cols-2 gap-px border-t border-line bg-line">
        <span className="flex items-center gap-2 bg-surface px-3.5 py-3 text-[12px] font-semibold leading-5 text-ink">
          <span aria-hidden="true" className="flex shrink-0 text-orange-text"><ShieldIcon size={16} /></span>
          {t("trustSerial")}
        </span>
        <span className="flex items-center gap-2 bg-surface px-3.5 py-3 text-[12px] font-semibold leading-5 text-ink">
          <span aria-hidden="true" className="flex shrink-0 text-success"><CheckIcon size={16} /></span>
          {t("trustTested")}
        </span>
      </div>
    </aside>
  );
}
