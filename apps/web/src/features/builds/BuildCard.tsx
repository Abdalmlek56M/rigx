"use client";

import { useId, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import type { Schemas } from "@rigx/api-client";
import { ConditionBadge } from "@/components/ui/ConditionBadge";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { StockDot } from "@/components/ui/StockDot";
import { Button, ButtonLink } from "@/components/ui/Button";
import { cardClass } from "@/components/ui/Card";
import {
  BoardIcon,
  CaseIcon,
  ChevronDownIcon,
  CpuIcon,
  FanIcon,
  GpuIcon,
  ImagePlaceholderIcon,
  LayersIcon,
  PowerIcon,
  RamIcon,
  ShieldIcon,
  SparkleIcon,
  StorageIcon,
  WrenchIcon
} from "@/components/ui/icons";
import { Link } from "@/i18n/navigation";
import { parseCondition } from "@/lib/condition";
import { formatEgp } from "@/lib/format";
import { mediaUrl } from "@/lib/media";
import { parseUsage } from "@/lib/usage";
import { AddToCartButton } from "@/features/cart/AddToCartButton";
import { useCatalogPending } from "@/features/catalog/use-catalog-pending";
import { FavouriteButton } from "@/features/favourites/FavouriteButton";
import { buildCartLine, buildSuitableFor, buildTitle } from "./build-view";

const CORE_VISIBLE_COUNT = 4;

export function BuildPartIcon({ name, size = 14 }: { name: string; size?: number }) {
  const lower = name.toLowerCase();
  if (/(rtx|gtx|radeon|rx\s?\d|geforce|arc\s?a\d)/i.test(lower)) return <GpuIcon size={size} />;
  if (/(ryzen|core\s?i\d|core\s?ultra|athlon|pentium|xeon)/i.test(lower)) return <CpuIcon size={size} />;
  if (/(b\d{3}|z\d{3}|x\d{3}|h\d{3}|a\d{3}|motherboard|prime\s|tuf\s.*wifi|pro\s?b)/i.test(lower)) return <BoardIcon size={size} />;
  if (/(ddr\d|vengeance|fury|trident|ripjaws|ram\b)/i.test(lower)) return <RamIcon size={size} />;
  if (/(nvme|ssd|hdd|nv\d\b|sn\d{3}|barracuda|crucial\s?p\d)/i.test(lower)) return <StorageIcon size={size} />;
  if (/(\b\d{3,4}\s?w\b|psu|power|cv\d{3}|cx\d{3}|rm\d{3})/i.test(lower)) return <PowerIcon size={size} />;
  if (/(ak\d{3}|ag\d{3}|cooler|liquid|aio|fan|hyper\s?212)/i.test(lower)) return <FanIcon size={size} />;
  if (/(matrexx|lancool|h\d{3}\b|case|airflow|mesh|cc\d{3})/i.test(lower)) return <CaseIcon size={size} />;
  return <LayersIcon size={size} />;
}

function PartSpecRow({ unit }: { unit: Schemas["PublicUnitView"] }) {
  const condition = parseCondition(unit.condition);
  return (
    <li className="flex items-center justify-between gap-2.5 border-b border-line/70 py-1.5 last:border-b-0 last:pb-0 first:pt-0">
      <span className="flex min-w-0 items-center gap-2">
        <span aria-hidden="true" className="flex size-6 shrink-0 items-center justify-center rounded-md bg-surface text-orange-text ring-1 ring-line">
          <BuildPartIcon name={unit.name} size={14} />
        </span>
        <span dir="ltr" className="truncate text-start text-[13px] font-semibold text-ink [unicode-bidi:isolate]">{unit.name}</span>
      </span>
      {condition ? <ConditionBadge condition={condition} /> : null}
    </li>
  );
}

/** Ready-made rig showcase card: 4:3 hardware stage, default-open 4 core parts, smooth accordion for remaining parts without stretching sibling cards. */
export function BuildCard({ build }: { build: Schemas["AssemblyPublicView"] }) {
  const t = useTranslations("builds");
  const tu = useTranslations("usage");
  const locale = useLocale();
  const pending = useCatalogPending();
  const [open, setOpen] = useState(false);
  const detailsId = useId();
  const usage = parseUsage(build.usage);
  const title = buildTitle(build, locale);
  const suitableFor = buildSuitableFor(build, locale);
  const photo = build.photos[0];
  const href = `/builds/${build.code}`;
  const soldOut = build.copies <= 0;
  const coreUnits = build.units.slice(0, CORE_VISIBLE_COUNT);
  const extraUnits = build.units.slice(CORE_VISIBLE_COUNT);

  return (
    <article
      className={`${cardClass({ padding: "none", interactive: true })} group relative flex w-full flex-col overflow-hidden rounded-panel transition-[opacity,transform,box-shadow,border-color] duration-200 starting:opacity-0 motion-reduce:transition-none ${pending ? "opacity-60" : "opacity-100"}`}
    >
      <Link href={href} aria-label={title} className="relative flex aspect-[4/3] items-center justify-center overflow-hidden bg-carbon text-muted">
        {photo ? (
          // eslint-disable-next-line @next/next/no-img-element -- media is served by the API through the same-origin rewrite
          <img
            src={mediaUrl(photo.storageKey || photo.thumbnailStorageKey)}
            alt=""
            width={560}
            height={420}
            loading="lazy"
            className="product-photo h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03] motion-reduce:transition-none"
          />
        ) : (
          <ImagePlaceholderIcon size={96} />
        )}
        <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/70 via-black/25 to-transparent" />
        <span className="absolute start-3.5 top-3.5 flex flex-wrap justify-start gap-1.5">
          {usage ? <StatusBadge tone="info">{tu(usage)}</StatusBadge> : null}
          {build.warrantyLabel ? <StatusBadge tone="success" icon={ShieldIcon}>{build.warrantyLabel}</StatusBadge> : null}
        </span>
        <span className="absolute inset-x-3.5 bottom-3 flex items-center justify-between gap-2">
          <StockDot available={!soldOut} label={soldOut ? t("soldOutBadge") : t("inStockBadge")} />
          <span dir="ltr" className="rounded-md bg-black/65 px-2 py-0.5 font-mono text-[11px] font-semibold text-white/90 backdrop-blur-sm">
            {build.code}
          </span>
        </span>
      </Link>
      <FavouriteButton code={build.code} modelName={title} tipSide="start" className="absolute end-3 top-3" />

      <div className="flex flex-col gap-3.5 p-5">
        <div className="flex flex-col gap-1.5">
          <h2 className="m-0 line-clamp-2 type-section-title">
            <Link href={href} className="hover:text-orange-text">{title}</Link>
          </h2>
          {suitableFor ? (
            <p className="m-0 flex items-start gap-1.5 text-[13px] leading-6 text-ink-muted">
              <span aria-hidden="true" className="mt-1 shrink-0 text-orange-text"><SparkleIcon size={14} /></span>
              <span><b className="text-ink">{t("suitableFor")}</b> {suitableFor}</span>
            </p>
          ) : null}
        </div>

        <div className="rounded-card border border-line bg-paper/75 p-3">
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="type-label">{t("coreSpecs")}</span>
            <span className="font-mono text-xs font-semibold text-ink-muted">{t("partsCount", { count: build.units.length })}</span>
          </div>
          <ul className="m-0 flex list-none flex-col p-0">
            {coreUnits.map((unit) => (
              <PartSpecRow key={unit.stockItemCode} unit={unit} />
            ))}
          </ul>

          {extraUnits.length > 0 ? (
            <>
              <div
                id={detailsId}
                className={`grid transition-[grid-template-rows] duration-200 ease-out motion-reduce:transition-none ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
              >
                <div className="overflow-hidden">
                  <ul className="m-0 mt-1.5 flex list-none flex-col border-t border-line/70 pt-1.5 p-0">
                    {extraUnits.map((unit) => (
                      <PartSpecRow key={unit.stockItemCode} unit={unit} />
                    ))}
                  </ul>
                </div>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                aria-expanded={open}
                aria-controls={detailsId}
                onClick={() => setOpen((value) => !value)}
                className="mt-2 h-8 w-full justify-between rounded-md border border-dashed border-line bg-surface/70 px-2.5 text-xs font-semibold text-ink-muted hover:border-orange hover:text-orange-text"
              >
                <span>{open ? t("hideMoreSpecs") : t("showMoreSpecs", { count: extraUnits.length })}</span>
                <span aria-hidden="true" className={`flex transition-transform duration-200 motion-reduce:transition-none ${open ? "rotate-180" : ""}`}>
                  <ChevronDownIcon size={15} />
                </span>
              </Button>
            </>
          ) : null}
        </div>

        <div className="flex items-end justify-between gap-3 border-t border-line pt-3">
          <span className="text-xs font-medium text-ink-muted">{t("priceNote")}</span>
          <span className="whitespace-nowrap text-2xl font-bold tabular-nums tracking-tight text-ink">{formatEgp(build.salePrice, locale)}</span>
        </div>

        <div className="flex gap-2">
          <AddToCartButton line={buildCartLine(build, locale)} thenOpenCart variant="accent" className="flex-1" />
          <ButtonLink href={`/builder?from=${build.code}`} variant="secondary" icon={WrenchIcon} className="flex-1">{t("edit")}</ButtonLink>
        </div>
      </div>
    </article>
  );
}
