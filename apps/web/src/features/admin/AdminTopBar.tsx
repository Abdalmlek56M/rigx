"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import {
  BellIcon, BoxIcon, ChevronDownIcon, ClipboardIcon, CpuIcon, ListIcon, MenuIcon,
  MoonIcon, PlusIcon, RegisterIcon, SearchIcon, SunIcon, TruckIcon, WalletIcon
} from "@/components/ui/icons";
import { Logo } from "@/components/ui/Logo";
import { Link } from "@/i18n/navigation";
import type { AdminArea } from "./admin-nav";
import { AREA_ICONS } from "./admin-nav-icons";
import { badgeLabel, type BadgeCounts } from "./badges/badge-rules";

interface AdminTopBarProps {
  active: AdminArea | null;
  permissions: readonly string[];
  badges: BadgeCounts;
  theme: "light" | "dark";
  density: "comfortable" | "compact";
  onOpenMenu: () => void;
  onOpenPalette: () => void;
  onToggleTheme: () => void;
  onToggleDensity: () => void;
}

/** Sticky command top bar across all admin screens: breadcrumb, search bar, quick-action launcher, alerts, density and theme toggle. */
export function AdminTopBar({
  active, permissions, badges, theme, density, onOpenMenu, onOpenPalette, onToggleTheme, onToggleDensity
}: AdminTopBarProps) {
  const t = useTranslations("admin");
  const [quickOpen, setQuickOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!quickOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) setQuickOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setQuickOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [quickOpen]);

  const can = (permission: string) => permissions.includes(permission);
  const quickItems = [
    can("Sales.CreatePOS") ? { key: "pos", href: "/admin/pos", icon: RegisterIcon, label: t("shell.quickCreate.pos"), hint: t("shell.quickCreate.posHint"), accent: "bg-orange/15 text-orange-text" } : null,
    can("Purchasing.ReceiveGoods") ? { key: "purchase", href: "/admin/purchases", icon: TruckIcon, label: t("shell.quickCreate.purchase"), hint: t("shell.quickCreate.purchaseHint"), accent: "bg-success/15 text-success" } : null,
    can("Finance.ManageExpenses") ? { key: "expense", href: "/admin/expenses#new-expense", icon: WalletIcon, label: t("shell.quickCreate.expense"), hint: t("shell.quickCreate.expenseHint"), accent: "bg-warning/15 text-warning" } : null,
    can("Catalog.ManageProducts") ? { key: "build", href: "/admin/builds", icon: CpuIcon, label: t("shell.quickCreate.build"), hint: t("shell.quickCreate.buildHint"), accent: "bg-carbon/10 text-ink" } : null,
    can("Sales.ViewOrders") ? { key: "orders", href: "/admin/orders?status=New", icon: ClipboardIcon, label: t("shell.quickCreate.orders"), hint: t("shell.quickCreate.ordersHint"), accent: "bg-orange/15 text-orange-text" } : null
  ].filter((item) => item !== null);

  const totalAlerts = (badges.orders ?? 0) + (badges.requests ?? 0);
  const alertBadge = badgeLabel(totalAlerts);
  const alertHref = (badges.orders ?? 0) > 0 ? "/admin/orders?status=New" : "/admin/requests?status=New";
  const ActiveIcon = active ? AREA_ICONS[active.key] : BoxIcon;

  return (
    <header className="admin-topbar sticky top-0 z-20 flex h-16 shrink-0 items-center justify-between gap-2 border-b border-line px-4 sm:gap-3 md:px-7">
      <div className="flex min-w-0 items-center gap-2 sm:gap-2.5">
        <button
          type="button" onClick={onOpenMenu} aria-label={t("shell.openMenu")}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-control border border-line bg-surface text-ink hover:bg-paper md:hidden"
        >
          <MenuIcon size={18} />
        </button>
        <Link href="/admin" aria-label={t("shell.home")} className="text-ink md:hidden"><Logo width={72} /></Link>
        <div className="hidden min-w-0 items-center gap-2 text-sm md:flex">
          <Link href="/admin" className="font-medium text-ink-muted hover:text-ink">{t("shell.eyebrow")}</Link>
          {active ? (
            <>
              <span aria-hidden="true" className="text-muted">/</span>
              <span className="inline-flex min-w-0 items-center gap-1.5 font-bold text-ink">
                <span className="flex text-orange-text"><ActiveIcon size={16} /></span>
                <span className="truncate">{t(`nav.areas.${active.key}`)}</span>
              </span>
            </>
          ) : null}
        </div>
      </div>

      <button
        type="button" onClick={onOpenPalette} aria-haspopup="dialog" aria-keyshortcuts="Control+K Meta+K" aria-label={t("shell.topBar.searchPlaceholder")}
        className="flex size-10 shrink-0 items-center justify-center gap-2.5 rounded-full border border-line bg-paper text-sm text-ink-muted transition-colors hover:border-input-line hover:text-ink sm:w-auto sm:max-w-md sm:flex-1 sm:shrink sm:justify-start sm:px-3.5"
      >
        <span className="flex text-orange-text"><SearchIcon size={16} /></span>
        <span className="hidden min-w-0 flex-1 truncate text-start sm:block">{t("shell.topBar.searchPlaceholder")}</span>
        <kbd dir="ltr" className="hidden rounded-md border border-line bg-surface px-1.5 py-0.5 font-mono text-[11px] text-ink-muted sm:inline-block">Ctrl K</kbd>
      </button>

      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        {quickItems.length > 0 ? (
          <div ref={menuRef} className="relative">
            <button
              type="button" aria-expanded={quickOpen} aria-haspopup="menu" onClick={() => setQuickOpen((open) => !open)}
              className="buy-sweep inline-flex h-10 items-center gap-1.5 rounded-full bg-orange px-3 text-xs font-bold text-on-orange shadow-soft sm:gap-2 sm:px-4 sm:text-sm"
            >
              <PlusIcon size={16} />
              <span className="hidden sm:inline">{t("shell.quickCreate.button")}</span>
              <ChevronDownIcon size={14} />
            </button>
            {quickOpen ? (
              <div role="menu" aria-label={t("shell.quickCreate.label")} className="pop-down absolute end-0 top-full z-30 mt-2 flex w-72 flex-col gap-1 rounded-card border border-line bg-surface p-2 shadow-lift">
                {quickItems.map((item) => {
                  const ItemIcon = item.icon;
                  return (
                    <Link
                      key={item.key} role="menuitem" href={item.href} onClick={() => setQuickOpen(false)}
                      className="flex items-start gap-2.5 rounded-control p-2.5 text-start transition-colors hover:bg-paper"
                    >
                      <span className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-control ${item.accent}`}>
                        <ItemIcon size={18} />
                      </span>
                      <span className="flex min-w-0 flex-col gap-0.5">
                        <span className="text-sm font-bold text-ink">{item.label}</span>
                        <span className="text-xs text-ink-muted">{item.hint}</span>
                      </span>
                    </Link>
                  );
                })}
              </div>
            ) : null}
          </div>
        ) : null}

        <div className="flex items-center gap-1 rounded-full border border-line bg-paper p-1">
          {(can("Sales.ViewOrders") || can("Requests.View")) ? (
            <Link
              href={alertHref}
              aria-label={totalAlerts > 0 ? t("shell.topBar.alerts", { count: totalAlerts }) : t("shell.topBar.noAlerts")}
              data-tip={totalAlerts > 0 ? t("shell.topBar.alerts", { count: totalAlerts }) : t("shell.topBar.noAlerts")}
              className="tip relative flex h-9 w-9 items-center justify-center rounded-full text-ink-muted transition-colors hover:bg-surface hover:text-ink"
            >
              <BellIcon size={17} />
              {alertBadge ? (
                <span className="badge-pop absolute -end-0.5 -top-0.5 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-orange px-1 text-[10px] font-bold text-on-orange">
                  {alertBadge}
                </span>
              ) : null}
            </Link>
          ) : null}

          <button
            type="button" onClick={onToggleDensity}
            aria-label={t("shell.topBar.toggleDensity")}
            data-tip={`${t("shell.menu.density")}: ${t(`shell.menu.${density}`)}`}
            className={`tip hidden h-9 w-9 items-center justify-center rounded-full transition-colors lg:flex ${density === "compact" ? "bg-orange-soft text-orange-text shadow-soft" : "text-ink-muted hover:bg-surface hover:text-ink"}`}
          >
            <ListIcon size={16} />
          </button>

          <button
            type="button" onClick={onToggleTheme}
            aria-label={t("shell.topBar.toggleTheme")}
            data-tip={t("shell.topBar.toggleTheme")}
            className="tip flex h-9 w-9 items-center justify-center rounded-full text-ink-muted transition-colors hover:bg-surface hover:text-ink"
          >
            <span key={theme} className="icon-swap flex">{theme === "dark" ? <SunIcon size={17} /> : <MoonIcon size={17} />}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
