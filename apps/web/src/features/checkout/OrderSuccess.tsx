"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { displayPhone } from "@/lib/contact";
import { formatEgp } from "@/lib/format";
import { useMounted } from "@/lib/hooks/use-mounted";
import { mediaUrl } from "@/lib/media";
import { useSession } from "@/features/auth/use-session";
import { OrderWhatsAppLink, type OrderWhatsApp } from "@/features/tracking/OrderWhatsAppLink";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageHeader } from "@/components/ui/PageHeader";
import { Skeleton } from "@/components/ui/Skeleton";
import { BoxIcon, CheckIcon, ClockIcon, CopyIcon, ImagePlaceholderIcon, TruckIcon, UserIcon, WalletIcon } from "@/components/ui/icons";
import { CheckoutSteps } from "./CheckoutSteps";
import { readLastOrder, type PlacedOrder } from "./last-order";
import { depositOf, isTransfer } from "./order-rules";
import { TransferInstructions } from "./TransferInstructions";

/** The order reference on a glass chip in the dark header, with one press to copy it. */
function ReferenceChip({ reference }: { reference: string }) {
  const t = useTranslations("orderSuccess.track");
  const [copied, setCopied] = useState(false);

  function copy() {
    if (typeof navigator === "undefined" || !navigator.clipboard) return;
    void navigator.clipboard.writeText(reference);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  }

  return (
    <div className="flex flex-wrap items-center gap-3 rounded-card border border-line bg-surface/70 px-3.5 py-2.5 shadow-soft backdrop-blur">
      <span className="flex flex-col gap-0.5 pe-1">
        <span className="text-[11px] font-semibold text-ink-muted">{t("refLabel")}</span>
        <strong dir="ltr" className="font-mono text-[15px] font-bold tracking-wide text-ink">{reference}</strong>
      </span>
      <Button type="button" variant="secondary" size="sm" icon={copied ? CheckIcon : CopyIcon} onClick={copy}>
        {copied ? t("copiedRef") : t("copyRef")}
      </Button>
    </div>
  );
}

/** Where to follow the order from here: the private tracking link, the account (or making one) and WhatsApp. */
function TrackPanel({ order, whatsApp }: { order: PlacedOrder; whatsApp: OrderWhatsApp }) {
  const t = useTranslations("orderSuccess");
  const session = useSession();
  const signedIn = session.status === "signedIn";

  return (
    <Card title={t("track.title")} icon={TruckIcon} className="gap-4">
      <p className="m-0 text-sm leading-6 text-ink-muted">{t("track.lead")}</p>
      <div className="flex flex-wrap items-center gap-2.5">
        <ButtonLink href={`/t/${order.trackingToken}`} variant="accent" icon={TruckIcon}>{t("track.track")}</ButtonLink>
        <ButtonLink href={signedIn ? "/account" : "/login?next=/account"} variant="secondary" icon={UserIcon}>
          {signedIn ? t("track.myOrders") : t("track.createAccount")}
        </ButtonLink>
        <OrderWhatsAppLink whatsApp={whatsApp} reference={order.reference} label={t("whatsApp")} />
      </div>
      {session.status === "signedOut" ? (
        <p className="m-0 flex items-start gap-2.5 rounded-[14px] bg-sunken/60 px-3.5 py-3 text-xs leading-6 text-ink ring-1 ring-line">
          <span aria-hidden="true" className="mt-0.5 flex shrink-0 text-orange-text"><UserIcon size={16} /></span>
          {t("track.accountHint")}
        </p>
      ) : null}
    </Card>
  );
}

/** The road from here, as numbered stops on a rail: confirmation (with what to transfer), preparation, then shipping or pickup. */
function NextSteps({ order }: { order: PlacedOrder }) {
  const t = useTranslations("orderSuccess.steps");
  const locale = useLocale();
  const pickup = order.fulfillmentMethod === "Pickup";
  const deposit = depositOf(order.upfrontAmount, order.deliveryFee);
  const confirmation = [
    t("confirm"),
    !pickup && order.deliveryFee > 0 ? t("confirmShipping") : "",
    deposit > 0 ? t("confirmDeposit", { amount: formatEgp(deposit, locale) }) : ""
  ].filter(Boolean).join(" ");
  const steps = [
    { title: t("confirmTitle"), body: confirmation },
    { title: t("prepareTitle"), body: t("prepare") },
    { title: pickup ? t("pickupTitle") : t("shipTitle"), body: pickup ? t("pickup") : t("ship") }
  ];

  return (
    <Card title={t("title")} icon={ClockIcon}>
      <ol className="m-0 flex list-none flex-col p-0">
        {steps.map((step, index) => (
          <li key={step.title} className="flex items-stretch gap-3.5">
            <span className="flex flex-col items-center">
              <span
                className={`flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-bold tabular-nums ${
                  index === 0 ? "bg-flame text-white shadow-[0_8px_20px_-8px_var(--orange-glow)] ring-4 ring-orange/20" : "bg-sunken text-ink-muted ring-1 ring-line"
                }`}
              >
                {index + 1}
              </span>
              {index < steps.length - 1 ? <span aria-hidden="true" className="my-1 w-0.5 flex-1 rounded-full bg-line" /> : null}
            </span>
            <div className="mb-3 flex flex-1 flex-col gap-1 rounded-[14px] bg-sunken/60 px-3.5 py-3 ring-1 ring-line last:mb-0">
              <b className="text-sm text-ink">{step.title}</b>
              <span className="text-sm leading-6 text-ink-muted">{step.body}</span>
            </div>
          </li>
        ))}
      </ol>
    </Card>
  );
}

function AmountRow({ label, value, tone }: { label: string; value: string; tone?: "success" }) {
  return (
    <div className="flex items-baseline justify-between gap-3 text-sm">
      <dt className="font-medium text-ink-muted">{label}</dt>
      <dd className={`m-0 font-bold tabular-nums ${tone === "success" ? "text-success" : "text-ink"}`}>{value}</dd>
    </div>
  );
}

/** The placed order read like an invoice, the same way the checkout desk showed it: line tiles, the amounts, the total on a dark band. */
function Summary({ order }: { order: PlacedOrder }) {
  const t = useTranslations("orderSuccess.summary");
  const locale = useLocale();
  const count = order.items.reduce((sum, item) => sum + item.quantity, 0);
  const delivery = order.fulfillmentMethod === "Delivery";

  return (
    <Card
      as="aside" title={t("title")} icon={BoxIcon} className="lg:sticky lg:top-24"
      actions={<span className="rounded-full bg-surface px-2.5 py-1 text-xs font-bold text-ink ring-1 ring-line">{t("itemsCount", { count })}</span>}
    >
      <ul className="m-0 flex list-none flex-col gap-2 p-0">
        {order.items.map((item) => (
          <li key={`${item.code}-${item.name}`} className="flex items-center gap-3 rounded-[14px] bg-sunken/60 p-2 ring-1 ring-line">
            <span className="relative flex size-13 shrink-0 items-center justify-center overflow-hidden rounded-[11px] bg-surface text-muted ring-1 ring-line">
              {item.thumbnailStorageKey ? (
                // eslint-disable-next-line @next/next/no-img-element -- media is served by the API through the same-origin rewrite
                <img src={mediaUrl(item.thumbnailStorageKey)} alt="" className="product-photo h-full w-full object-cover" />
              ) : (
                <ImagePlaceholderIcon size={20} />
              )}
              {item.quantity > 1 ? (
                <span className="absolute end-0.5 top-0.5 min-w-5 rounded-full bg-ink px-1 text-center text-[10px] font-bold leading-5 text-surface tabular-nums">
                  {item.quantity}×
                </span>
              ) : null}
            </span>
            <span className="flex min-w-0 flex-1 flex-col gap-1">
              <span className="line-clamp-2 text-[13px] font-bold leading-5 text-ink"><bdi dir="auto">{item.name}</bdi></span>
              {item.code ? <span dir="ltr" className="self-start font-mono text-[11px] font-medium text-ink-muted">{item.code}</span> : null}
            </span>
            <b className="type-figure self-start whitespace-nowrap pt-0.5 text-[14px]">{formatEgp(item.lineTotal, locale)}</b>
          </li>
        ))}
      </ul>

      <dl className="m-0 flex flex-col gap-2.5 rounded-[16px] bg-sunken/60 px-3.5 py-3 ring-1 ring-line">
        <AmountRow label={t("subtotal")} value={formatEgp(order.subtotal, locale)} />
        {order.couponDiscount > 0 ? (
          <AmountRow label={t("couponDiscount", { code: order.couponCode ?? "" })} value={`− ${formatEgp(order.couponDiscount, locale)}`} tone="success" />
        ) : null}
        {delivery ? (
          <AmountRow
            label={t("shipping")} value={order.deliveryFee > 0 ? formatEgp(order.deliveryFee, locale) : t("freeShipping")}
            tone={order.deliveryFee > 0 ? undefined : "success"}
          />
        ) : null}
      </dl>

      <div data-theme="dark" className="bg-forge relative isolate flex items-center justify-between gap-3 overflow-hidden rounded-[18px] border border-line px-4 py-3.5 text-ink">
        <span aria-hidden="true" className="pointer-events-none absolute -end-10 -top-12 -z-10 size-32 rounded-full bg-orange/25 blur-[50px]" />
        <span className="text-sm font-bold">{t("total")}</span>
        <span className="type-figure whitespace-nowrap text-[28px] leading-none">{formatEgp(order.total, locale)}</span>
      </div>

      {order.upfrontDue > 0 ? (
        <div className="flex items-center justify-between gap-3 rounded-[14px] bg-warning/10 px-3.5 py-3 ring-1 ring-warning/35">
          <span className="flex items-center gap-2 text-sm font-bold text-ink">
            <span aria-hidden="true" className="flex shrink-0 text-warning"><WalletIcon size={17} /></span>
            {t("upfront")}
          </span>
          <b className="type-figure whitespace-nowrap text-[17px]">{formatEgp(order.upfrontDue, locale)}</b>
        </div>
      ) : null}
    </Card>
  );
}

/**
 * The confirmation after checkout: a dark header that closes the checkout steps (the reference with a copy button, and the phone
 * we will call), then where to follow the order, the transfer details when paying by transfer, the road from here, and the order
 * read like an invoice beside them. The order comes from this tab's storage, so the page waits for the browser before drawing it.
 */
export function OrderSuccess({ whatsApp, transferInstructions }: { whatsApp: OrderWhatsApp; transferInstructions: string | null }) {
  const t = useTranslations("orderSuccess");
  const tp = useTranslations("checkout.payment");
  const mounted = useMounted();

  if (!mounted) {
    return (
      <div className="shell flex flex-col gap-5 pt-5 md:pt-7">
        <Skeleton className="h-56 rounded-panel" />
        <Skeleton className="h-40 rounded-card" />
      </div>
    );
  }

  const order = readLastOrder();
  if (!order) {
    return (
      <section className="shell pt-5 md:pt-7">
        <EmptyState
          icon={BoxIcon} title={t("missing.title")} help={t("missing.help")} className="mx-auto max-w-[640px]"
          action={(
            <div className="flex flex-wrap justify-center gap-2">
              <ButtonLink href="/" variant="secondary" size="sm">{t("home")}</ButtonLink>
              <ButtonLink href="/warranty" variant="ghost" size="sm">{t("trackingHelp")}</ButtonLink>
            </div>
          )}
        />
      </section>
    );
  }

  return (
    <>
      <PageHeader
        tone="forge" atmosphere icon={CheckIcon} title={t("title")}
        lead={t.rich("lead", { phone: () => <bdi dir="ltr" className="whitespace-nowrap font-mono font-bold text-ink">{displayPhone(order.phoneNumber)}</bdi> })}
        actions={<ReferenceChip reference={order.reference} />}
        below={<CheckoutSteps current={3} />}
      />
      <section className="shell grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_400px]">
        <div className="flex min-w-0 flex-col gap-5">
          <TrackPanel order={order} whatsApp={whatsApp} />
          {transferInstructions && isTransfer(order.paymentMethod) ? (
            <Card title={tp("transferTitle")} icon={WalletIcon} className="border-orange/35 text-sm leading-7">
              <TransferInstructions text={transferInstructions} titled={false} />
            </Card>
          ) : null}
          <NextSteps order={order} />
        </div>
        <Summary order={order} />
      </section>
    </>
  );
}
