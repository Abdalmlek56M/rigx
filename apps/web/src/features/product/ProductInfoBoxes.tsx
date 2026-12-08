import type { ReactNode } from "react";
import { useTranslations } from "next-intl";
import { SECTION_PANEL, SectionHead } from "@/components/ui/SectionHead";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ArrowEndIcon, BoxIcon, MapPinIcon, ShieldIcon, TruckIcon, UndoIcon } from "@/components/ui/icons";
import { Link } from "@/i18n/navigation";
import type { StorefrontData } from "@/lib/storefront";

/** A link that reads as an action: orange text with an arrow. */
function MoreLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="inline-flex min-h-8 items-center gap-1 text-[13px] font-semibold text-orange-text transition-colors hover:text-orange-text-hover">
      {children}
      <span aria-hidden="true" className="flex"><ArrowEndIcon size={14} /></span>
    </Link>
  );
}

function InfoTile({ icon, label, children }: { icon: ReactNode; label: string; children: ReactNode }) {
  return (
    <li className="flex min-w-0 flex-col gap-3 rounded-[18px] bg-sunken p-4 ring-1 ring-line">
      <span className="flex items-center gap-3">
        <span aria-hidden="true" className="icon-tile">{icon}</span>
        <b className="text-[15px] font-bold">{label}</b>
      </span>
      <div className="flex flex-col items-start gap-1.5 text-sm leading-6">{children}</div>
    </li>
  );
}

/** Warranty duration, returns policy and pickup/shipping: three tiles in one panel. */
export function ProductInfoBoxes({ warrantyLabel, storefront }: { warrantyLabel: string | null; storefront: Pick<StorefrontData, "pickupEnabled"> }) {
  const t = useTranslations("product.info");

  return (
    <section aria-labelledby="product-info" className={SECTION_PANEL}>
      <SectionHead id="product-info" icon={<ShieldIcon size={22} />} title={t("title")} />
      <ul className="m-0 grid list-none grid-cols-1 gap-2.5 p-0 md:grid-cols-3">
        <InfoTile icon={<ShieldIcon size={20} />} label={t("warranty")}>
          {warrantyLabel ? <StatusBadge tone="success" icon={ShieldIcon}>{warrantyLabel}</StatusBadge> : null}
          <MoreLink href="/policies/warranty">{t("warrantyLink")}</MoreLink>
          <MoreLink href="/warranty">{t("warrantyLookup")}</MoreLink>
        </InfoTile>
        <InfoTile icon={<UndoIcon size={20} />} label={t("returns")}>
          <MoreLink href="/policies/returns">{t("returnsLink")}</MoreLink>
        </InfoTile>
        <InfoTile icon={<BoxIcon size={20} />} label={t("pickupTitle")}>
          {storefront.pickupEnabled ? (
            <span className="flex items-center gap-2 font-semibold">
              <span aria-hidden="true" className="flex shrink-0 text-orange-text"><MapPinIcon size={15} /></span>
              {t("pickupFrom")}
            </span>
          ) : null}
          <span className="flex items-center gap-2 font-semibold">
            <span aria-hidden="true" className="flex shrink-0 text-orange-text"><TruckIcon size={15} /></span>
            {t("shippingEverywhere")}
          </span>
        </InfoTile>
      </ul>
    </section>
  );
}
