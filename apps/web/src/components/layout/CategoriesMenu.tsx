"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { useLocale, useTranslations } from "next-intl";
import { CategoryIcon } from "@/components/ui/category-icon";
import { ArrowEndIcon, ChevronDownIcon, CpuIcon, GridIcon } from "@/components/ui/icons";
import { Link } from "@/i18n/navigation";
import { useDismiss } from "@/lib/hooks/use-dismiss";
import { localizedName } from "@/lib/localized-name";
import type { MenuCategory } from "@/lib/storefront";
import { categoryHref } from "./nav-links";

/** Sub-categories shown under a main one; the rest are a click away on the category page. */
const CHILDREN_SHOWN = 4;

/** Hover intent: open after a short rest on the trigger, close after a short grace period so the pointer can cross into the panel. */
const OPEN_DELAY = 90;
const CLOSE_DELAY = 220;

/**
 * "كل الأقسام" mega menu: the whole store at a glance, with no hovering or scrolling to find a section. Each main category is a
 * small tile (icon, name, and its first sub-categories as links under the name) in an even grid; a bar at the bottom leads to
 * every product and to RIGX Builder. Opens on hover with a mouse, on click or tap otherwise; Escape or a press outside closes it.
 */
export function CategoriesMenu({ categories }: { categories: MenuCategory[] }) {
  const t = useTranslations("header");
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
        <div id="categories-panel" className="mega-in absolute start-0 top-full z-30 mt-2 flex w-[min(1040px,calc(100vw-48px))] flex-col overflow-hidden rounded-panel border border-line bg-surface text-ink shadow-lift">
          <ul className="m-0 grid max-h-[min(66vh,560px)] list-none grid-cols-[repeat(auto-fill,minmax(220px,1fr))] gap-1.5 overflow-y-auto overscroll-contain p-3">
            {categories.map((category) => {
              const children = category.children.slice(0, CHILDREN_SHOWN);
              return (
                <li key={category.slug} className="group relative flex min-h-[64px] items-center gap-3 rounded-[14px] p-2.5 transition-colors hover:bg-sunken">
                  <span aria-hidden="true" className="icon-tile transition-colors group-hover:bg-flame group-hover:text-white">
                    <CategoryIcon slug={category.slug} icon={category.icon} size={19} />
                  </span>
                  <div className="flex min-w-0 flex-1 flex-col">
                    {/* The name stretches over the whole tile; the sub-category links sit above that layer. */}
                    <Link href={categoryHref(category.slug)} onClick={close} className="truncate text-[15px] font-semibold after:absolute after:inset-0 after:rounded-[14px]">
                      {localizedName(category, locale)}
                    </Link>
                    {children.length > 0 ? (
                      <span className="relative z-10 flex min-w-0 flex-wrap gap-x-2.5">
                        {children.map((child) => (
                          <Link key={child.slug} href={categoryHref(child.slug)} onClick={close} className="truncate text-[12.5px] leading-5 text-ink-muted transition-colors hover:text-orange-text">
                            {localizedName(child, locale)}
                          </Link>
                        ))}
                      </span>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ul>
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line bg-sunken px-5 py-3">
            <Link href="/products" onClick={close} className="press inline-flex min-h-10 items-center gap-2 rounded-full px-2 text-sm font-semibold text-ink transition-colors hover:text-orange-text">
              <GridIcon size={17} />
              {t("allProducts")}
              <span aria-hidden="true" className="flex"><ArrowEndIcon size={15} /></span>
            </Link>
            <Link href="/builder" onClick={close} className="buy-sweep press inline-flex h-10 items-center gap-2 rounded-full px-4 text-sm font-semibold text-white">
              <CpuIcon size={16} />
              {t("builder")}
            </Link>
          </div>
        </div>
      ) : null}
    </div>
  );
}
