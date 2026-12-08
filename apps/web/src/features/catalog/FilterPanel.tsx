import { getLocale, getTranslations } from "next-intl/server";
import { Link, getPathname } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { categoryPath, effectiveSpecs, type CategoryNode } from "@/lib/categories";
import { localizedName } from "@/lib/localized-name";
import type { Brand } from "@/lib/storefront";
import { catalogHref, toSearchParams, type CatalogState } from "./catalog-query";
import { CategoryIcon } from "@/components/ui/category-icon";
import { BoxIcon, CloseIcon, FilterIcon, GridIcon, TagIcon, WalletIcon } from "@/components/ui/icons";
import { SpecIcon } from "@/components/ui/SpecIcon";
import { Button } from "@/components/ui/Button";
import { FIELD_BASE } from "@/components/ui/field-class";
import { BrandFilterList } from "./BrandFilterList";
import { BrandMark } from "./BrandMark";
import { FilterGroup } from "./FilterGroup";

const fieldset = "m-0 flex flex-col gap-0.5 border-0 p-0";
const numberInput = `${FIELD_BASE} h-11 px-2.5`;

interface FilterPanelProps {
  state: CatalogState;
  tree: CategoryNode[];
  brands: Brand[];
  /** Id of the selected category (spec filters come from it). */
  categoryId: string | null;
  showSoldOut: boolean;
  /** Keeps the two copies (sidebar and mobile sheet) from sharing input ids. */
  idPrefix: string;
  /** The panel's own title row; off inside the mobile sheet, which has its own title. */
  titled?: boolean;
}

function CategoryList({ nodes, state, openIds, locale }: { nodes: CategoryNode[]; state: CatalogState; openIds: ReadonlySet<string>; locale: string }) {
  return (
    <ul className="m-0 flex list-none flex-col p-0 text-sm">
      {nodes.map((node) => {
        const selected = state.category === node.slug;
        return (
          <li key={node.id}>
            <Link
              href={catalogHref(state, { category: selected ? null : node.slug })}
              aria-current={selected ? "true" : undefined}
              className={`group flex min-h-10 items-center gap-2.5 rounded-[12px] px-2 transition-colors hover:bg-sunken lg:min-h-9 ${openIds.has(node.id) ? "font-semibold" : ""} ${selected ? "bg-orange-soft text-orange-text" : ""}`}
            >
              <span aria-hidden="true" className={`flex size-7 shrink-0 items-center justify-center rounded-[9px] transition-colors ${selected ? "bg-flame text-white" : "bg-sunken text-ink-muted group-hover:text-orange-text"}`}>
                <CategoryIcon slug={node.slug} icon={node.icon} size={15} />
              </span>
              <span className="min-w-0 flex-1 truncate">{localizedName(node, locale)}</span>
            </Link>
            {openIds.has(node.id) && node.children.length > 0 ? (
              <div className="ms-2 border-s border-line ps-3">
                <CategoryList nodes={node.children} state={state} openIds={openIds} locale={locale} />
              </div>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}

/** The filter sidebar (the condition is the segmented control above the grid): category tree, brands, spec chips of the chosen category, price range and availability. Plain links and a GET form, so it works without scripts. */
export async function FilterPanel({ state, tree, brands, categoryId, showSoldOut, idPrefix, titled = true }: FilterPanelProps) {
  const t = await getTranslations("catalog.filters");
  const locale = (await getLocale()) as Locale;
  const openIds = new Set(categoryId ? categoryPath(tree, categoryId).map((node) => node.id) : []);
  const specs = categoryId ? effectiveSpecs(tree, categoryId).filter((spec) => spec.isFilter && spec.options.length > 0) : [];
  const hidden = [...toSearchParams(state).entries()].filter(([name]) => name !== "min" && name !== "max" && name !== "page");
  const active = [...toSearchParams(state).keys()].some((name) => name !== "sort" && name !== "page" && name !== "view");
  const stocks = [
    { value: "all", label: t("allStock") },
    { value: "in", label: t("inStock") }
  ] as const;

  return (
    <div className="flex flex-col gap-3">
      {titled || active ? (
        <div className="flex min-h-9 flex-wrap items-center gap-x-3 gap-y-1">
          {titled ? (
            <span className="flex items-center gap-2.5 text-[17px] font-bold">
              <span aria-hidden="true" className="flex size-9 items-center justify-center rounded-[11px] bg-flame text-white shadow-[0_8px_18px_-10px_var(--orange-glow)]"><FilterIcon size={17} /></span>
              {t("title")}
            </span>
          ) : null}
          {active ? (
            <Link
              href="/products"
              className="press ms-auto inline-flex h-8 items-center gap-1.5 rounded-full bg-sunken px-3 text-xs font-semibold ring-1 ring-line transition-colors hover:text-error-text hover:ring-error/40"
            >
              <CloseIcon size={14} />
              {t("clearAll")}
            </Link>
          ) : null}
        </div>
      ) : null}

      {tree.length > 0 ? (
        <FilterGroup icon={<GridIcon size={16} />} title={t("category")}>
          <CategoryList nodes={tree} state={state} openIds={openIds} locale={locale} />
        </FilterGroup>
      ) : null}

      {brands.length > 0 ? (
        <FilterGroup icon={<TagIcon size={16} />} title={t("brand")}>
          <BrandFilterList
            idPrefix={idPrefix}
            items={brands.map((brand) => {
              const selected = state.brand === brand.slug;
              return {
                id: brand.id,
                name: brand.name,
                selected,
                href: catalogHref(state, { brand: selected ? null : brand.slug }),
                logo: <BrandMark logoStorageKey={brand.logoStorageKey} size="sm" className="ms-auto" />
              };
            })}
          />
        </FilterGroup>
      ) : null}

      {specs.map((spec) => {
        const rest = Object.fromEntries(Object.entries(state.specs).filter(([key]) => key !== spec.key));
        return (
          <FilterGroup key={spec.key} icon={<SpecIcon specKey={spec.key} size={16} />} title={spec.name}>
            <div className="flex flex-wrap gap-1">
              {spec.options.map((option) => {
                const selected = state.specs[spec.key] === option;
                return (
                  <Link
                    key={option}
                    href={catalogHref(state, { specs: selected ? rest : { ...rest, [spec.key]: option } })}
                    aria-current={selected ? "true" : undefined}
                    dir="ltr"
                    className={`flex h-10 items-center rounded-[10px] px-3 font-mono text-[13px] font-semibold transition-colors duration-150 lg:h-8 motion-reduce:transition-none ${selected ? "bg-flame text-white" : "bg-sunken ring-1 ring-line hover:ring-orange/50"}`}
                  >
                    {option}
                  </Link>
                );
              })}
            </div>
          </FilterGroup>
        );
      })}

      <FilterGroup icon={<WalletIcon size={16} />} title={t("price")}>
      <form action={getPathname({ href: "/products", locale })} method="get" className={fieldset}>
        {hidden.map(([name, value]) => (
          <input key={`${name}=${value}`} type="hidden" name={name} value={value} />
        ))}
        <fieldset className={fieldset}>
          <legend className="sr-only">{t("price")}</legend>
          <div className="flex items-center gap-2">
            <label htmlFor={`${idPrefix}-min`} className="sr-only">{t("min")}</label>
            <input id={`${idPrefix}-min`} name="min" type="number" min={0} inputMode="numeric" placeholder={t("min")} defaultValue={state.min ?? ""} className={numberInput} />
            <span aria-hidden="true">–</span>
            <label htmlFor={`${idPrefix}-max`} className="sr-only">{t("max")}</label>
            <input id={`${idPrefix}-max`} name="max" type="number" min={0} inputMode="numeric" placeholder={t("max")} defaultValue={state.max ?? ""} className={numberInput} />
          </div>
          <Button type="submit" variant="secondary" size="sm" className="mt-0.5 w-full">{t("apply")}</Button>
        </fieldset>
      </form>
      </FilterGroup>

      {showSoldOut ? (
        <FilterGroup icon={<BoxIcon size={16} />} title={t("availability")}>
          <div className="flex gap-1 rounded-full bg-sunken p-1 ring-1 ring-line">
            {stocks.map((stock) => {
              const selected = state.stock === stock.value;
              return (
                <Link
                  key={stock.value}
                  href={catalogHref(state, { stock: stock.value })}
                  aria-current={selected ? "true" : undefined}
                  className={`flex h-10 flex-1 items-center justify-center rounded-full text-[13px] font-semibold transition-colors duration-150 lg:h-8 motion-reduce:transition-none ${selected ? "bg-surface text-orange-text shadow-soft" : "text-ink-muted hover:text-ink"}`}
                >
                  {stock.label}
                </Link>
              );
            })}
          </div>
        </FilterGroup>
      ) : null}
    </div>
  );
}
