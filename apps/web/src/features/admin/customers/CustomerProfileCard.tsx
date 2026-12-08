"use client";

import type { ComponentType, ReactNode } from "react";
import { useLocale, useTranslations } from "next-intl";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { MailIcon, MapPinIcon, PhoneIcon, WhatsAppIcon } from "@/components/ui/icons";
import { Link } from "@/i18n/navigation";
import { whatsAppUrl } from "@/lib/contact";
import { formatEgp } from "@/lib/format";
import { parseUsage } from "@/lib/usage";
import { initials } from "@/features/account/profile-rules";
import { buttonClass, buttonIconSize } from "../kit/Button";
import { customerWhatsAppNumber } from "../orders/order-rules";
import { usePermissions } from "../use-permissions";
import type { CustomerProfile, ShippingRates } from "./customers-api";
import { governorateName, monthYear } from "./customer-rules";

/** One figure of the summary strip: the value large, its name under it. */
function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex min-w-0 flex-col items-center gap-0.5 px-2 py-3 text-center">
      <dd className="m-0 truncate text-[15px] font-bold tabular-nums text-ink">{value}</dd>
      <dt className="text-[11px] font-semibold text-ink-muted">{label}</dt>
    </div>
  );
}

/** A way to reach the customer: its icon on a tile, the value, and the buttons that use it (call, WhatsApp). */
function Contact({ icon: Icon, label, value, mono = false, children }: {
  icon: ComponentType<{ size?: number }>; label: string; value: string; mono?: boolean; children?: ReactNode;
}) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <span aria-hidden="true" className="flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-sunken text-ink-muted"><Icon size={16} /></span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="text-[11px] font-semibold text-ink-muted">{label}</span>
        <span dir={mono ? "ltr" : "auto"} title={value} className={`truncate text-start text-sm font-semibold text-ink ${mono ? "font-mono text-[13px]" : ""}`}>{value}</span>
      </span>
      {children ? <span className="flex shrink-0 gap-1">{children}</span> : null}
    </div>
  );
}

/** A label and its value side by side. */
function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4 text-sm">
      <dt className="shrink-0 text-ink-muted">{label}</dt>
      <dd dir="auto" className="m-0 min-w-0 text-end font-semibold">{value}</dd>
    </div>
  );
}

/**
 * The customer as one panel: who (initials, name, since when, state), the money in a strip (spent, orders, devices signed in), how to
 * reach them (email, phone with call and WhatsApp, governorate) and how they found the store. Read only — no API edits the profile.
 */
export function CustomerProfileCard({ profile, rates }: { profile: CustomerProfile; rates: ShippingRates }) {
  const t = useTranslations("admin.customers");
  const usageLabels = useTranslations("usage");
  const locale = useLocale();
  const { has } = usePermissions();
  const account = profile.account;
  const usage = parseUsage(profile.sales.stats.usage);
  const governorate = governorateName(rates.governorates, profile.governorate);
  const whatsApp = account.phone ? customerWhatsAppNumber(account.phone) : null;
  const iconButton = `tip ${buttonClass({ variant: "ghost", size: "sm", iconOnly: true })}`;

  return (
    <section className="flex min-w-0 flex-col overflow-hidden rounded-card border border-line bg-surface shadow-soft">
      <div className="flex items-center gap-3.5 border-b border-line bg-sunken/60 p-4 md:p-5">
        <span aria-hidden="true" className="flex size-14 shrink-0 items-center justify-center rounded-[16px] bg-orange text-lg font-bold text-on-orange shadow-soft">
          {initials(account.name)}
        </span>
        <span className="flex min-w-0 flex-col gap-1">
          <b dir="auto" className="truncate text-lg leading-6">{account.name}</b>
          <span className="text-xs text-ink-muted">{t("memberSince", { date: monthYear(account.createdAtUtc, locale) })}</span>
          <span className="flex flex-wrap gap-1.5">
            <StatusBadge tone={account.isActive ? "success" : "neutral"}>{account.isActive ? t("active") : t("inactive")}</StatusBadge>
            {profile.loginMethods.emailCode ? <StatusBadge tone="info">{t("emailCode")}</StatusBadge> : null}
            {profile.loginMethods.googleEmail ? <StatusBadge tone="neutral">{t("google")}</StatusBadge> : null}
          </span>
        </span>
      </div>

      <dl className="m-0 grid grid-cols-3 divide-x divide-line border-b border-line rtl:divide-x-reverse">
        <Stat label={t("totalSpent")} value={formatEgp(profile.sales.stats.totalSpent, locale)} />
        <Stat label={t("orderCount")} value={String(profile.sales.stats.orderCount)} />
        <Stat label={t("activeSessions")} value={String(account.activeSessions)} />
      </dl>

      <div className="flex flex-col gap-3 p-4 md:p-5">
        <Contact icon={MailIcon} label={t("email")} value={account.email} mono />
        <Contact icon={PhoneIcon} label={t("columns.phone")} value={account.phone ?? t("none")} mono={Boolean(account.phone)}>
          {account.phone ? (
            <a href={`tel:${account.phone}`} aria-label={t("call")} data-tip={t("call")} className={iconButton}><PhoneIcon size={buttonIconSize("sm")} /></a>
          ) : null}
          {whatsApp ? (
            <a href={whatsAppUrl(whatsApp)} target="_blank" rel="noreferrer" aria-label={t("whatsapp")} data-tip={t("whatsapp")} className={iconButton}>
              <WhatsAppIcon size={buttonIconSize("sm")} />
            </a>
          ) : null}
        </Contact>
        {governorate ? <Contact icon={MapPinIcon} label={t("governorate")} value={governorate} /> : null}
      </div>

      <dl className="m-0 flex flex-col gap-2.5 border-t border-line p-4 md:p-5">
        <Row label={t("leadSource")} value={profile.sales.stats.leadSource ?? t("none")} />
        <Row label={t("usage")} value={usage ? usageLabels(usage) : t("none")} />
      </dl>

      {profile.linkedStaff.length > 0 ? (
        <div className="flex flex-col gap-1.5 border-t border-line p-4 text-sm md:p-5">
          <b>{t("staffAccount")}</b>
          {profile.linkedStaff.map((staff) => has("System.ManageUsers") ? (
            <Link key={staff.id} href={`/admin/users/${staff.id}`} className="font-bold text-orange-text hover:underline">{staff.name}</Link>
          ) : (
            <span key={staff.id} className="font-bold">{staff.name}</span>
          ))}
        </div>
      ) : null}
    </section>
  );
}
