"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import type { Schemas } from "@rigx/api-client";
import { ButtonLink, IconButton } from "@/components/ui/Button";
import { ConditionBadge } from "@/components/ui/ConditionBadge";
import { ModalSheet } from "@/components/ui/ModalSheet";
import { Skeleton } from "@/components/ui/Skeleton";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { WarrantyTag } from "@/components/ui/WarrantyTag";
import { ArrowEndIcon, BanIcon, CheckIcon, CloseIcon, EyeIcon, ImagePlaceholderIcon, SparkleIcon } from "@/components/ui/icons";
import { parseCondition } from "@/lib/condition";
import { formatEgp } from "@/lib/format";
import { mediaUrl } from "@/lib/media";
import { productPath } from "@/lib/seo/urls";
import { defaultOption, isBuildOnly, offeredOptions, priceOf } from "@/features/product/price-options";
import { SpecGrid } from "@/features/product/SpecsTable";
import { useBrandName } from "./category-tree-context";
import { ItemAction } from "./ItemAction";
import { loadQuickView, type QuickViewData } from "./quick-view-data";

type Load = { status: "idle" } | { status: "loading" } | { status: "failed" } | { status: "ready"; data: QuickViewData };

/**
 * The eye on a catalog card: a wide two-column showcase dialog on desktop (gallery on one side, specs + pricing + CTAs on the other)
 * so a buyer can inspect photos and specs comfortably without leaving their scroll position.
 */
export function QuickView({
  item,
  tipSide,
  triggerClassName = ""
}: {
  item: Schemas["StoreItemCard"];
  tipSide?: "top" | "start";
  triggerClassName?: string;
}) {
  const t = useTranslations("quickView");
  const tc = useTranslations("common");
  const ti = useTranslations("item");
  const locale = useLocale();
  const [open, setOpen] = useState(false);
  const [load, setLoad] = useState<Load>({ status: "idle" });
  const [selected, setSelected] = useState(0);
  const condition = parseCondition(item.condition);
  const soldOut = item.available <= 0;
  const offered = offeredOptions(item.priceOptions);
  const price = priceOf(item.prices, defaultOption(offered));
  const buildOnly = isBuildOnly(offered);
  const bundleDiff = !buildOnly && offered.includes("InBuild") && item.prices.inBuild > 0 && item.prices.inBuild < price
    ? price - item.prices.inBuild
    : 0;
  const fallbackBrand = useBrandName(item.brandId);

  function show() {
    setOpen(true);
    if (load.status !== "idle") return;
    setLoad({ status: "loading" });
    loadQuickView(item.slug)
      .then((data) => setLoad(data ? { status: "ready", data } : { status: "failed" }))
      .catch(() => setLoad({ status: "failed" }));
  }

  const data = load.status === "ready" ? load.data : null;
  const photos = data?.photos ?? [];
  const current = photos[Math.min(selected, photos.length - 1)];
  const mainKey = current?.storageKey ?? item.thumbnailStorageKey;
  const brandLabel = data?.brand ?? fallbackBrand;
  const warrantyLabel = data?.warrantyLabel ?? item.warrantyLabel;

  return (
    <>
      <IconButton
        icon={EyeIcon}
        label={t("open", { item: item.modelName })}
        tip={t("title")}
        tipSide={tipSide}
        variant="secondary"
        aria-haspopup="dialog"
        onClick={show}
        className={`text-ink-muted shadow-soft ${triggerClassName}`}
      />
      <ModalSheet open={open} onClose={() => setOpen(false)} label={t("title")} edge="center" wide>
        <div className="flex max-h-[88dvh] flex-col">
          <div className="flex items-center justify-between gap-3 border-b border-line bg-sunken/60 px-5 py-3">
            <b className="flex items-center gap-2.5 text-[17px] font-bold">
              <span aria-hidden="true" className="icon-tile size-9 rounded-[11px]"><EyeIcon size={18} /></span>
              {t("title")}
            </b>
            <IconButton icon={CloseIcon} label={tc("close")} variant="secondary" onClick={() => setOpen(false)} />
          </div>

          <div className="grid min-h-0 flex-1 gap-5 overflow-y-auto overscroll-contain p-5 md:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] md:items-start">
            <div className="flex flex-col gap-3">
              <div className="flex aspect-square w-full items-center justify-center overflow-hidden rounded-[20px] bg-sunken p-2 ring-1 ring-line">
                {mainKey ? (
                  /* eslint-disable-next-line @next/next/no-img-element -- media is served by the API through the same-origin rewrite */
                  <img src={mediaUrl(mainKey)} alt={item.modelName} className="product-photo h-full w-full rounded-[14px] object-contain" />
                ) : (
                  <span className="text-muted"><ImagePlaceholderIcon size={56} /></span>
                )}
              </div>
              {photos.length > 1 ? (
                <ul className="m-0 flex list-none gap-2 overflow-x-auto p-0 pb-1 [scrollbar-width:none]">
                  {photos.map((photo, index) => (
                    <li key={photo.storageKey}>
                      <button
                        type="button"
                        aria-label={t("photo", { number: index + 1 })}
                        aria-current={index === selected ? "true" : undefined}
                        onClick={() => setSelected(index)}
                        className={`size-14 shrink-0 overflow-hidden rounded-[12px] bg-sunken transition-[box-shadow,opacity] ${index === selected ? "ring-2 ring-orange" : "opacity-75 ring-1 ring-line hover:opacity-100"}`}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element -- media is served by the API through the same-origin rewrite */}
                        <img src={mediaUrl(photo.thumbnailStorageKey)} alt="" width={56} height={56} loading="lazy" className="product-photo h-full w-full object-cover" />
                      </button>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>

            <div className="flex min-w-0 flex-col gap-4">
              <div className="flex flex-col gap-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  {brandLabel ? (
                    <span className="inline-flex h-7 items-center rounded-full bg-violet-soft px-3 text-[13px] font-semibold text-violet-text"><bdi dir="ltr">{brandLabel}</bdi></span>
                  ) : null}
                  {condition ? <ConditionBadge condition={condition} /> : null}
                  {warrantyLabel ? <WarrantyTag label={warrantyLabel} /> : null}
                  {soldOut ? (
                    <StatusBadge tone="neutral" icon={BanIcon}>{ti("soldOut")}</StatusBadge>
                  ) : (
                    <StatusBadge tone="success" icon={CheckIcon}>{ti("inStockBadge")}</StatusBadge>
                  )}
                </div>
                <h3 className="m-0 type-section-title"><bdi dir="ltr">{item.modelName}</bdi></h3>
              </div>

              <div className="flex flex-col gap-1 rounded-[18px] bg-sunken px-4 py-3 ring-1 ring-line">
                <span className="type-figure text-[28px] leading-tight">{formatEgp(price, locale)}</span>
                {buildOnly ? (
                  <span className="text-xs font-medium text-ink-muted">{ti("inBuildOnly")}</span>
                ) : bundleDiff > 0 ? (
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-orange-text">
                    <SparkleIcon size={13} />
                    {ti("bundleSave", { amount: formatEgp(bundleDiff, locale) })}
                  </span>
                ) : null}
              </div>

              {load.status === "loading" ? (
                <div className="flex flex-col gap-2" aria-busy="true">
                  <Skeleton className="h-10 w-full" />
                  <Skeleton className="h-10 w-full" />
                  <Skeleton className="h-10 w-2/3" />
                </div>
              ) : null}
              {load.status === "failed" ? <p role="alert" className="m-0 text-sm text-error-text">{t("failed")}</p> : null}
              {data && data.specs.length > 0 ? (
                <div className="flex flex-col gap-2.5">
                  <b className="text-sm font-bold">{t("specsTitle")}</b>
                  <SpecGrid rows={data.specs} dense />
                </div>
              ) : null}

              <div className="mt-auto flex flex-col gap-2.5 pt-1 sm:flex-row">
                <ItemAction item={item} size="md" className="h-12 sm:flex-1" />
                <ButtonLink href={productPath(item.slug)} variant="secondary" icon={ArrowEndIcon} className="h-12 sm:flex-1">
                  {t("openPage")}
                </ButtonLink>
              </div>
            </div>
          </div>
        </div>
      </ModalSheet>
    </>
  );
}
