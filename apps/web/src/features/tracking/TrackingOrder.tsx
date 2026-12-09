"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import type { Schemas } from "@rigx/api-client";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { InfoField, InfoGrid } from "@/components/ui/InfoGrid";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { orderTone } from "@/components/ui/status-badge-rules";
import { BoxIcon, CheckIcon, CopyIcon, InfoIcon, LinkIcon, LockIcon, TruckIcon, UserIcon } from "@/components/ui/icons";
import { useSession } from "@/features/auth/use-session";
import { formatEgp } from "@/lib/format";
import { OrderWhatsAppLink, type OrderWhatsApp } from "./OrderWhatsAppLink";
import { RatingForm } from "./RatingForm";
import { TrackingTimeline } from "./TrackingTimeline";
import { orderStatusKey, trackingSteps } from "./tracking-steps";

/**
 * Live private tracking portal (`/t/[token]`):
 * Executive header with status badge, 1-click reference & link copy, 2-column timeline + delivery/items layout, and rating form.
 */
export function TrackingOrder({ view, token, whatsApp }: { view: Schemas["TrackingView"]; token: string; whatsApp: OrderWhatsApp }) {
  const t = useTranslations("tracking");
  const tStatus = useTranslations("orderStatus");
  const locale = useLocale();
  const session = useSession();
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedRef, setCopiedRef] = useState(false);
  const status = orderStatusKey(view.status);
  const open = status !== "Delivered" && status !== "Cancelled";
  const showRemaining = open && view.remaining > 0;
  const showUpfront = open && view.upfrontDue > 0;
  const shippingFacts = (view.courierName ? 1 : 0) + (view.waybillNumber ? 1 : 0);

  function copyUrl() {
    if (typeof window === "undefined" || !navigator.clipboard) return;
    void navigator.clipboard.writeText(window.location.href);
    setCopiedLink(true);
    window.setTimeout(() => setCopiedLink(false), 1800);
  }

  function copyReference() {
    if (typeof navigator === "undefined" || !navigator.clipboard) return;
    void navigator.clipboard.writeText(view.reference);
    setCopiedRef(true);
    window.setTimeout(() => setCopiedRef(false), 1800);
  }

  return (
    <div className="mx-auto flex max-w-[940px] flex-col gap-5">
      <div data-theme="dark" className="bg-forge relative isolate flex flex-col gap-5 overflow-hidden rounded-panel border border-line px-5 py-6 text-ink shadow-lift md:px-8 md:py-7">
        <span aria-hidden="true" className="pointer-events-none absolute -top-24 end-[12%] -z-10 size-72 rounded-full bg-orange/20 blur-[100px]" />
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex min-w-0 items-start gap-4">
            <span aria-hidden="true" className="flex size-13 shrink-0 items-center justify-center rounded-[16px] bg-flame text-white shadow-[0_12px_26px_-12px_var(--orange-glow)] max-sm:hidden">
              <TruckIcon size={26} />
            </span>
            <div className="flex min-w-0 flex-col gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={copyReference}
                  className="inline-flex h-7 items-center gap-1.5 rounded-full bg-white/8 px-3 font-mono text-xs font-bold text-ink ring-1 ring-white/15 transition-colors hover:bg-white/15"
                >
                  <span dir="ltr">{view.reference}</span>
                  {copiedRef ? <CheckIcon size={12} /> : <CopyIcon size={12} />}
                </button>
                <StatusBadge tone={orderTone(status)}>{tStatus(status)}</StatusBadge>
              </div>
              <h1 className="type-page-title m-0">{t(`headings.${status}`)}</h1>
              {open && view.deliveryTime ? (
                <p className="m-0 text-[15px] font-medium text-ink-muted">{t("expected", { time: view.deliveryTime })}</p>
              ) : null}
              <p className="m-0 flex items-center gap-1.5 text-xs text-ink-muted">
                <span aria-hidden="true" className="flex text-orange-text"><LockIcon size={13} /></span>
                {t("privateNote")}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button type="button" variant="secondary" size="sm" icon={copiedLink ? CheckIcon : LinkIcon} onClick={copyUrl}>
              {copiedLink ? t("copiedLink") : t("copyLink")}
            </Button>
            {session.status === "signedIn" ? (
              <ButtonLink href="/account" variant="secondary" size="sm" icon={UserIcon}>
                {t("myOrders")}
              </ButtonLink>
            ) : null}
            <OrderWhatsAppLink whatsApp={whatsApp} reference={view.reference} label={t("ask")} />
          </div>
        </div>
      </div>

      {view.detailsHidden ? (
        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-2">
          <Card title={t("timeline")} icon={TruckIcon} padding="md">
            <TrackingTimeline steps={trackingSteps(view.status, view.fulfillmentMethod, view.timeline)} />
          </Card>
          <Card title={t("expiredTitle")} icon={InfoIcon} padding="md" className="gap-3">
            <p className="m-0 text-sm leading-7 text-ink-muted">{t("expired")}</p>
            <OrderWhatsAppLink whatsApp={whatsApp} reference={view.reference} label={t("ask")} variant="solid" className="self-start" />
          </Card>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[1.05fr_0.95fr]">
            <Card title={t("timeline")} icon={TruckIcon} padding="md">
              <TrackingTimeline steps={trackingSteps(view.status, view.fulfillmentMethod, view.timeline)} />
            </Card>

            <div className="flex flex-col gap-5">
              <Card title={t("details")} icon={InfoIcon} padding="md" className="gap-3.5">
                {/* Courier and waybill share a row; a tile left alone in its row takes the whole row. */}
                <InfoGrid columns={2}>
                  {view.courierName ? <InfoField label={t("courier")} value={view.courierName} /> : null}
                  {view.waybillNumber ? <InfoField label={t("waybill")} ltr value={view.waybillNumber} /> : null}
                  {view.maskedPhone ? <InfoField label={t("phone")} ltr value={view.maskedPhone} wide={shippingFacts % 2 === 0} /> : null}
                  {view.area ? <InfoField label={t("address")} value={view.area} wide /> : null}
                  {showRemaining ? <InfoField label={t("remaining")} value={formatEgp(view.remaining, locale)} wide={!showUpfront} /> : null}
                  {showUpfront ? <InfoField label={t("upfrontDue")} value={formatEgp(view.upfrontDue, locale)} wide={!showRemaining} /> : null}
                </InfoGrid>
              </Card>

              <Card title={t("items")} icon={BoxIcon} padding="md" className="gap-3">
                <ul className="m-0 flex list-none flex-col gap-2 p-0">
                  {view.items.map((item) => (
                    <li key={`${item.code}-${item.name}`} className="flex items-center justify-between gap-3 rounded-[14px] bg-sunken/60 px-3.5 py-2.5 text-sm ring-1 ring-line">
                      <span dir="auto" className="flex min-w-0 flex-wrap items-center gap-1.5 font-semibold text-ink [unicode-bidi:isolate]">
                        <span>{item.name}</span>
                        {item.code ? <span dir="ltr" className="rounded-[7px] bg-surface px-1.5 py-0.5 font-mono text-xs font-medium text-ink-muted ring-1 ring-line">{item.code}</span> : null}
                      </span>
                      {item.quantity > 1 ? (
                        <StatusBadge tone="neutral">× {item.quantity}</StatusBadge>
                      ) : null}
                    </li>
                  ))}
                </ul>
              </Card>
            </div>
          </div>

          <RatingForm token={token} canRate={view.canRate} score={view.satisfactionScore} />
        </>
      )}
    </div>
  );
}
