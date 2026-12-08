"use client";

import { useLocale, useTranslations } from "next-intl";
import type { Schemas } from "@rigx/api-client";
import { IconButton } from "@/components/ui/Button";
import { CategoryIcon } from "@/components/ui/category-icon";
import { ConditionBadge } from "@/components/ui/ConditionBadge";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { WarrantyTag } from "@/components/ui/WarrantyTag";
import { CheckIcon, ChevronStartIcon, CloseIcon, LayersIcon } from "@/components/ui/icons";
import { QuantityStepper } from "@/components/ui/QuantityStepper";
import { parseCondition } from "@/lib/condition";
import { formatEgp } from "@/lib/format";
import { mediaUrl } from "@/lib/media";
import { slotLimit, takesQuantity, takesSeveralParts } from "./slot-limits";

export interface SlotInfo {
  slot: string;
  name: string;
}

type Part = Schemas["BuilderPartView"];

interface SlotListProps {
  slots: SlotInfo[];
  parts: Part[];
  active: string;
  onSelect: (slot: string) => void;
  /** Empties a slot that holds one model. */
  onClear: (slot: string) => void;
  /** Takes one model out of a slot that holds several (storage). */
  onRemove: (code: string) => void;
  onQuantity: (slot: string, code: string, quantity: number) => void;
}

/** What a part is called on its row: the model, then "×3" when there are several of it. */
const partText = (part: Part) => `${part.item.modelName}${part.quantity > 1 ? ` ×${part.quantity}` : ""}`;

/** The most of `part` the slot has room for and the store has in stock. */
function ceiling(part: Part, held: readonly Part[]): number {
  const others = held.filter((entry) => entry.item.code !== part.item.code).reduce((sum, entry) => sum + entry.quantity, 0);
  return Math.max(1, Math.min(slotLimit(part.slot).units - others, part.item.available));
}

const REMOVE_CLASS = "text-ink-muted hover:bg-error/10 hover:text-error-text";

/**
 * "قطع التجميعة": the build's bill of materials as one panel of numbered steps joined by a rail. Each step shows its marker (the slot icon,
 * the part photo once chosen, a check when done), the slot, what is chosen with its condition, warranty and price, and a way to clear it.
 * The step being chosen is flame-framed like its piece in the drawing. Memory and fans carry a quantity stepper; storage lists each drive.
 */
export function SlotList({ slots, parts, active, onSelect, onClear, onRemove, onQuantity }: SlotListProps) {
  const t = useTranslations("builder.slots");
  const locale = useLocale();
  const filled = new Set(parts.map((part) => part.slot)).size;

  return (
    <section aria-labelledby="builder-parts-title" className="overflow-hidden rounded-panel border border-line bg-surface shadow-soft">
      <header className="flex items-center gap-3 border-b border-line bg-sunken/60 px-4 py-3">
        <span aria-hidden="true" className="icon-tile size-9 rounded-[11px]"><LayersIcon size={18} /></span>
        <h2 id="builder-parts-title" className="m-0 type-section-title">{t("title")}</h2>
        <span dir="ltr" className="ms-auto"><StatusBadge tone={filled === slots.length ? "success" : "neutral"}>{filled} / {slots.length}</StatusBadge></span>
      </header>

      <ol className="m-0 grid list-none gap-1 p-2 sm:grid-cols-2 lg:grid-cols-1">
        {slots.map((entry, index) => {
          const held = parts.filter((candidate) => candidate.slot === entry.slot);
          const several = takesSeveralParts(entry.slot);
          const single = held.length === 1 && !several ? held[0]! : null;
          const condition = single ? parseCondition(single.item.condition) : null;
          const isActive = entry.slot === active;
          const done = held.length > 0;
          const last = index === slots.length - 1;
          const summary = !done
            ? isActive
              ? t("choosing")
              : t("empty")
            : several
              ? t("units", { count: held.reduce((sum, part) => sum + part.quantity, 0), max: slotLimit(entry.slot).units })
              : partText(held[0]!);

          return (
            <li
              key={entry.slot}
              className={`relative flex flex-col rounded-[16px] transition-colors ${isActive ? "bg-orange-soft ring-1 ring-orange/45" : "hover:bg-sunken/70"}`}
            >
              {/* The rail joining this step's marker to the next one (one column only). */}
              {!last ? (
                <span
                  aria-hidden="true"
                  className={`absolute start-[30px] top-[54px] -bottom-[14px] z-0 w-0.5 rounded-full max-lg:hidden ${done ? "bg-success/45" : "bg-line"}`}
                />
              ) : null}
              <div className="flex items-start">
                <button
                  type="button"
                  aria-current={isActive ? "step" : undefined}
                  onClick={() => onSelect(entry.slot)}
                  className="relative z-10 flex min-h-16 min-w-0 flex-1 items-center gap-3 px-2.5 py-2.5 text-start"
                >
                  <span className="relative shrink-0">
                    {single?.item.thumbnailStorageKey ? (
                      <span className={`flex size-11 overflow-hidden rounded-[13px] bg-surface ring-2 ${isActive ? "ring-orange" : "ring-success/50"}`}>
                        {/* eslint-disable-next-line @next/next/no-img-element -- media is served by the API through the same-origin rewrite */}
                        <img src={mediaUrl(single.item.thumbnailStorageKey)} alt="" width={44} height={44} loading="lazy" className="product-photo h-full w-full object-cover" />
                      </span>
                    ) : (
                      <span
                        aria-hidden="true"
                        className={`flex size-11 items-center justify-center rounded-[13px] transition-colors ${
                          isActive
                            ? "bg-flame text-white shadow-[0_10px_22px_-12px_var(--orange-glow)]"
                            : done
                              ? "bg-success-soft text-success-text ring-1 ring-success/30"
                              : "border border-dashed border-ink-muted/35 bg-surface text-ink-muted"
                        }`}
                      >
                        <CategoryIcon slug={entry.slot.toLowerCase()} size={20} />
                      </span>
                    )}
                    {done ? (
                      <span aria-hidden="true" className="absolute -end-1 -bottom-1 flex size-[18px] items-center justify-center rounded-full bg-success text-white ring-2 ring-surface">
                        <CheckIcon size={11} />
                      </span>
                    ) : null}
                  </span>

                  <span className="flex min-w-0 flex-1 flex-col gap-1">
                    <span className="flex items-center gap-1.5">
                      <span aria-hidden="true" className={`font-mono text-[11px] font-bold tabular-nums ${isActive ? "text-orange-text" : "text-muted"}`}>
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span className={`text-[13px] font-bold ${isActive ? "text-orange-text" : "text-ink"}`}>{entry.name}</span>
                    </span>
                    <span className={`line-clamp-2 break-words text-[13px] leading-5 ${done ? "font-semibold text-ink" : "font-medium text-ink-muted"}`}>
                      {single ? <bdi dir="ltr">{summary}</bdi> : summary}
                    </span>
                    {single ? (
                      <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        {condition ? <ConditionBadge condition={condition} /> : null}
                        <WarrantyTag label={single.item.warrantyLabel} />
                        <b className="type-figure ms-auto whitespace-nowrap text-[14px]">{formatEgp(single.lineTotal, locale)}</b>
                      </span>
                    ) : null}
                  </span>

                  {!done ? (
                    <span aria-hidden="true" className={`flex ltr:-scale-x-100 ${isActive ? "text-orange-text" : "text-muted"}`}><ChevronStartIcon size={16} /></span>
                  ) : null}
                </button>
                {done && !several ? (
                  <IconButton icon={CloseIcon} label={t("remove", { slot: entry.name })} variant="ghost" size="sm" className={`relative z-10 mt-2 me-1.5 ${REMOVE_CLASS}`} onClick={() => onClear(entry.slot)} />
                ) : null}
              </div>

              {single && takesQuantity(entry.slot) ? (
                <div className="relative z-10 mx-2.5 mb-2.5 flex items-center justify-between gap-3 rounded-[12px] bg-surface px-3 py-1.5 ring-1 ring-line">
                  <span className="text-xs font-semibold text-ink-muted">{t("quantity")}</span>
                  <QuantityStepper
                    size="sm"
                    value={single.quantity}
                    max={ceiling(single, held)}
                    onChange={(value) => onQuantity(entry.slot, single.item.code, value)}
                    label={t("quantityOf", { slot: entry.name })}
                    decreaseLabel={t("decrease", { slot: entry.name })}
                    increaseLabel={t("increase", { slot: entry.name })}
                  />
                </div>
              ) : null}

              {several && done ? (
                <ul className="relative z-10 mx-2.5 mb-2.5 flex list-none flex-col gap-1 p-0">
                  {held.map((part) => {
                    const partCondition = parseCondition(part.item.condition);
                    return (
                      <li key={part.item.code} className="flex items-center gap-2 rounded-[12px] bg-surface py-1.5 ps-3 pe-1 ring-1 ring-line">
                        <span className="flex min-w-0 flex-1 flex-col gap-1">
                          <span className="truncate text-[13px] font-bold"><bdi dir="ltr">{partText(part)}</bdi></span>
                          <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                            {partCondition ? <ConditionBadge condition={partCondition} /> : null}
                            <WarrantyTag label={part.item.warrantyLabel} />
                            <b className="type-figure ms-auto whitespace-nowrap text-[13px]">{formatEgp(part.lineTotal, locale)}</b>
                          </span>
                        </span>
                        <IconButton icon={CloseIcon} label={t("removeModel", { model: part.item.modelName })} variant="ghost" size="sm" className={REMOVE_CLASS} onClick={() => onRemove(part.item.code)} />
                      </li>
                    );
                  })}
                </ul>
              ) : null}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
