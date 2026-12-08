"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import type { Schemas } from "@rigx/api-client";
import { ConditionBadge } from "@/components/ui/ConditionBadge";
import { StockDot } from "@/components/ui/StockDot";
import { cardClass } from "@/components/ui/Card";
import { SpecIcon } from "@/components/ui/SpecIcon";
import { ImagePlaceholderIcon, SparkleIcon } from "@/components/ui/icons";
import { WarrantyTag } from "@/components/ui/WarrantyTag";
import { Link } from "@/i18n/navigation";
import { parseCondition } from "@/lib/condition";
import { formatEgp } from "@/lib/format";
import { mediaUrl } from "@/lib/media";
import { productPath } from "@/lib/seo/urls";
import { FavouriteButton } from "@/features/favourites/FavouriteButton";
import { defaultOption, isBuildOnly, offeredOptions, priceOf } from "@/features/product/price-options";
import { useBrandName, useCardSpecs } from "./category-tree-context";
import { ItemAction } from "./ItemAction";
import { QuickView } from "./QuickView";
import { useCatalogPending } from "./use-catalog-pending";

/**
 * One catalog card (catalog grid or list, home rails).
 * Grid: an inset square photo stage (stock pill at bottom-start, frosted heart + quick view at top-end), then brand, name, spec chips,
 * condition and warranty, and a footer with the price beside a square buy button.
 * List: horizontal hardware row with dedicated header actions so buttons never collide with the photo or title.
 */
export function ItemCard({ item, layout = "grid" }: { item: Schemas["StoreItemCard"]; layout?: "grid" | "list" }) {
  const t = useTranslations("item");
  const tc = useTranslations("common.condition");
  const locale = useLocale();
  const pending = useCatalogPending();
  const [secondPhoto, setSecondPhoto] = useState({ requested: false, loaded: false });
  const condition = parseCondition(item.condition);
  const soldOut = item.available <= 0;
  const offered = offeredOptions(item.priceOptions);
  const price = priceOf(item.prices, defaultOption(offered));
  const buildOnly = isBuildOnly(offered);
  const bundleDiff = !buildOnly && offered.includes("InBuild") && item.prices.inBuild > 0 && item.prices.inBuild < price
    ? price - item.prices.inBuild
    : 0;
  const href = productPath(item.slug);
  const list = layout === "list";
  const specs = useCardSpecs(item);
  const brand = useBrandName(item.brandId);

  return (
    <article
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse" && item.secondThumbnailStorageKey) setSecondPhoto((current) => ({ ...current, requested: true }));
      }}
      className={`${cardClass({ padding: "none", interactive: true })} group/card relative h-full w-full overflow-hidden transition-[opacity,border-color,box-shadow] duration-200 hover:border-orange/45 starting:opacity-0 motion-reduce:transition-none ${list ? "flex-row!" : ""} ${pending ? "opacity-60" : "opacity-100"}`}
    >
      <div className={`relative shrink-0 ${list ? "flex self-stretch p-2 pe-0" : "p-2 pb-0"}`}>
        <Link
          href={href}
          // The accessible name includes the visible badge and "sold out" text (WCAG label-in-name).
          aria-label={[item.modelName, condition ? tc(condition) : null, soldOut ? t("soldOutBadge") : null].filter(Boolean).join(" ")}
          className={`photo-swap-host relative flex items-center justify-center overflow-hidden bg-sunken text-muted ${list ? "min-h-32 w-32 self-stretch rounded-[14px] sm:w-44" : "aspect-square w-full rounded-[14px]"} ${soldOut ? "sold-out-photo" : ""}`}
        >
          {item.thumbnailStorageKey ? (
            <span className="main-photo absolute inset-0">
              {/* eslint-disable-next-line @next/next/no-img-element -- media is served by the API through the same-origin rewrite */}
              <img
                src={mediaUrl(item.thumbnailStorageKey)}
                alt=""
                width={320}
                height={320}
                loading="lazy"
                className="product-photo h-full w-full object-cover transition-transform duration-300 ease-out group-hover/card:scale-[1.03] motion-reduce:transition-none"
              />
            </span>
          ) : (
            <ImagePlaceholderIcon />
          )}
          {secondPhoto.requested && item.secondThumbnailStorageKey ? (
            <span data-loaded={secondPhoto.loaded ? "" : undefined} className="swap-photo absolute inset-0">
              {/* eslint-disable-next-line @next/next/no-img-element -- media is served by the API through the same-origin rewrite */}
              <img
                src={mediaUrl(item.secondThumbnailStorageKey)}
                alt=""
                width={320}
                height={320}
                onLoad={() => setSecondPhoto((current) => ({ ...current, loaded: true }))}
                className="product-photo h-full w-full object-cover"
              />
            </span>
          ) : null}
          {soldOut ? (
            <span className="absolute inset-x-0 bottom-2.5 flex justify-center">
              <span className="inline-flex h-7 items-center rounded-full bg-carbon/85 px-3 text-xs font-bold text-on-carbon shadow-soft backdrop-blur-sm">{t("soldOutBadge")}</span>
            </span>
          ) : (
            <span className="absolute bottom-2.5 start-2.5"><StockDot available label={t("inStockBadge")} /></span>
          )}
        </Link>

        {!list ? (
          <div className="absolute end-4 top-4 z-10 flex flex-col gap-1.5">
            <FavouriteButton code={item.code} modelName={item.modelName} tipSide="start" className="bg-surface/90 backdrop-blur-md" />
            <QuickView item={item} tipSide="start" triggerClassName="bg-surface/90 backdrop-blur-md max-sm:hidden" />
          </div>
        ) : null}
      </div>

      <div className={`flex min-w-0 flex-1 flex-col gap-2 ${list ? "p-3.5 sm:px-5 sm:py-4" : "px-3 pb-3 pt-2.5 sm:px-4 sm:pb-4 sm:pt-3"}`}>
        <div className="flex items-start justify-between gap-2.5">
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            {brand ? (
              <span dir="ltr" className="truncate text-start text-[11px] font-semibold uppercase leading-4 tracking-wider text-violet-text [unicode-bidi:isolate]">
                {brand}
              </span>
            ) : null}
            <Link
              href={href}
              dir="ltr"
              className={`line-clamp-2 text-start text-[14.5px] leading-5 font-semibold transition-colors group-hover/card:text-orange-text [unicode-bidi:isolate] ${list ? "sm:text-[15px]" : "min-h-10"}`}
            >
              {item.modelName}
            </Link>
          </div>
          {list ? (
            <div className="flex shrink-0 items-center gap-1.5">
              <FavouriteButton code={item.code} modelName={item.modelName} />
              <QuickView item={item} />
            </div>
          ) : null}
        </div>

        {specs.length > 0 ? (
          <ul className="m-0 flex list-none flex-wrap gap-1 p-0">
            {specs.map((spec) => (
              <li
                key={spec.key}
                title={spec.name}
                className={`h-6 items-center gap-1 rounded-[8px] bg-sunken px-1.5 text-xs font-medium text-ink ring-1 ring-line/70 ring-inset sm:px-2 ${list ? "inline-flex" : "inline-flex nth-[n+3]:hidden sm:nth-[n+3]:inline-flex"}`}
              >
                <SpecIcon specKey={spec.key} size={13} />
                <span className="sr-only">{spec.name}: </span>
                <span dir="ltr" className="[unicode-bidi:isolate]">{spec.value}</span>
              </li>
            ))}
          </ul>
        ) : null}

        {condition || item.warrantyLabel ? (
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
            {condition ? <ConditionBadge condition={condition} /> : null}
            <WarrantyTag label={item.warrantyLabel} />
          </div>
        ) : null}

        <div className={`mt-auto flex gap-2.5 border-t border-line/80 pt-2.5 ${list ? "flex-col sm:flex-row sm:items-center sm:justify-between sm:gap-6" : "items-end justify-between"}`}>
          <div className="flex min-w-0 flex-col items-start gap-0.5">
            <span className={`type-figure whitespace-nowrap text-[17px] sm:text-[20px] ${soldOut ? "text-ink-muted" : "text-ink"}`}>
              {formatEgp(price, locale)}
            </span>
            {buildOnly ? (
              <span className="text-xs font-medium text-ink-muted">{t("inBuildOnly")}</span>
            ) : bundleDiff > 0 ? (
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-orange-text">
                <SparkleIcon size={11} />
                {t("bundleSave", { amount: formatEgp(bundleDiff, locale) })}
              </span>
            ) : null}
          </div>
          {list ? <ItemAction item={item} className="w-full sm:w-auto sm:min-w-44" /> : <ItemAction item={item} size="md" compact className="shrink-0" />}
        </div>
      </div>
    </article>
  );
}
