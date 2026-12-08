"use client";

import { useState, type ReactNode } from "react";
import { useLocale, useTranslations } from "next-intl";
import { ButtonLink } from "@/components/ui/Button";
import { QuantityStepper } from "@/components/ui/QuantityStepper";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import { ArrowEndIcon, CheckIcon, CopyIcon, CpuIcon, ShieldIcon } from "@/components/ui/icons";
import { Link } from "@/i18n/navigation";
import type { Condition } from "@/lib/condition";
import { fillTemplate, whatsAppUrl } from "@/lib/contact";
import { formatEgp } from "@/lib/format";
import { AddToCartButton } from "@/features/cart/AddToCartButton";
import { clampQuantity, itemLine, type PriceOption } from "@/features/cart/cart-rules";
import { NotifyMeButton } from "@/features/requests/NotifyMeButton";
import { defaultOption, isBuildOnly, offeredOptions, priceChoices, priceOf, type Prices } from "./price-options";

export interface PurchaseItem {
  code: string;
  modelName: string;
  condition: Condition;
  warrantyLabel: string | null;
  thumbnailStorageKey: string | null;
  available: number;
  prices: Prices;
  /** The sale prices the category offers, in order; the buyer sees and buys only these. */
  priceOptions: readonly string[];
}

interface PurchasePanelProps {
  item: PurchaseItem;
  /** The product's heading (brand, condition, stock and the name as the page's h1), rendered by the page. */
  header: ReactNode;
  /** Store WhatsApp number (digits) and the product template from settings; no number = no WhatsApp button. */
  whatsApp: { number: string | null; template: string };
  /** Public URL of this page for the message ("" when the store has no domain set). */
  pageUrl: string;
  className?: string;
}

const optionLabel: Record<PriceOption, "inBuild" | "withBoard" | "alone"> = { InBuild: "inBuild", WithBoard: "withBoard", Alone: "alone" };
const optionHelp: Record<PriceOption, "inBuildHelp" | "withBoardHelp" | "aloneHelp"> = {
  InBuild: "inBuildHelp",
  WithBoard: "withBoardHelp",
  Alone: "aloneHelp"
};

/**
 * The buy box beside the gallery: the product heading, warranty and code chips, how to buy it (price options as tiles), the price
 * with quantity, buy / add-to-cart (or notify-me / build-only), WhatsApp and the way into RIGX Builder. Delivery, returns and warranty
 * terms live in their own panel under the gallery. On phones the main buttons move to a bar fixed at the bottom of the screen.
 */
export function PurchasePanel({ item, header, whatsApp, pageUrl, className = "" }: PurchasePanelProps) {
  const t = useTranslations("product");
  const locale = useLocale();
  const offered = offeredOptions(item.priceOptions);
  const [option, setOption] = useState<PriceOption>(() => defaultOption(offered));
  const [quantity, setQuantity] = useState(1);
  const [copied, setCopied] = useState(false);
  const choices = priceChoices(item.prices, offered);
  const unitPrice = priceOf(item.prices, option);
  const soldOut = item.available <= 0;
  const buildOnly = isBuildOnly(offered);
  const maxQuantity = item.condition === "Used" ? 1 : item.available;
  const count = clampQuantity({ condition: item.condition, maxQuantity }, quantity);
  const line = itemLine(item, option, unitPrice, count);

  const message = fillTemplate(whatsApp.template, { item: item.modelName, code: item.code, price: formatEgp(unitPrice, locale), link: pageUrl })
    || t("whatsApp", { item: item.modelName, code: item.code });
  const whatsAppHref = whatsApp.number ? whatsAppUrl(whatsApp.number, message) : null;
  const whatsAppLabel = soldOut ? t("askWhatsApp") : t("orderWhatsApp");
  const builderHref = `/builder?parts=${encodeURIComponent(item.code)}`;

  function copyItemCode() {
    navigator.clipboard?.writeText(item.code).then(() => {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }).catch(() => undefined);
  }

  return (
    <div className={`flex min-w-0 flex-col gap-4 rounded-panel border border-line bg-surface p-4 shadow-soft md:p-6 ${className}`}>
      {header}

      <div className="flex flex-wrap items-center gap-2">
        {item.warrantyLabel ? <StatusBadge tone="success" icon={ShieldIcon}>{t("info.warranty")}: {item.warrantyLabel}</StatusBadge> : null}
        <button
          type="button"
          onClick={copyItemCode}
          title={copied ? t("info.copiedCode") : t("info.copyCode")}
          className="press inline-flex h-7 items-center gap-1.5 rounded-full bg-sunken px-3 text-xs font-semibold text-ink-muted ring-1 ring-line transition-colors hover:text-ink hover:ring-orange/50"
        >
          <span>{t("info.itemCode")}</span>
          <span dir="ltr" className="font-mono text-ink">{item.code}</span>
          <span aria-hidden="true" className={copied ? "text-success" : ""}>{copied ? <CheckIcon size={13} /> : <CopyIcon size={13} />}</span>
        </button>
      </div>

      {choices.length > 0 ? (
        <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
          <legend className="mb-1 flex w-full flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
            <b className="text-[15px] font-bold">{t("price.legend")}</b>
            <span className="text-xs text-ink-muted">{t("price.hint")}</span>
          </legend>
          {choices.map((choice) => {
            const saving = item.prices.alone - choice.price;
            return (
              <label
                key={choice.option}
                className="flex cursor-pointer items-center gap-3 rounded-[16px] bg-surface px-3.5 py-2.5 ring-1 ring-line transition-[background-color,box-shadow] hover:ring-orange/50 has-checked:bg-orange-soft has-checked:ring-2 has-checked:ring-orange motion-reduce:transition-none"
              >
                <input
                  type="radio"
                  name="price-option"
                  checked={option === choice.option}
                  onChange={() => setOption(choice.option)}
                  className="size-5 shrink-0 cursor-pointer appearance-none rounded-full border-2 border-line bg-surface transition-[border-width,border-color] checked:border-[6px] checked:border-orange focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange"
                />
                <span className="flex min-w-0 flex-1 flex-col">
                  <b className="text-[14px] font-semibold md:text-[15px]">{t(`price.${optionLabel[choice.option]}`)}</b>
                  <span className="text-xs leading-5 text-ink-muted">{t(`price.${optionHelp[choice.option]}`)}</span>
                </span>
                <span className="flex shrink-0 flex-col items-end gap-1">
                  <b className="type-figure whitespace-nowrap text-[17px]">{formatEgp(choice.price, locale)}</b>
                  {saving > 0 ? <StatusBadge tone="success">{t("price.save", { amount: formatEgp(saving, locale) })}</StatusBadge> : null}
                </span>
              </label>
            );
          })}
        </fieldset>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[18px] bg-sunken px-4 py-3.5 ring-1 ring-line">
        <div className="flex flex-col gap-1">
          <span className="type-label">{count > 1 ? t("price.total") : t("price.price")}</span>
          <span className="type-figure text-[30px] leading-none md:text-[36px]">{formatEgp(unitPrice * count, locale)}</span>
        </div>
        {!soldOut && !buildOnly && item.condition === "New" && item.available > 1 ? (
          <QuantityStepper
            value={count}
            max={maxQuantity}
            onChange={setQuantity}
            label={t("quantity.label")}
            decreaseLabel={t("quantity.decrease")}
            increaseLabel={t("quantity.increase")}
          />
        ) : null}
      </div>

      {buildOnly ? <p className="m-0 rounded-[14px] bg-violet-soft px-3.5 py-2.5 text-sm leading-6 font-medium text-violet-text">{t("buildOnly.note")}</p> : null}

      <div className="flex flex-col gap-2.5 max-md:hidden">
        {soldOut ? (
          <NotifyMeButton target={{ itemCode: item.code, modelName: item.modelName }} className="h-12 w-full" />
        ) : buildOnly ? (
          <ButtonLink href={builderHref} variant="accent" icon={CpuIcon} className="h-12 w-full text-[15px]">{t("buildOnly.cta")}</ButtonLink>
        ) : (
          <div className="flex gap-2.5">
            <AddToCartButton line={line} thenOpenCart variant="accent" className="h-12 flex-1 text-[15px]">{t("buyNow")}</AddToCartButton>
            <AddToCartButton line={line} variant="primary" className="h-12 flex-1 text-[15px]" />
          </div>
        )}
        {whatsAppHref ? <WhatsAppButton href={whatsAppHref} variant="outline" className="h-11 w-full">{whatsAppLabel}</WhatsAppButton> : null}
      </div>

      {buildOnly ? null : (
        <Link href={builderHref} className="press group flex items-center gap-3 rounded-[16px] bg-violet-soft px-3.5 py-2.5 text-violet-text transition-colors hover:bg-violet hover:text-white">
          <span aria-hidden="true" className="flex size-9 shrink-0 items-center justify-center rounded-[11px] bg-violet text-white transition-colors group-hover:bg-white/20"><CpuIcon size={18} /></span>
          <span className="min-w-0 flex-1 text-[13.5px] font-semibold leading-5">{t("fitsMyPc")}</span>
          <span aria-hidden="true" className="flex shrink-0"><ArrowEndIcon size={17} /></span>
        </Link>
      )}

      <div data-sticky-bar="md" className="fixed inset-x-0 bottom-0 z-40 flex items-center gap-2 border-t border-line bg-surface/95 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-2.5 backdrop-blur-md md:hidden">
        {whatsAppHref ? <WhatsAppButton href={whatsAppHref} label={whatsAppLabel} className="shrink-0" /> : null}
        {soldOut ? (
          <NotifyMeButton target={{ itemCode: item.code, modelName: item.modelName }} className="flex-1" />
        ) : buildOnly ? (
          <ButtonLink href={builderHref} variant="accent" icon={CpuIcon} className="flex-1">{t("buildOnly.cta")}</ButtonLink>
        ) : (
          <>
            <AddToCartButton line={line} variant="primary" className="flex-1" />
            <AddToCartButton line={line} thenOpenCart variant="accent" className="flex-1">{t("buyNow")}</AddToCartButton>
          </>
        )}
      </div>
    </div>
  );
}
