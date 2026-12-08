import { getLocale, getTranslations } from "next-intl/server";
import { PageHeader } from "@/components/ui/PageHeader";
import { HelpLink } from "@/components/ui/HelpLink";
import { categoryPath, type CategoryNode } from "@/lib/categories";
import { localizedName } from "@/lib/localized-name";
import { catalogHref, type CatalogState } from "./catalog-query";
import { ChoiceLinkTile } from "@/components/ui/ChoiceTile";
import { CategoryIcon, categoryIconComponent } from "@/components/ui/category-icon";
import { conditionIcon } from "@/components/ui/condition-icon";
import { SearchIcon } from "@/components/ui/icons";
import { Link } from "@/i18n/navigation";

interface CatalogHeaderProps {
  state: CatalogState;
  tree: CategoryNode[];
  category: CategoryNode | undefined;
  title: string;
  counts: { new: number; used: number };
}

/**
 * Breadcrumb, the title with its icon (the category, the search or the condition), the condition choice tiles (all / new / used, a
 * count only when it is above zero) and, on a category, quick links to its sub-categories (a leaf shows its siblings).
 */
export async function CatalogHeader({ state, tree, category, title, counts }: CatalogHeaderProps) {
  const t = await getTranslations("catalog");
  const tc = await getTranslations("common.condition");
  const locale = await getLocale();
  const trail = category ? categoryPath(tree, category.id) : [];
  const tabs = [
    { condition: null, label: t("all"), count: counts.new + counts.used },
    { condition: "New", label: tc("New"), count: counts.new },
    { condition: "Used", label: tc("Used"), count: counts.used }
  ] as const;
  const parent = trail.length > 1 ? trail[trail.length - 2] : undefined;
  const siblings = category ? (category.children.length > 0 ? category.children : (parent?.children ?? [])) : [];
  const icon = category ? categoryIconComponent(category.slug, category.icon) : state.search ? SearchIcon : conditionIcon(state.condition);
  const trailItems = trail.map((node) => ({ label: localizedName(node, locale), href: catalogHref(state, { category: node.slug }) }));
  const breadcrumb = [
    { label: t("home"), href: "/" },
    ...trailItems,
    // The category page's title is the category itself; do not repeat it in the trail.
    ...(trailItems.at(-1)?.label === title ? [] : [{ label: title }])
  ];

  return (
    <PageHeader atmosphere
      breadcrumb={breadcrumb}
      breadcrumbLabel={t("breadcrumb")}
      title={title}
      icon={icon}
      lead={t("subtitle")}
      below={
        <div className="flex flex-col items-start gap-3">
          {siblings.length > 0 ? (
            <nav aria-label={t("subcategories")} className="flex flex-wrap gap-1.5">
              {siblings.map((node) => {
                const current = node.id === category?.id;
                return (
                  <Link
                    key={node.id}
                    href={catalogHref(state, { category: node.slug })}
                    aria-current={current ? "page" : undefined}
                    className={`press inline-flex h-9 items-center gap-2 rounded-full px-3.5 text-[13px] font-semibold ring-1 transition-colors ${current ? "bg-flame text-white ring-transparent" : "bg-surface text-ink ring-line hover:ring-orange/50"}`}
                  >
                    <span aria-hidden="true" className={`flex ${current ? "" : "text-orange-text"}`}><CategoryIcon slug={node.slug} icon={node.icon} size={15} /></span>
                    {localizedName(node, locale)}
                  </Link>
                );
              })}
            </nav>
          ) : null}
          <HelpLink href="/#recommend">{t("recommendLink")}</HelpLink>
        </div>
      }
      actions={
        <div role="group" aria-label={t("conditionGroup")} className="flex flex-wrap gap-1.5">
          {tabs.map((tab) => (
            <ChoiceLinkTile
              key={tab.label}
              href={catalogHref(state, { condition: tab.condition })}
              icon={conditionIcon(tab.condition)}
              label={tab.label}
              badge={tab.count > 0 ? <span className="rounded-full bg-paper px-1.5 font-mono text-xs font-normal text-ink-muted">{tab.count}</span> : undefined}
              selected={state.condition === tab.condition}
              compact
              className="flex-auto md:min-w-24"
            />
          ))}
        </div>
      }
    />
  );
}
