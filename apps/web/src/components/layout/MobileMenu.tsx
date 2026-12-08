"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { ModalSheet } from "@/components/ui/ModalSheet";
import { IconButton } from "@/components/ui/Button";
import { CategoryIcon } from "@/components/ui/category-icon";
import { Logo } from "@/components/ui/Logo";
import {
  BoxIcon, CaseIcon, ChevronDownIcon, CloseIcon, CpuIcon, HelpIcon,
  MapPinIcon, MenuIcon, ShieldIcon, SparkleIcon, UserIcon, WrenchIcon
} from "@/components/ui/icons";
import { AccountLink } from "@/features/auth/AccountLink";
import { useSession } from "@/features/auth/use-session";
import { initials } from "@/features/account/profile-rules";
import { Link } from "@/i18n/navigation";
import { localizedName } from "@/lib/localized-name";
import { mediaUrl } from "@/lib/media";
import type { MenuCategory } from "@/lib/storefront";
import { LocaleSwitch } from "./LocaleSwitch";
import { HEADER_ICON_BUTTON, categoryHref } from "./nav-links";
import { ThemeToggle } from "./ThemeToggle";

const rowClass = "flex min-h-11 items-center gap-2.5 rounded-control px-3 text-sm font-semibold text-ink transition-colors hover:bg-paper";

/** Executive Mobile & Tablet Navigation Drawer: branded header, account identity card, PC Builder & Warranty quick cards, store pages, and collapsible hardware categories. */
export function MobileMenu({ categories, englishEnabled }: { categories: MenuCategory[]; englishEnabled: boolean }) {
  const t = useTranslations("header");
  const tc = useTranslations("common");
  const locale = useLocale();
  const session = useSession();
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState<ReadonlySet<string>>(() => new Set());
  const close = () => setOpen(false);

  const user = session.status === "signedIn" ? session.user : null;
  const isStaffUser = Boolean(user && user.permissions && user.permissions.length > 0);

  function toggleCategory(slug: string) {
    setExpanded((curr) => {
      const next = new Set(curr);
      if (!next.delete(slug)) next.add(slug);
      return next;
    });
  }

  return (
    <div className="xl:hidden">
      <button
        type="button" aria-label={t("menu")} data-tip={t("menu")} data-tip-side="bottom" aria-haspopup="dialog" aria-expanded={open}
        onClick={() => setOpen(true)} className={`tip ${HEADER_ICON_BUTTON}`}
      >
        <MenuIcon />
      </button>

      <ModalSheet open={open} onClose={close} label={t("menu")} edge="start" fullHeight>
        <div className="flex h-full flex-col bg-surface">
          {/* Branded Studio Header */}
          <div className="flex items-center justify-between gap-3 border-b border-line bg-paper/75 px-4 py-3.5">
            <div className="flex min-w-0 flex-col gap-0.5">
              <Link href="/" onClick={close} className="flex text-ink">
                <Logo width={94} />
              </Link>
              <span className="flex items-center gap-1 truncate text-[11px] font-medium text-ink-muted">
                <MapPinIcon size={12} />
                <span>{t("mobileLocation")}</span>
              </span>
            </div>
            <IconButton icon={CloseIcon} label={tc("close")} variant="secondary" onClick={close} />
          </div>

          <nav
            aria-label={t("navLabel")}
            onClick={(event) => (event.target as HTMLElement).closest("a") && close()}
            className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto overscroll-contain p-3.5"
          >
            {/* Member Identity / Sign-In Card */}
            <div className="flex flex-col gap-2 rounded-card border border-line bg-paper/75 p-3">
              <AccountLink className="flex items-center gap-3 rounded-control p-1 transition-colors hover:bg-surface">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-orange-soft text-sm font-bold text-orange-text ring-1 ring-orange/30">
                  {user?.avatarStorageKey ? (
                    // eslint-disable-next-line @next/next/no-img-element -- API media served through local rewrite
                    <img src={mediaUrl(user.avatarStorageKey)} alt="" className="h-full w-full object-cover" />
                  ) : user ? (
                    <span aria-hidden="true">{initials(user.fullName || user.email)}</span>
                  ) : (
                    <UserIcon size={18} />
                  )}
                </span>
                <span className="flex min-w-0 flex-1 flex-col">
                  <b className="truncate text-sm text-ink">{user ? (user.fullName || t("account")) : t("account")}</b>
                  <span dir={user ? "ltr" : undefined} className="truncate text-start text-xs text-ink-muted">
                    {user ? user.email : t("mobileSignInHint")}
                  </span>
                </span>
              </AccountLink>
              {isStaffUser ? (
                <Link
                  href="/admin"
                  className="flex h-8 items-center justify-center gap-1.5 rounded-control border border-orange/35 bg-orange-soft/65 px-3 text-xs font-bold text-orange-text transition-colors hover:bg-orange-soft"
                >
                  <SparkleIcon size={13} />
                  <span>{t("mobileAdmin")}</span>
                </Link>
              ) : null}
            </div>

            {/* Featured Hardware Quick Cards */}
            <div className="grid grid-cols-2 gap-2.5">
              <Link
                href="/builder"
                className="flex flex-col justify-between gap-2 rounded-card border border-orange/35 bg-orange-soft/65 p-3 transition-colors hover:border-orange"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-control accent-strong shadow-soft">
                  <CpuIcon size={16} />
                </span>
                <div className="flex flex-col gap-0.5">
                  <b className="text-xs text-ink">{t("builder")}</b>
                  <span className="text-[11px] leading-4 text-ink-muted">{t("mobileBuilderHint")}</span>
                </div>
              </Link>

              <Link
                href="/warranty"
                className="flex flex-col justify-between gap-2 rounded-card border border-line bg-paper/75 p-3 transition-colors hover:border-orange/45"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-control border border-line bg-surface text-orange-text">
                  <ShieldIcon size={16} />
                </span>
                <div className="flex flex-col gap-0.5">
                  <b className="text-xs text-ink">{t("mobileWarranty")}</b>
                  <span className="text-[11px] leading-4 text-ink-muted">{t("mobileWarrantyHint")}</span>
                </div>
              </Link>
            </div>

            {/* Storefront Quick Links */}
            <div className="flex flex-col gap-1">
              <span className="px-2 text-[11px] font-bold tracking-wide text-ink-muted">{t("mobilePages")}</span>
              <ul className="m-0 grid list-none grid-cols-2 gap-1.5 p-0">
                <li>
                  <Link href="/builds" className="flex min-h-10 items-center gap-2 rounded-control border border-line/70 bg-paper/60 px-2.5 text-xs font-bold text-ink hover:border-orange/45">
                    <span className="text-orange-text"><CaseIcon size={15} /></span>
                    <span>{t("builds")}</span>
                  </Link>
                </li>
                <li>
                  <Link href="/services" className="flex min-h-10 items-center gap-2 rounded-control border border-line/70 bg-paper/60 px-2.5 text-xs font-bold text-ink hover:border-orange/45">
                    <span className="text-orange-text"><WrenchIcon size={15} /></span>
                    <span>{t("services")}</span>
                  </Link>
                </li>
                <li>
                  <Link href="/products?condition=New" className="flex min-h-10 items-center gap-2 rounded-control border border-line/70 bg-paper/60 px-2.5 text-xs font-bold text-ink hover:border-orange/45">
                    <span className="text-orange-text"><SparkleIcon size={15} /></span>
                    <span>{t("new")}</span>
                  </Link>
                </li>
                <li>
                  <Link href="/products?condition=Used" className="flex min-h-10 items-center gap-2 rounded-control border border-line/70 bg-paper/60 px-2.5 text-xs font-bold text-ink hover:border-orange/45">
                    <span className="text-ink-muted"><BoxIcon size={15} /></span>
                    <span>{t("used")}</span>
                  </Link>
                </li>
              </ul>
            </div>

            {/* Collapsible Hardware Categories */}
            {categories.length > 0 ? (
              <div className="flex flex-col gap-1 border-t border-line pt-3">
                <span className="px-2 text-[11px] font-bold tracking-wide text-ink-muted">{t("mobileCategories")}</span>
                <ul className="m-0 flex list-none flex-col gap-1 p-0">
                  {categories.map((category) => {
                    const hasChildren = category.children.length > 0;
                    const isOpen = expanded.has(category.slug);
                    return (
                      <li key={category.slug} className="flex flex-col rounded-control border border-transparent hover:border-line/60">
                        <div className="flex items-center">
                          <Link href={categoryHref(category.slug)} className={`${rowClass} flex-1`}>
                            <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-paper text-orange-text">
                              <CategoryIcon slug={category.slug} size={16} />
                            </span>
                            <span className="truncate">{localizedName(category, locale)}</span>
                          </Link>
                          {hasChildren ? (
                            <button
                              type="button"
                              aria-expanded={isOpen}
                              aria-label={localizedName(category, locale)}
                              onClick={() => toggleCategory(category.slug)}
                              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-control text-ink-muted hover:bg-paper hover:text-ink"
                            >
                              <span className={`flex transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}>
                                <ChevronDownIcon size={16} />
                              </span>
                            </button>
                          ) : null}
                        </div>

                        {hasChildren && isOpen ? (
                          <ul className="m-0 flex list-none flex-col gap-0.5 border-s-2 border-orange/30 py-1 ps-3 ms-6">
                            {category.children.map((child) => (
                              <li key={child.slug}>
                                <Link href={categoryHref(child.slug)} className="flex min-h-9 items-center rounded-control px-2.5 text-xs font-medium text-ink-muted hover:bg-paper hover:text-ink">
                                  {localizedName(child, locale)}
                                </Link>
                              </li>
                            ))}
                          </ul>
                        ) : null}
                      </li>
                    );
                  })}
                </ul>
              </div>
            ) : null}

            <div className="border-t border-line pt-2">
              <Link href="/faq" className={rowClass}>
                <span className="text-ink-muted"><HelpIcon size={17} /></span>
                <span>{t("mobileFaq")}</span>
              </Link>
            </div>
          </nav>

          {/* Bottom Preferences Bar */}
          <div className="flex items-center justify-between gap-2 border-t border-line bg-paper/75 px-4 py-3">
            {englishEnabled ? <div className="flex-1"><LocaleSwitch fullWidth /></div> : <span />}
            <ThemeToggle />
          </div>
        </div>
      </ModalSheet>
    </div>
  );
}
