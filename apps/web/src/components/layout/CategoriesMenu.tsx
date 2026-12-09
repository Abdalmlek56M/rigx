"use client";

import { useEffect, useRef, useState, type ComponentType, type PointerEvent } from "react";
import { useLocale, useTranslations } from "next-intl";
import { CategoryIcon } from "@/components/ui/category-icon";
import { ArrowEndIcon, BoxIcon, CaseIcon, ChevronDownIcon, ChevronStartIcon, CpuIcon, GridIcon, SparkleIcon } from "@/components/ui/icons";
import { Link } from "@/i18n/navigation";
import { useDismiss } from "@/lib/hooks/use-dismiss";
import { localizedName } from "@/lib/localized-name";
import type { MenuCategory } from "@/lib/storefront";
import { categoryHref, categoryTotal } from "./nav-links";

/** Sub-categories shown under a main one; the rest are a click away on the category page. */
const CHILDREN_SHOWN = 4;

/** The ready-made ways in, under RIGX Builder in the dark side column. */
const SHORTCUTS: readonly { key: "builds" | "new" | "used"; href: string; icon: ComponentType<{ size?: number }> }[] = [
  { key: "builds", href: "/builds", icon: CaseIcon },
  { key: "new", href: "/products?condition=New", icon: SparkleIcon },
  { key: "used", href: "/products?condition=Used", icon: BoxIcon }
];

/** Hover intent: open after a short rest on the trigger, close after a short grace period so the pointer can cross into the panel. */
const OPEN_DELAY = 90;
const CLOSE_DELAY = 220;

/**
 * "كل الأقسام" mega menu: the whole store at a glance, with no hovering or scrolling to find a section. A washed head names the
 * menu with the number of sections and items for sale and links to every product. Under it each main category is a tile (icon,
 * name, how many items are for sale, its first sub-categories as chips) in a three-column grid. A dark Forge column on the end side
 * leads to RIGX Builder, the ready builds, and the new and used lists. Opens on hover with a mouse, on click or tap otherwise;
 * Escape or a press outside closes it.
 */
export function CategoriesMenu({ categories }: { categories: MenuCategory[] }) {
  const t = useTranslations("header");
  const tc = useTranslations("common");
  const locale = useLocale();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimer = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  };
  const close = () => {
    clearTimer();
    setOpen(false);
  };
  useDismiss(ref, open, close);
  useEffect(() => clearTimer, []);

  if (categories.length === 0) return null;
  // Top-level totals already hold their sub-categories, so summing them counts every item once.
  const allItems = categories.reduce((sum, category) => sum + categoryTotal(category), 0);

  const later = (action: () => void, delay: number) => {
    clearTimer();
    timer.current = setTimeout(action, delay);
  };
  const onEnter = (event: PointerEvent) => {
    if (event.pointerType === "mouse") later(() => setOpen(true), OPEN_DELAY);
  };
  const onLeave = (event: PointerEvent) => {
    if (event.pointerType === "mouse") later(() => setOpen(false), CLOSE_DELAY);
  };

  return (
    <div ref={ref} onPointerEnter={onEnter} onPointerLeave={onLeave} className="relative">
      <button
        type="button"
        aria-expanded={open}
        aria-controls="categories-panel"
        onClick={() => {
          clearTimer();
          setOpen((value) => !value);
        }}
        className="flex h-10 items-center gap-1 rounded-full px-3.5 text-[14.5px] font-semibold text-ink transition-[background-color,box-shadow] hover:bg-surface hover:shadow-[0_1px_3px_rgba(10,14,27,0.08)] aria-expanded:bg-surface aria-expanded:shadow-[0_1px_3px_rgba(10,14,27,0.08)]"
      >
        {t("allCategories")}
        <span className="transition-transform duration-200 [[aria-expanded=true]>&]:rotate-180"><ChevronDownIcon size={16} /></span>
      </button>
      {open ? (
        <div
          id="categories-panel"
          className="mega-in absolute start-0 top-full z-30 mt-2 grid w-[min(1080px,calc(100vw-48px))] grid-cols-[minmax(0,1fr)_272px] overflow-hidden rounded-panel border border-line bg-surface text-ink shadow-lift"
        >
          <div className="flex min-w-0 flex-col">
            <div className="flex items-center justify-between gap-3 border-b border-line bg-wash px-5 py-3.5">
              <div className="flex min-w-0 items-center gap-3">
                <span aria-hidden="true" className="icon-tile size-10 bg-flame text-white"><GridIcon size={19} /></span>
                <div className="flex min-w-0 flex-col">
                  <b className="text-base font-bold">{t("allCategories")}</b>
                  <span className="truncate text-xs font-medium text-ink-muted">
                    {[t("menuSections", { count: categories.length }), ...(allItems > 0 ? [tc("availableCount", { count: allItems })] : [])].join(" · ")}
                  </span>
                </div>
              </div>
              <Link href="/products" onClick={close} className="press inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full bg-surface px-3.5 text-sm font-semibold text-ink ring-1 ring-line transition-colors hover:text-orange-text hover:ring-orange/40">
                {t("allProducts")}
                <span aria-hidden="true" className="flex"><ArrowEndIcon size={15} /></span>
              </Link>
            </div>
            <ul className="m-0 grid max-h-[min(62vh,520px)] list-none grid-cols-3 content-start gap-1.5 overflow-y-auto overscroll-contain p-3">
              {categories.map((category) => {
                const children = category.children.slice(0, CHILDREN_SHOWN);
                const total = categoryTotal(category);
                return (
                  <li key={category.slug} className="hover-tile group relative flex min-h-[72px] items-start gap-3 rounded-[16px] p-2.5 ring-1 ring-transparent transition-[background-color,box-shadow] hover:bg-sunken hover:ring-line">
                    <span aria-hidden="true" className="icon-tile size-11 rounded-[13px] transition-colors group-hover:bg-flame group-hover:text-white">
                      <CategoryIcon slug={category.slug} icon={category.icon} size={20} />
                    </span>
                    <div className="flex min-w-0 flex-1 flex-col gap-0.5 pt-0.5">
                      {/* The name stretches over the whole tile; the sub-category links sit above that layer. */}
                      <Link href={categoryHref(category.slug)} onClick={close} className="truncate text-[15px] font-bold after:absolute after:inset-0 after:rounded-[16px]">
                        {localizedName(category, locale)}
                      </Link>
                      <span className="truncate text-xs font-medium text-ink-muted">
                        {total > 0 ? tc("availableCount", { count: total }) : tc("browseSection")}
                      </span>
                      {children.length > 0 ? (
                        <span className="relative z-10 mt-1 flex min-w-0 flex-wrap gap-1">
                          {children.map((child) => (
                            <Link
                              key={child.slug}
                              href={categoryHref(child.slug)}
                              onClick={close}
                              className="truncate rounded-full bg-surface px-2 py-0.5 text-[12px] font-semibold text-ink-muted ring-1 ring-line transition-colors hover:text-orange-text hover:ring-orange/40"
                            >
                              {localizedName(child, locale)}
                            </Link>
                          ))}
                        </span>
                      ) : null}
                    </div>
                    <span aria-hidden="true" className="path-arrow mt-3 flex text-ink-muted opacity-0 transition-opacity group-hover:opacity-100 ltr:-scale-x-100">
                      <ChevronStartIcon size={16} />
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>

          <aside data-theme="dark" className="bg-forge relative isolate flex flex-col gap-3 overflow-hidden p-4">
            <div aria-hidden="true" className="pointer-events-none absolute -top-16 end-[-30%] -z-10 size-48 rounded-full bg-orange/25 blur-[70px]" />
            <Link href="/builder" onClick={close} className="path-tile press flex flex-col gap-3 rounded-card bg-white/[0.06] p-3.5 ring-1 ring-orange/40 transition-colors hover:bg-white/[0.1]">
              <span aria-hidden="true" className="flex size-11 items-center justify-center rounded-[13px] bg-flame text-white shadow-[0_10px_22px_-12px_var(--orange-glow)]">
                <CpuIcon size={20} />
              </span>
              <span className="flex flex-col gap-1">
                <b className="text-[15px] text-white">{t("builder")}</b>
                <span className="text-xs leading-5 text-white/70">{t("mobileBuilderHint")}</span>
              </span>
              <span className="buy-sweep inline-flex h-10 items-center justify-center gap-2 rounded-full px-4 text-sm font-semibold text-white">
                {t("menuBuilderCta")}
                <span aria-hidden="true" className="path-arrow flex"><ArrowEndIcon size={15} /></span>
              </span>
            </Link>
            <ul className="m-0 flex list-none flex-col gap-1">
              {SHORTCUTS.map(({ key, href, icon: Icon }) => (
                <li key={key}>
                  <Link href={href} onClick={close} className="path-tile flex min-h-11 items-center gap-2.5 rounded-control px-2 text-sm font-semibold text-white/85 transition-colors hover:bg-white/[0.08] hover:text-white">
                    <span aria-hidden="true" className="flex size-8 items-center justify-center rounded-[10px] bg-white/[0.08] text-orange ring-1 ring-white/10"><Icon size={16} /></span>
                    <span className="flex-1">{t(key)}</span>
                    <span aria-hidden="true" className="path-arrow flex text-white/40"><ArrowEndIcon size={14} /></span>
                  </Link>
                </li>
              ))}
            </ul>
          </aside>
        </div>
      ) : null}
    </div>
  );
}
