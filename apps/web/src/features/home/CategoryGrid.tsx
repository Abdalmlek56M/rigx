import { useLocale, useTranslations } from "next-intl";
import { categoryHref, categoryTotal } from "@/components/layout/nav-links";
import { cardClass } from "@/components/ui/Card";
import { CategoryIcon } from "@/components/ui/category-icon";
import { ChevronStartIcon, GridIcon } from "@/components/ui/icons";
import { Link } from "@/i18n/navigation";
import { localizedName } from "@/lib/localized-name";
import { mediaUrl } from "@/lib/media";
import type { MenuCategory } from "@/lib/storefront";
import { Rail } from "./Rail";

/** A condition pill on the card's stage: a coloured dot (orange for new, graphite for used), the word and the count. */
function ConditionPill({ label, count, tone }: { label: string; count: number; tone: "new" | "used" }) {
  return (
    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-surface/90 px-1.5 py-0.5 text-[11px] font-bold md:px-2 text-ink shadow-soft ring-1 ring-line backdrop-blur-sm">
      <span aria-hidden="true" className={`size-1.5 rounded-full ${tone === "new" ? "bg-orange" : "bg-ink-muted"}`} />
      {label}
      <span className="font-mono tabular-nums text-ink-muted">{count}</span>
    </span>
  );
}

/**
 * "تسوّق حسب القطعة": the top-level menu categories as a draggable, auto-advancing rail of large cards. Each card has a stage (a warm
 * glow over a faint grid, the category's own icon as a large watermark) holding the picture the owner uploaded or, without one, its
 * icon on a raised emblem that turns flame on hover; pills on the stage say how many new and used items are for sale. Under it the
 * name, the number of items for sale (or "تصفّح القسم" when none) and a round arrow that fills on hover.
 */
export function CategoryGrid({ categories }: { categories: MenuCategory[] }) {
  const t = useTranslations("home.categories");
  const tc = useTranslations("common");
  const locale = useLocale();
  if (categories.length === 0) return null;

  return (
    <Rail title={t("title")} icon={<GridIcon size={22} />} autoAdvance>
      {categories.map((category) => {
        const total = categoryTotal(category);
        return (
          <li key={category.slug} className="flex w-[168px] shrink-0 md:w-[214px]">
            <Link
              href={categoryHref(category.slug)}
              draggable={false}
              className={`${cardClass({ padding: "none", interactive: true })} path-tile group w-full overflow-hidden hover:border-orange/50`}
            >
              <span className="category-stage relative isolate flex h-[124px] w-full items-center justify-center overflow-hidden p-4 md:h-[150px] md:p-5">
                <span aria-hidden="true" className="category-watermark pointer-events-none absolute -bottom-6 -end-5 -z-10 flex">
                  <CategoryIcon slug={category.slug} icon={category.icon} size={116} />
                </span>
                {total > 0 ? (
                  <span className="absolute inset-x-2 top-2 flex gap-1 md:inset-x-2.5 md:top-2.5">
                    {category.counts.new > 0 ? <ConditionPill label={tc("condition.New")} count={category.counts.new} tone="new" /> : null}
                    {category.counts.used > 0 ? <ConditionPill label={tc("condition.Used")} count={category.counts.used} tone="used" /> : null}
                  </span>
                ) : null}
                {category.image ? (
                  // eslint-disable-next-line @next/next/no-img-element -- media is served by the API through the same-origin rewrite
                  <img
                    src={mediaUrl(category.image)}
                    alt=""
                    width={200}
                    height={160}
                    loading="lazy"
                    draggable={false}
                    className="pointer-events-none mt-4 max-h-full max-w-full rounded-control object-contain drop-shadow-[0_10px_14px_rgb(0_0_0/0.14)] transition-transform duration-300 ease-out group-hover:scale-105 motion-reduce:transition-none"
                  />
                ) : (
                  <span className="category-emblem relative mt-4 flex size-[60px] items-center justify-center rounded-[18px] md:size-[72px] md:rounded-[22px]">
                    <CategoryIcon slug={category.slug} icon={category.icon} size={32} />
                  </span>
                )}
              </span>
              <span className="flex items-center justify-between gap-2 border-t border-line px-3.5 py-3 md:px-4">
                <span className="flex min-w-0 flex-col gap-0.5">
                  <span className="line-clamp-1 text-[15px] font-bold md:text-base">{localizedName(category, locale)}</span>
                  <span className="truncate text-xs font-medium text-ink-muted">{total > 0 ? tc("availableCount", { count: total }) : tc("browseSection")}</span>
                </span>
                <span
                  aria-hidden="true"
                  className="flex size-8 shrink-0 items-center justify-center rounded-full bg-sunken text-orange-text ring-1 ring-line transition-[background-color,color,box-shadow] duration-200 group-hover:bg-flame group-hover:text-white group-hover:ring-transparent ltr:-scale-x-100"
                >
                  <ChevronStartIcon size={16} />
                </span>
              </span>
            </Link>
          </li>
        );
      })}
    </Rail>
  );
}
