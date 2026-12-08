import type { Schemas } from "@rigx/api-client";
import { getTranslations } from "next-intl/server";
import { ItemCard } from "@/features/catalog/ItemCard";
import { ITEM_RAIL_ITEM_CLASS } from "@/features/catalog/item-layout";
import { Rail } from "@/features/home/Rail";
import { Link } from "@/i18n/navigation";
import { LayersIcon } from "@/components/ui/icons";
import { SECTION_MORE_LINK } from "@/components/ui/SectionHead";

/** The "more like this" rail at the bottom of a product page; hidden when there is nothing to show. */
export async function RelatedItems({ items, moreHref }: { items: Schemas["StoreItemCard"][]; moreHref: string }) {
  if (items.length === 0) return null;
  const t = await getTranslations("product");

  return (
    <Rail
      title={t("relatedTitle")}
      icon={<LayersIcon size={22} />}
      arrowsOnMobile
      action={
        <Link href={moreHref} className={SECTION_MORE_LINK}>
          {t("relatedMore")}
        </Link>
      }
    >
      {items.map((item) => (
        <li key={item.code} className={ITEM_RAIL_ITEM_CLASS}>
          <ItemCard item={item} />
        </li>
      ))}
    </Rail>
  );
}
