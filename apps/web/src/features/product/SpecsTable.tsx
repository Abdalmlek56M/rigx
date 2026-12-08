import { useTranslations } from "next-intl";
import { SECTION_PANEL, SectionHead } from "@/components/ui/SectionHead";
import { SpecIcon } from "@/components/ui/SpecIcon";
import { CpuIcon } from "@/components/ui/icons";
import type { SpecRow } from "./spec-rows";

/** The spec tiles themselves (icon for the kind of spec, the name, the value in bold); shared by the product page and quick view. */
export function SpecGrid({ rows, dense = false }: { rows: readonly SpecRow[]; dense?: boolean }) {
  return (
    <dl className={`m-0 grid gap-2 ${dense ? "grid-cols-2" : "grid-cols-2 gap-2.5 md:grid-cols-3"}`}>
      {rows.map((row) => (
        <div key={row.key} className={`flex min-w-0 items-center rounded-[14px] bg-sunken ring-1 ring-line ${dense ? "gap-2.5 p-2.5" : "gap-3 p-3 max-sm:flex-col max-sm:items-start"}`}>
          <span aria-hidden="true" className={`icon-tile ${dense ? "size-8 rounded-[10px]" : "size-10"}`}>
            <SpecIcon specKey={row.key} size={dense ? 16 : 19} />
          </span>
          <div className="flex min-w-0 flex-col">
            <dt className="text-xs leading-5 font-medium text-ink-muted">{row.name}</dt>
            <dd dir="auto" className={`m-0 font-bold text-ink [overflow-wrap:anywhere] [unicode-bidi:isolate] ${dense ? "text-[13.5px] leading-5" : "text-[15px] leading-6"}`}>{row.value}</dd>
          </div>
        </div>
      ))}
    </dl>
  );
}

/** The item's specifications: a panel of spec tiles. */
export function SpecsTable({ rows }: { rows: SpecRow[] }) {
  const t = useTranslations("product");
  if (rows.length === 0) return null;

  return (
    <section aria-labelledby="product-specs" className={SECTION_PANEL}>
      <SectionHead id="product-specs" icon={<CpuIcon size={22} />} title={t("specs")} />
      <SpecGrid rows={rows} />
    </section>
  );
}
