import type { Schemas } from "@rigx/api-client";
import { getTranslations } from "next-intl/server";
import { SECTION_PANEL, SectionHead } from "@/components/ui/SectionHead";
import { SwapIcon } from "@/components/ui/icons";
import { ItemCard } from "@/features/catalog/ItemCard";

/** On a sold-out product: two or three items that are in stock now, so the visitor does not leave the page empty-handed. */
export async function SoldOutAlternatives({ items }: { items: Schemas["StoreItemCard"][] }) {
  if (items.length === 0) return null;
  const t = await getTranslations("product");

  return (
    <section aria-labelledby="product-alternatives" className={SECTION_PANEL}>
      <SectionHead id="product-alternatives" icon={<SwapIcon size={22} />} title={t("alternatives.title")} hint={t("alternatives.lead")} />
      <ul className="m-0 grid list-none grid-cols-2 gap-3 p-0 md:grid-cols-3 md:gap-4">
        {items.map((item, index) => (
          <li key={item.code} className={`flex ${index === 2 ? "max-md:hidden" : ""}`}>
            <ItemCard item={item} />
          </li>
        ))}
      </ul>
    </section>
  );
}
