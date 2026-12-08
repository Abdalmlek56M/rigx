"use client";

import { useLocale, useTranslations } from "next-intl";
import { CountUp } from "@/components/ui/CountUp";
import { ArrowEndIcon, CheckIcon, ClipboardIcon, ClockIcon, InboxIcon, SparkleIcon, UndoIcon, WalletIcon } from "@/components/ui/icons";
import { useSession } from "@/features/auth/use-session";
import { Link } from "@/i18n/navigation";
import { formatDate } from "@/lib/format";
import type { DashboardData } from "./dashboard-api";

const formatCount = (value: number) => String(value);

/**
 * The top of the dashboard, a dark panel: a greeting, how much work is waiting, and one tile per queue (new orders, payments,
 * expired holds, returns, requests, due expenses) that opens the filtered list. Waiting queues come first and glow; empty ones
 * show a tick. The headline numbers live once, in the KPI cards under it.
 */
export function CommandCenter({ data, newRequests }: { data: DashboardData; newRequests: number }) {
  const t = useTranslations("admin.dashboard");
  const locale = useLocale();
  const session = useSession();
  const name = session.status === "signedIn" ? (session.user.fullName || session.user.username) : "RIGX";
  const { todo } = data;

  const queues = [
    { key: "newOrders", count: todo.newOrders, href: "/admin/orders?status=New", icon: ClipboardIcon },
    { key: "awaitingPayment", count: todo.awaitingPayment, href: "/admin/orders?todo=awaitingPayment", icon: WalletIcon },
    { key: "expiredReservations", count: todo.expiredReservations, href: "/admin/orders?todo=expiredReservations", icon: ClockIcon },
    { key: "pendingReturns", count: todo.pendingReturns, href: "/admin/orders", icon: UndoIcon },
    { key: "newRequests", count: newRequests, href: "/admin/requests?status=New", icon: InboxIcon },
    { key: "recurringExpensesDue", count: todo.recurringExpensesDue, href: "/admin/expenses", icon: WalletIcon }
  ] as const;
  const waiting = queues.reduce((sum, queue) => sum + queue.count, 0);
  const ordered = [...queues].sort((a, b) => Number(b.count > 0) - Number(a.count > 0));

  return (
    <section data-theme="dark" aria-labelledby="command-center-title" className="bg-forge relative isolate flex flex-col gap-5 overflow-hidden rounded-panel p-5 shadow-lift md:p-6">
      <div aria-hidden="true" className="pointer-events-none absolute -top-24 end-[10%] -z-10 size-72 rounded-full bg-orange/20 blur-[100px]" />
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex min-w-0 flex-col gap-1.5">
          <span className="type-eyebrow inline-flex w-fit items-center gap-1.5"><SparkleIcon size={13} />{t("hero.eyebrow")}</span>
          <h2 id="command-center-title" className="m-0 type-block-title text-white">{t("hero.greeting", { name })}</h2>
          <p className="m-0 text-[15px] text-white/75">{waiting > 0 ? t("hero.needsAction", { count: waiting }) : t("hero.allClear")}</p>
        </div>
        <span className="rounded-full bg-white/[0.06] px-3 py-1.5 text-xs font-medium text-white/75 ring-1 ring-white/10">
          {t("comparedWith", { from: formatDate(data.previousFrom, locale), to: formatDate(data.previousTo, locale) })}
        </span>
      </div>

      <div className="flex flex-col gap-2.5">
        <h3 className="m-0 type-section-title text-white/90">{t("todo.title")}</h3>
        <ul className="m-0 grid list-none gap-2.5 p-0 sm:grid-cols-2 xl:grid-cols-3">
          {ordered.map(({ key, count, href, icon: Icon }) => {
            const active = count > 0;
            return (
              <li key={key}>
                <Link
                  href={href}
                  className={`path-tile press flex min-h-[76px] items-center gap-3 rounded-[18px] p-3.5 transition-colors ${active ? "bg-white/[0.08] ring-1 ring-orange/45 hover:bg-white/[0.12]" : "bg-white/[0.03] ring-1 ring-white/10 hover:bg-white/[0.07]"}`}
                >
                  <span aria-hidden="true" className={`flex size-10 shrink-0 items-center justify-center rounded-[12px] ${active ? "bg-flame text-white shadow-[0_10px_22px_-12px_var(--orange-glow)]" : "bg-success-soft text-success"}`}>
                    {active ? <Icon size={19} /> : <CheckIcon size={18} />}
                  </span>
                  <span className={`min-w-0 flex-1 text-sm font-semibold leading-6 ${active ? "text-white" : "text-white/65"}`}>{t(`todo.${key}`)}</span>
                  <span className={`type-figure text-[24px] leading-none ${active ? "text-white" : "text-white/45"}`}>
                    <CountUp value={count} format={formatCount} />
                  </span>
                  <span aria-hidden="true" className="path-arrow flex text-white/50"><ArrowEndIcon size={16} /></span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
