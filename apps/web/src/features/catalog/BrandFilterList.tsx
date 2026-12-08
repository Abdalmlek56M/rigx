"use client";

import { useMemo, useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { CheckIcon, SearchIcon } from "@/components/ui/icons";
import { FIELD_BASE } from "@/components/ui/field-class";
import { Link } from "@/i18n/navigation";

export interface BrandFilterItem {
  id: string;
  name: string;
  selected: boolean;
  href: string;
  logo: ReactNode;
}

const linkRow = "flex min-h-10 items-center rounded-control px-3 text-[13px] transition-colors duration-150 hover:bg-paper motion-reduce:transition-none lg:min-h-8";

function CheckBox({ checked }: { checked: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-sm border text-xs transition-colors duration-150 ${checked ? "border-transparent surface-strong" : "border-input-line"} motion-reduce:transition-none`}
    >
      {checked ? <CheckIcon size={13} /> : null}
    </span>
  );
}

/** Client-searchable brand checklist for the catalog filter sidebar & mobile drawer. */
export function BrandFilterList({ items, idPrefix }: { items: BrandFilterItem[]; idPrefix: string }) {
  const t = useTranslations("catalog.filters");
  const [query, setQuery] = useState("");
  const showSearch = items.length > 8;

  const filtered = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    const list = trimmed
      ? items.filter((item) => item.name.toLowerCase().includes(trimmed))
      : items;
    if (!trimmed) {
      const selected = list.filter((item) => item.selected);
      const rest = list.filter((item) => !item.selected);
      return [...selected, ...rest];
    }
    return list;
  }, [items, query]);

  return (
    <div className="flex flex-col gap-2">
      {showSearch ? (
        <div className="relative flex items-center">
          <span aria-hidden="true" className="pointer-events-none absolute start-2.5 text-muted">
            <SearchIcon size={14} />
          </span>
          <label htmlFor={`${idPrefix}-brand-search`} className="sr-only">{t("brandSearch")}</label>
          <input
            id={`${idPrefix}-brand-search`}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t("brandSearch")}
            className={`${FIELD_BASE} h-9 ps-8 pe-2.5 text-xs`}
          />
        </div>
      ) : null}

      {filtered.length === 0 ? (
        <p className="m-0 py-3 text-center text-xs text-ink-muted">{t("noBrands")}</p>
      ) : (
        <ul className="m-0 flex max-h-60 list-none flex-col overflow-y-auto overscroll-contain p-0">
          {filtered.map((brand) => (
            <li key={brand.id}>
              <Link
                href={brand.href}
                aria-current={brand.selected ? "true" : undefined}
                className={`${linkRow} gap-2.5 ${brand.selected ? "bg-paper font-bold" : ""}`}
              >
                <CheckBox checked={brand.selected} />
                <span dir="ltr" className="min-w-0 truncate">{brand.name}</span>
                {brand.logo}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
