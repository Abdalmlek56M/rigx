"use client";

import { useLocale, useTranslations } from "next-intl";
import { ConditionBadge } from "@/components/ui/ConditionBadge";
import { SpecIcon } from "@/components/ui/SpecIcon";
import { WarrantyTag } from "@/components/ui/WarrantyTag";
import { AlertIcon, BoltIcon, CheckIcon, ImagePlaceholderIcon, SparkleIcon } from "@/components/ui/icons";
import { formatEgp } from "@/lib/format";
import { mediaUrl } from "@/lib/media";
import { describeIssue } from "./issue-text";
import { extractHardwareHighlights, type Choice, type OptionGroup } from "./option-groups";

interface OptionRowProps {
  group: OptionGroup;
  slotNames: Readonly<Record<string, string>>;
  specNames: Readonly<Record<string, string>>;
  onPick: (code: string) => void;
}

/**
 * One model in the builder's option list, laid out like a configurator card: a photo stage, the model with its power draw, up to four
 * key specs with their icons, then one tile per condition (new / used) side by side, each with its warranty, stock, bundle saving and
 * price. A chosen tile is flame-framed; an incompatible one stays readable and names the exact conflict under it.
 */
export function OptionRow({ group, slotNames, specNames, onPick }: OptionRowProps) {
  const t = useTranslations("builder.options");
  const ti = useTranslations("builder.issues");
  const locale = useLocale();
  const choices = [group.new, group.used].filter((choice): choice is Choice => choice !== null);
  const chosen = choices.some((choice) => choice.selected);
  const allIncompatible = choices.length > 0 && choices.every((choice) => choice.block === "incompatible");
  const { watts, chips } = extractHardwareHighlights(group.specs, specNames);

  function reason(choice: Choice): string | null {
    if (choice.block === "unavailable") return t("unavailable");
    if (choice.block === "full") return t("full");
    if (choice.block !== "incompatible") return null;
    const conflict = choice.issues.find((issue) => issue.level === "Conflict");
    if (!conflict) return t("incompatible");
    const text = describeIssue(conflict, slotNames, specNames);
    return ti(text.key, text.values);
  }

  return (
    <li
      className={`group/part flex min-w-0 flex-col gap-3 rounded-[20px] border p-3 transition-[border-color,box-shadow] duration-200 motion-reduce:transition-none md:p-3.5 ${
        chosen
          ? "border-orange bg-surface shadow-[0_0_0_3px_var(--orange-soft)]"
          : allIncompatible
            ? "border-error/25 bg-sunken/70"
            : "border-line bg-surface shadow-soft hover:border-orange/45 hover:shadow-lift"
      }`}
    >
      <div className="flex min-w-0 items-stretch gap-3.5">
        <span className="relative flex size-[88px] shrink-0 items-center justify-center overflow-hidden rounded-[16px] bg-sunken text-muted ring-1 ring-line md:size-24">
          {group.thumbnailStorageKey ? (
            // eslint-disable-next-line @next/next/no-img-element -- media is served by the API through the same-origin rewrite
            <img
              src={mediaUrl(group.thumbnailStorageKey)}
              alt=""
              width={96}
              height={96}
              loading="lazy"
              className="product-photo h-full w-full object-cover transition-transform duration-300 group-hover/part:scale-105 motion-reduce:transition-none"
            />
          ) : (
            <ImagePlaceholderIcon size={30} />
          )}
          {chosen ? (
            <span aria-hidden="true" className="absolute top-1.5 start-1.5 flex size-6 items-center justify-center rounded-full bg-flame text-white shadow-[0_8px_18px_-8px_var(--orange-glow)]">
              <CheckIcon size={13} />
            </span>
          ) : null}
        </span>

        <div className="flex min-w-0 flex-1 flex-col justify-center gap-2.5">
          <div className="flex items-start gap-2">
            <span className="min-w-0 flex-1 text-[16px] font-bold leading-snug text-ink">
              <bdi dir="ltr">{group.modelName}</bdi>
            </span>
            {watts !== null ? (
              <span className="inline-flex shrink-0 items-center gap-1 rounded-[9px] bg-orange-soft px-2 py-1 text-[11px] font-bold text-orange-text">
                <BoltIcon size={12} />
                <span dir="ltr" className="font-mono">{watts}W</span>
              </span>
            ) : null}
          </div>

          {chips.length > 0 ? (
            <dl className="m-0 grid grid-cols-2 gap-1.5 xl:grid-cols-4">
              {chips.map((chip) => (
                <div key={chip.key} className="flex min-w-0 items-center gap-2 rounded-[11px] bg-sunken px-2 py-1.5 ring-1 ring-line/70 ring-inset">
                  <SpecIcon specKey={chip.key} size={14} />
                  <span className="flex min-w-0 flex-col">
                    <dt dir="auto" className="truncate text-[10px] font-semibold leading-4 text-ink-muted [unicode-bidi:isolate]">{chip.label}</dt>
                    <dd dir="auto" className="m-0 truncate text-[12px] font-bold leading-4 text-ink [unicode-bidi:isolate]">{chip.value}</dd>
                  </span>
                </div>
              ))}
            </dl>
          ) : null}
        </div>
      </div>

      <div role="group" aria-label={t("conditionGroup", { model: group.modelName })} className={`grid gap-2 ${choices.length > 1 ? "sm:grid-cols-2" : ""}`}>
        {choices.map((choice) => {
          const why = reason(choice);
          const locked = choice.block !== null;
          const isConflict = choice.block === "incompatible";
          return (
            <div key={choice.code} className="flex min-w-0 flex-col gap-1.5">
              <button
                type="button"
                aria-pressed={choice.selected}
                disabled={locked}
                onClick={() => onPick(choice.code)}
                className={`press flex min-h-[74px] w-full flex-col justify-between gap-2 rounded-[15px] border px-3 py-2.5 text-start transition-[border-color,background-color,box-shadow] duration-200 motion-reduce:transition-none ${
                  choice.selected
                    ? "border-orange bg-orange-soft shadow-[inset_0_0_0_1px_var(--orange)]"
                    : isConflict
                      ? "cursor-not-allowed border-error/30 bg-surface opacity-90"
                      : locked
                        ? "cursor-not-allowed border-line bg-sunken opacity-80"
                        : "border-line bg-sunken/70 hover:border-orange hover:bg-surface"
                }`}
              >
                <span className="flex items-center gap-2">
                  <span
                    aria-hidden="true"
                    className={`flex size-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
                      choice.selected ? "border-orange bg-orange text-on-orange" : locked ? "border-line bg-sunken" : "border-ink-muted/45 bg-surface"
                    }`}
                  >
                    {choice.selected ? <CheckIcon size={12} /> : null}
                  </span>
                  <ConditionBadge condition={choice.condition} />
                  <b className={`type-figure ms-auto whitespace-nowrap text-[18px] ${locked ? "text-ink-muted" : "text-ink"}`}>{formatEgp(choice.price, locale)}</b>
                </span>

                <span className="flex min-w-0 flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px]">
                  <WarrantyTag label={choice.warrantyLabel} />
                  {choice.available > 0 && !locked ? (
                    <span className="font-semibold tabular-nums text-ink-muted">{t("inStockCount", { count: choice.available })}</span>
                  ) : null}
                  {choice.inBuildSavings > 0 && !locked ? (
                    <span className="inline-flex items-center gap-0.5 font-bold text-orange-text">
                      <SparkleIcon size={11} />
                      {t("bundleSaved", { amount: formatEgp(choice.inBuildSavings, locale) })}
                    </span>
                  ) : null}
                  {choice.selected ? (
                    <span className="ms-auto inline-flex items-center gap-1 font-bold text-orange-text">
                      <CheckIcon size={11} />
                      {t("chosen")}
                    </span>
                  ) : isConflict ? (
                    <span className="ms-auto inline-flex items-center gap-1 font-bold text-error-text">
                      <AlertIcon size={12} />
                      {t("incompatible")}
                    </span>
                  ) : choice.block === "full" ? (
                    <span className="ms-auto font-semibold text-ink-muted">{why}</span>
                  ) : null}
                </span>
              </button>

              {isConflict && why ? (
                <div className="flex items-start gap-2 rounded-[12px] bg-error/8 px-3 py-2 text-xs font-semibold leading-5 text-ink ring-1 ring-error/25">
                  <span aria-hidden="true" className="mt-0.5 shrink-0 text-error-text"><AlertIcon size={14} /></span>
                  <span>{why}</span>
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    </li>
  );
}
