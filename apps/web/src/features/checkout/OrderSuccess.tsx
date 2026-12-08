"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { displayPhone } from "@/lib/contact";
import { formatEgp } from "@/lib/format";
import { useMounted } from "@/lib/hooks/use-mounted";
import { useSession } from "@/features/auth/use-session";
import { OrderWhatsAppLink, type OrderWhatsApp } from "@/features/tracking/OrderWhatsAppLink";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { BoxIcon, CheckIcon, CopyIcon, HelpIcon, TruckIcon, UserIcon, WalletIcon } from "@/components/ui/icons";
import { readLastOrder, type PlacedOrder } from "./last-order";
import { depositOf, isTransfer } from "./order-rules";
import { TransferInstructions } from "./TransferInstructions";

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
    <Card title={t("title")} icon={HelpIcon} padding="md" className="gap-4">
      <ol className="m-0 flex list-none flex-col p-0">
        {steps.map((step, index) => (
          <li key={step.title} className="flex items-stretch gap-3.5">
            <span className="flex flex-col items-center">
              <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full font-mono text-sm font-bold ${index === 0 ? "accent-strong shadow-soft" : "surface-strong"}`}>
                {index + 1}
              </span>
              {index < steps.length - 1 ? <span aria-hidden="true" className="my-1 w-0.5 flex-1 bg-line" /> : null}
            </span>
            <div className="mb-4 flex flex-1 flex-col gap-0.5 rounded-control border border-line/80 bg-paper/65 px-3.5 py-2.5 last:mb-0">
              <b className="text-sm text-ink">{step.title}</b>
              <span className="text-sm leading-6 text-ink-muted">{step.body}</span>
            </div>
          </li>
        ))}
      </ol>
    </Card>
  );
}

function Summary({ order }: { order: PlacedOrder }) {
  const t = useTranslations("orderSuccess.summary");
  const locale = useLocale();

  return (
    <Card title={t("title")} icon={BoxIcon} padding="md" className="gap-3.5">
      <ul className="m-0 flex list-none flex-col divide-y divide-line p-0">
        {order.items.map((item) => (
          <li key={`${item.code}-${item.name}`} className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0 text-sm">
            <span dir="auto" className="flex min-w-0 flex-wrap items-center gap-1.5 font-semibold text-ink [unicode-bidi:isolate]">
              <span>{item.quantity > 1 ? `${item.quantity} × ` : ""}{item.name}</span>
              {item.code ? <span dir="ltr" className="rounded bg-paper px-1.5 py-0.5 font-mono text-[11px] font-medium text-ink-muted">{item.code}</span> : null}
            </span>
            <b className="shrink-0 tabular-nums text-ink">{formatEgp(item.lineTotal, locale)}</b>
          </li>
        ))}
      </ul>
      <dl className="m-0 flex flex-col gap-2.5 border-t border-line pt-3.5">
        {order.couponDiscount > 0 ? (
          <div className="flex justify-between text-sm">
            <dt className="text-ink-muted">{t("couponDiscount", { code: order.couponCode ?? "" })}</dt>
            <dd className="m-0 font-bold tabular-nums text-success">− {formatEgp(order.couponDiscount, locale)}</dd>
          </div>
        ) : null}
        {order.fulfillmentMethod === "Delivery" ? (
          <div className="flex justify-between text-sm">
            <dt className="text-ink-muted">{t("shipping")}</dt>
            <dd className={`m-0 tabular-nums ${order.deliveryFee > 0 ? "" : "font-bold text-success"}`}>
              {order.deliveryFee > 0 ? formatEgp(order.deliveryFee, locale) : t("freeShipping")}
            </dd>
          </div>
        ) : null}
        <div className="mt-1 flex items-baseline justify-between rounded-control border border-orange/30 bg-orange-soft/45 px-3.5 py-2.5">
          <dt className="font-bold text-ink">{t("total")}</dt>
          <dd className="m-0 text-[22px] font-bold tabular-nums text-ink">{formatEgp(order.total, locale)}</dd>
        </div>
        {order.upfrontDue > 0 ? (
          <div className="flex justify-between rounded-control border border-warning/35 bg-warning/10 px-3 py-2 text-sm">
            <dt className="font-semibold text-ink">{t("upfront")}</dt>
            <dd className="m-0 font-bold tabular-nums text-ink">{formatEgp(order.upfrontDue, locale)}</dd>
          </div>
        ) : null}
      </dl>
    </Card>
  );
}

/** The confirmation after checkout: executive celebration hero, 1-click reference copy, direct live tracking & account actions, transfer card, and 2-column roadmap + receipt. */
export function OrderSuccess({ whatsApp, transferInstructions }: { whatsApp: OrderWhatsApp; transferInstructions: string | null }) {
  const t = useTranslations("orderSuccess");
  const tp = useTranslations("checkout.payment");
  const session = useSession();
  const [copied, setCopied] = useState(false);
  const mounted = useMounted();
  if (!mounted) return null;
  const order = readLastOrder();

  if (!order) {
    return (
      <Card padding="lg" className="mx-auto max-w-[640px] items-center gap-3 text-center">
        <p className="m-0 type-section-title">{t("missing")}</p>
        <div className="flex flex-wrap justify-center gap-2">
          <ButtonLink href="/" variant="secondary" size="sm">{t("home")}</ButtonLink>
          <ButtonLink href="/warranty" variant="ghost" size="sm">{t("trackingHelp")}</ButtonLink>
        </div>
      </Card>
    );
  }

  function copyReference() {
    if (!order || typeof navigator === "undefined" || !navigator.clipboard) return;
    void navigator.clipboard.writeText(order.reference);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  }

  return (
    <div className="mx-auto flex w-full max-w-[920px] flex-col gap-5">
      <Card padding="lg" className="accent-panel gap-5">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
          <div className="flex items-start gap-3.5">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-success text-surface shadow-soft">
              <CheckIcon size={24} />
            </span>
            <div className="flex flex-col gap-1.5">
              <h1 className="type-page-title m-0">{t("title")}</h1>
              <p className="m-0 max-w-2xl text-sm leading-7 text-ink-muted">
                {t.rich("lead", { phone: () => <bdi dir="ltr" className="font-mono font-bold text-ink">{displayPhone(order.phoneNumber)}</bdi> })}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2 rounded-card border border-line bg-surface px-3.5 py-2.5 shadow-soft">
            <div className="flex flex-col gap-0.5 pe-2">
              <span className="text-[11px] font-semibold text-ink-muted">{t("track.refLabel")}</span>
              <strong dir="ltr" className="font-mono text-sm font-bold text-ink">{order.reference}</strong>
            </div>
            <Button type="button" variant="secondary" size="sm" icon={copied ? CheckIcon : CopyIcon} onClick={copyReference}>
              {copied ? t("track.copiedRef") : t("track.copyRef")}
            </Button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 border-t border-line/80 pt-4">
          <ButtonLink href={`/t/${order.trackingToken}`} variant="accent" icon={TruckIcon}>
            {t("track.track")}
          </ButtonLink>
          {session.status === "signedIn" ? (
            <ButtonLink href="/account" variant="secondary" icon={UserIcon}>
              {t("track.myOrders")}
            </ButtonLink>
          ) : (
            <ButtonLink href="/login?next=/account" variant="secondary" icon={UserIcon}>
              {t("track.createAccount")}
            </ButtonLink>
          )}
          <OrderWhatsAppLink whatsApp={whatsApp} reference={order.reference} label={t("whatsApp")} />
        </div>

        {session.status === "signedOut" ? (
          <p className="m-0 text-xs text-ink-muted">{t("track.accountHint")}</p>
        ) : null}
      </Card>

      {transferInstructions && isTransfer(order.paymentMethod) ? (
        <Card title={tp("transferTitle")} icon={WalletIcon} padding="md" className="border-orange/35 bg-orange-soft/35 gap-2 text-sm leading-7">
          <TransferInstructions text={transferInstructions} titled={false} />
        </Card>
      ) : null}

      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[1.08fr_0.92fr]">
        <NextSteps order={order} />
        <Summary order={order} />
      </div>
    </div>
  );
}
