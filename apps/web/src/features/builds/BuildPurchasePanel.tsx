"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { QuantityStepper } from "@/components/ui/QuantityStepper";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import { BanIcon, CheckIcon, MapPinIcon, ShieldIcon, TruckIcon, WrenchIcon } from "@/components/ui/icons";
import { fillTemplate, whatsAppUrl } from "@/lib/contact";
import { formatEgp } from "@/lib/format";
import { AddToCartButton } from "@/features/cart/AddToCartButton";
import { clampQuantity } from "@/features/cart/cart-rules";
import { buildCartLine, buildTitle, type BuildView } from "./build-view";

interface BuildPurchasePanelProps {
  build: BuildView;
  /** Store WhatsApp number (digits) and the build template from settings; no number = no WhatsApp button. */
  whatsApp: { number: string | null; template: string };
  /** Public URL of this page for the message ("" when the store has no domain set). */
  pageUrl: string;
  /** Whether the owner offers pickup from the premises (no address is shown to customers). */
  pickupEnabled: boolean;
}

/** Price, warranty & fulfillment highlights, copies stepper, buy / add-to-cart, WhatsApp and "edit in builder". */
export function BuildPurchasePanel({ build, whatsApp, pageUrl, pickupEnabled }: BuildPurchasePanelProps) {
  const t = useTranslations("build");
  const locale = useLocale();
  const [quantity, setQuantity] = useState(1);
  const soldOut = build.copies <= 0;
  const count = clampQuantity({ condition: null, maxQuantity: build.copies }, quantity);
  const line = buildCartLine(build, locale, count);
  const title = buildTitle(build, locale);
  const message = fillTemplate(whatsApp.template, { item: title, code: build.code, price: formatEgp(build.salePrice, locale), link: pageUrl })
    || t("whatsApp", { item: title, code: build.code });
  const whatsAppHref = whatsApp.number ? whatsAppUrl(whatsApp.number, message) : null;
  const whatsAppLabel = soldOut ? t("askWhatsApp") : t("orderWhatsApp");

  return (
    <Card padding="md" className="gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {build.warrantyLabel ? <StatusBadge tone="success" icon={ShieldIcon}>{build.warrantyLabel}</StatusBadge> : null}
          <StatusBadge tone="info" icon={CheckIcon}>{t("testedReady")}</StatusBadge>
        </div>
        <span dir="ltr" className="rounded-md bg-paper px-2.5 py-1 font-mono text-xs font-semibold text-ink-muted ring-1 ring-line">
          {build.code}
        </span>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-col gap-0.5">
          <span className="type-label">{count > 1 ? t("total") : t("priceNote")}</span>
          <span className="text-[32px] font-bold tabular-nums tracking-tight text-ink md:text-[36px]">{formatEgp(build.salePrice * count, locale)}</span>
        </div>
        {!soldOut && build.copies > 1 ? (
          <QuantityStepper
            value={count}
            max={build.copies}
            onChange={setQuantity}
            label={t("quantity.label")}
            decreaseLabel={t("quantity.decrease")}
            increaseLabel={t("quantity.increase")}
          />
        ) : null}
      </div>

      <div className="grid grid-cols-1 gap-2 rounded-card border border-line bg-paper/75 p-3 text-xs sm:grid-cols-2">
        {pickupEnabled ? (
          <div className="flex items-center gap-2">
            <span aria-hidden="true" className="shrink-0 text-orange-text"><MapPinIcon size={15} /></span>
            <span className="font-bold text-ink">{t("pickupLabel")}</span>
          </div>
        ) : null}
        <div className="flex items-start gap-2">
          <span aria-hidden="true" className="mt-0.5 shrink-0 text-orange-text"><TruckIcon size={15} /></span>
          <div className="flex min-w-0 flex-col">
            <span className="font-bold text-ink">{t("shippingLabel")}</span>
            <span className="text-ink-muted">{t("shippingReady")}</span>
          </div>
        </div>
      </div>

      {soldOut ? (
        <StatusBadge tone="neutral" icon={BanIcon}>{t("soldOut")}</StatusBadge>
      ) : (
        <div className="hidden gap-2.5 md:flex">
          <AddToCartButton line={line} thenOpenCart variant="accent" className="flex-1">{t("buyNow")}</AddToCartButton>
          <AddToCartButton line={line} variant="primary" className="flex-1" />
        </div>
      )}
      <div className="hidden gap-2.5 md:grid md:grid-cols-2">
        <ButtonLink href={`/builder?from=${build.code}`} variant="secondary" icon={WrenchIcon} className="w-full">{t("edit")}</ButtonLink>
        {whatsAppHref ? <WhatsAppButton href={whatsAppHref} variant="outline" className="w-full">{whatsAppLabel}</WhatsAppButton> : null}
      </div>

      <div data-sticky-bar="md" className="fixed inset-x-0 bottom-0 z-40 flex items-center gap-2 border-t border-line bg-surface/95 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-2.5 backdrop-blur-md md:hidden">
        {whatsAppHref ? <WhatsAppButton href={whatsAppHref} label={whatsAppLabel} className="shrink-0" /> : null}
        {soldOut ? null : (
          <>
            <AddToCartButton line={line} variant="primary" className="flex-1" />
            <AddToCartButton line={line} thenOpenCart variant="accent" className="flex-1">{t("buyNow")}</AddToCartButton>
          </>
        )}
      </div>
    </Card>
  );
}
