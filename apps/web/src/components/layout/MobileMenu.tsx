"use client";

import { useState, type ComponentType } from "react";
import { useLocale, useTranslations } from "next-intl";
import { ModalSheet } from "@/components/ui/ModalSheet";
import { IconButton } from "@/components/ui/Button";
import { CategoryIcon } from "@/components/ui/category-icon";
import { Logo } from "@/components/ui/Logo";
import {
  ArrowEndIcon, BoxIcon, CaseIcon, ChevronDownIcon, CloseIcon, CpuIcon, HelpIcon,
  MenuIcon, ShieldIcon, SparkleIcon, UserIcon, WrenchIcon
} from "@/components/ui/icons";
import { AccountLink } from "@/features/auth/AccountLink";
import { useSession } from "@/features/auth/use-session";
import { initials } from "@/features/account/profile-rules";
import { Link } from "@/i18n/navigation";
import { localizedName } from "@/lib/localized-name";
import { mediaUrl } from "@/lib/media";
import type { MenuCategory } from "@/lib/storefront";
import { LocaleSwitch } from "./LocaleSwitch";
import { HEADER_ICON_BUTTON, categoryHref, categoryTotal } from "./nav-links";
import { ThemeToggle } from "./ThemeToggle";

const rowClass = "hover-tile flex min-h-11 items-center gap-2.5 rounded-control px-2 text-sm font-semibold text-ink transition-colors hover:bg-sunken";

/** A titled group of the menu: a sunken head band over its links, like the panels of the site. */
function MenuSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="overflow-hidden rounded-card border border-line bg-surface shadow-soft">
      <h3 className="m-0 border-b border-line bg-sunken/60 px-3.5 py-2 type-label">{title}</h3>
      {children}
    </section>
  );
}

function PageTile({ href, icon: Icon, label }: { href: string; icon: ComponentType<{ size?: number }>; label: string }) {
  return (
    <li>
      <Link href={href} className="hover-tile flex min-h-11 items-center gap-2 rounded-control bg-sunken/60 px-2 py-1.5 text-[13px] font-bold leading-4 text-ink ring-1 ring-line transition-colors hover:bg-orange-soft/60 hover:ring-orange/35">
        <span aria-hidden="true" className="icon-tile size-7 rounded-[9px]"><Icon size={15} /></span>
        <span className="min-w-0">{label}</span>
      </Link>
    </li>
  );
}

/**
 * The phone and tablet menu, a side sheet in the Forge style: a dark head (logo, the member strip, the admin entry for staff), the two
 * main paths (RIGX Builder, warranty and tracking), the store pages as tiles, the categories with their sub-categories, help, and the
 * language and theme at the bottom. No address is shown (the owner's rule: pickup is only "from the premises").
 */
export function MobileMenu({ categories, englishEnabled }: { categories: MenuCategory[]; englishEnabled: boolean }) {
  const t = useTranslations("header");
  const tc = useTranslations("common");
  const locale = useLocale();
  const session = useSession();
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState<ReadonlySet<string>>(() => new Set());
  const close = () => setOpen(false);

  // When any row has an expand button, the others keep its place empty so the item counts line up.
  const anyChildren = categories.some((category) => category.children.length > 0);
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
        <div className="flex h-full flex-col bg-paper">
          <div data-theme="dark" className="bg-forge relative isolate overflow-hidden px-4 pb-4 pt-3.5">
            <div aria-hidden="true" className="pointer-events-none absolute -top-16 end-[-10%] -z-10 size-48 rounded-full bg-orange/25 blur-[70px]" />
            <div className="flex items-center justify-between gap-3">
              <div className="flex min-w-0 flex-col gap-1">
                <Link href="/" onClick={close} className="flex text-white"><Logo width={94} /></Link>
                <span className="truncate text-[11px] font-medium text-white/60">{t("mobileTagline")}</span>
              </div>
              <IconButton icon={CloseIcon} label={tc("close")} variant="secondary" onClick={close} />
            </div>

            <div className="mt-3.5 flex flex-col gap-2" onClick={(event) => (event.target as HTMLElement).closest("a") && close()}>
              <AccountLink className="path-tile press flex items-center gap-3 rounded-[18px] bg-white/[0.06] p-2.5 ring-1 ring-white/10 transition-colors hover:bg-white/[0.1]">
                <span className="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-flame text-sm font-bold text-white shadow-[0_10px_22px_-12px_var(--orange-glow)]">
                  {user?.avatarStorageKey ? (
                    // eslint-disable-next-line @next/next/no-img-element -- API media served through local rewrite
                    <img src={mediaUrl(user.avatarStorageKey)} alt="" className="h-full w-full object-cover" />
                  ) : user ? (
                    <span aria-hidden="true">{initials(user.fullName || user.email)}</span>
                  ) : (
                    <UserIcon size={19} />
                  )}
                </span>
                <span className="flex min-w-0 flex-1 flex-col">
                  <b className="truncate text-sm text-white">{user ? (user.fullName || t("account")) : t("account")}</b>
                  <span dir={user ? "ltr" : undefined} className="truncate text-start text-xs text-white/65">
                    {user ? user.email : t("mobileSignInHint")}
                  </span>
                </span>
                <span aria-hidden="true" className="path-arrow flex text-white/55"><ArrowEndIcon size={16} /></span>
              </AccountLink>
              {isStaffUser ? (
                <Link
                  href="/admin"
                  className="press flex h-9 items-center justify-center gap-1.5 rounded-control bg-white/[0.08] px-3 text-xs font-bold text-white ring-1 ring-orange/45 transition-colors hover:bg-white/[0.14]"
                >
                  <SparkleIcon size={13} />
                  <span>{t("mobileAdmin")}</span>
                </Link>
              ) : null}
            </div>
          </div>

          <nav
            aria-label={t("navLabel")}
            onClick={(event) => (event.target as HTMLElement).closest("a") && close()}
            className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto overscroll-contain p-3.5 [&>*]:shrink-0"
          >
            <div className="grid grid-cols-2 gap-2.5">
              <Link
                href="/builder"
                data-theme="dark"
                className="path-tile press bg-forge relative isolate flex flex-col justify-between gap-3 overflow-hidden rounded-card p-3 shadow-soft ring-1 ring-orange/40"
              >
                <span aria-hidden="true" className="flex size-9 items-center justify-center rounded-[11px] bg-flame text-white shadow-[0_10px_22px_-12px_var(--orange-glow)]">
                  <CpuIcon size={17} />
                </span>
                <span className="flex flex-col gap-0.5">
                  <b className="text-[13px] text-white">{t("builder")}</b>
                  <span className="text-[11px] leading-4 text-white/65">{t("mobileBuilderHint")}</span>
                </span>
              </Link>
              <Link
                href="/warranty"
                className="path-tile press flex flex-col justify-between gap-3 rounded-card border border-line bg-surface p-3 shadow-soft transition-colors hover:border-orange/45"
              >
                <span aria-hidden="true" className="icon-tile size-9 rounded-[11px]"><ShieldIcon size={17} /></span>
                <span className="flex flex-col gap-0.5">
                  <b className="text-[13px] text-ink">{t("mobileWarranty")}</b>
                  <span className="text-[11px] leading-4 text-ink-muted">{t("mobileWarrantyHint")}</span>
                </span>
              </Link>
            </div>

            <MenuSection title={t("mobilePages")}>
              <ul className="m-0 grid list-none grid-cols-2 gap-1.5 p-2">
                <PageTile href="/builds" icon={CaseIcon} label={t("builds")} />
                <PageTile href="/services" icon={WrenchIcon} label={t("services")} />
                <PageTile href="/products?condition=New" icon={SparkleIcon} label={t("new")} />
                <PageTile href="/products?condition=Used" icon={BoxIcon} label={t("used")} />
              </ul>
            </MenuSection>

            {categories.length > 0 ? (
              <MenuSection title={t("mobileCategories")}>
                <ul className="m-0 flex list-none flex-col p-1.5">
                  {categories.map((category) => {
                    const hasChildren = category.children.length > 0;
                    const isOpen = expanded.has(category.slug);
                    const total = categoryTotal(category);
                    return (
                      <li key={category.slug} className="flex flex-col">
                        <div className="flex items-center">
                          <Link href={categoryHref(category.slug)} className={`${rowClass} min-h-12 min-w-0 flex-1`}>
                            <span aria-hidden="true" className="icon-tile size-9 rounded-[11px]">
                              <CategoryIcon slug={category.slug} icon={category.icon} size={17} />
                            </span>
                            <span className="truncate">{localizedName(category, locale)}</span>
                            {total > 0 ? (
                              <>
                                <span aria-hidden="true" className="ms-auto shrink-0 rounded-full bg-sunken px-2 py-0.5 font-mono text-[11px] font-bold tabular-nums text-ink-muted ring-1 ring-line">
                                  {total}
                                </span>
                                <span className="sr-only">{tc("availableCount", { count: total })}</span>
                              </>
                            ) : null}
                          </Link>
                          {hasChildren ? (
                            <button
                              type="button"
                              aria-expanded={isOpen}
                              aria-label={localizedName(category, locale)}
                              onClick={() => toggleCategory(category.slug)}
                              className={`flex size-10 shrink-0 items-center justify-center rounded-control transition-colors ${isOpen ? "bg-orange-soft text-orange-text" : "text-ink-muted hover:bg-sunken hover:text-ink"}`}
                            >
                              <span className={`flex transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}>
                                <ChevronDownIcon size={16} />
                              </span>
                            </button>
                          ) : anyChildren ? (
                            <span aria-hidden="true" className="size-10 shrink-0" />
                          ) : null}
                        </div>

                        {hasChildren && isOpen ? (
                          <ul className="m-0 mb-1 flex list-none flex-col gap-0.5 border-s-2 border-orange/40 py-1 ps-3 ms-6">
                            {category.children.map((child) => (
                              <li key={child.slug}>
                                <Link href={categoryHref(child.slug)} className="flex min-h-9 items-center rounded-control px-2.5 text-[13px] font-medium text-ink-muted transition-colors hover:bg-sunken hover:text-ink">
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
              </MenuSection>
            ) : null}

            <Link href="/faq" className="hover-tile flex min-h-12 items-center gap-2.5 rounded-card border border-line bg-surface px-3 text-sm font-semibold text-ink shadow-soft transition-colors hover:border-orange/45">
              <span aria-hidden="true" className="icon-tile size-8 rounded-[10px]"><HelpIcon size={16} /></span>
              <span className="flex-1">{t("mobileFaq")}</span>
              <span aria-hidden="true" className="flex text-ink-muted"><ArrowEndIcon size={15} /></span>
            </Link>
          </nav>

          <div className="flex items-center justify-between gap-2 border-t border-line bg-surface px-4 py-3">
            {englishEnabled ? <div className="flex-1"><LocaleSwitch fullWidth /></div> : <span />}
            <ThemeToggle />
          </div>
        </div>
      </ModalSheet>
    </div>
  );
}
