"use client";

import { useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/Button";
import { CategoryIcon } from "@/components/ui/category-icon";
import { Skeleton } from "@/components/ui/Skeleton";
import { conditionIcon } from "@/components/ui/condition-icon";
import { fieldClass } from "@/components/ui/field-class";
import { AlertIcon, ChevronDownIcon, InfoIcon, SearchIcon } from "@/components/ui/icons";
import { CONDITIONS, type Condition } from "@/lib/condition";
import { useDebouncedValue } from "@/lib/hooks/use-debounced-value";
import { showsInBuildPrice } from "./builder-summary";
import { filterInStockOptions, groupOptions, partitionGroupsByCompatibility } from "./option-groups";
import { OptionRow } from "./OptionRow";
import { slotLimit, takesSeveralParts } from "./slot-limits";
import { useOptions } from "./use-options";

const SEARCH_DELAY_MS = 300;

interface OptionPanelProps {
  slot: string;
  slotName: string;
  /** The `parts` URL value of the chosen parts: what the options are checked against. */
  partsKey: string;
  selectedCodes: ReadonlySet<string>;
  /** Slots that already have a part, for the price shown on each choice. */
  filledSlots: readonly string[];
  /** A slot that takes several models (storage) holds all it can: nothing more can be added. */
  slotFull: boolean;
  slotNames: Readonly<Record<string, string>>;
  specNames: Readonly<Record<string, string>>;
  onPick: (code: string) => void;
  /** Controls on the end of the title row (the auto-advance switch). */
  toolbar?: ReactNode;
}

/**
 * The active slot's options:
 * - Never displays sold-out / unavailable items (`filterInStockOptions`).
 * - Groups compatible models first, then organizes incompatible models cleanly in an expandable/collapsible section with conflict reasons.
 */
export function OptionPanel({ slot, slotName, partsKey, selectedCodes, filledSlots, slotFull, slotNames, specNames, onPick, toolbar }: OptionPanelProps) {
  const t = useTranslations("builder.options");
  const tc = useTranslations("common.condition");
  const [condition, setCondition] = useState<Condition | null>(null);
  const [search, setSearch] = useState("");
  const [showIncompatible, setShowIncompatible] = useState(true);
  const query = useDebouncedValue(search.trim(), SEARCH_DELAY_MS);
  const { options, loading, failed, hasMore, more } = useOptions(slot, partsKey, condition, query);

  const inStockOptions = filterInStockOptions(options, selectedCodes);
  const groups = groupOptions(inStockOptions, selectedCodes, showsInBuildPrice(filledSlots.filter((entry) => entry !== slot), slot), slotFull);
  const { compatible, incompatible } = partitionGroupsByCompatibility(groups);
  const tabs: { value: Condition | null; label: string }[] = [{ value: null, label: t("all") }, ...CONDITIONS.map((value) => ({ value, label: tc(value) }))];

  return (
    <section aria-labelledby="builder-options-title" className="pop-down flex min-w-0 flex-col gap-4 rounded-panel border border-line bg-surface p-4 shadow-soft md:p-5">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2.5">
        <span aria-hidden="true" className="flex size-11 shrink-0 items-center justify-center rounded-[14px] bg-flame text-white shadow-[0_10px_22px_-12px_var(--orange-glow)]">
          <CategoryIcon slug={slot.toLowerCase()} size={22} />
        </span>
        <span className="flex min-w-[12rem] flex-1 flex-col gap-0.5">
          <h2 id="builder-options-title" className="m-0 type-section-title">{t("title", { slot: slotName })}</h2>
          {!loading && compatible.length > 0 ? <span className="text-xs font-semibold text-success">{t("compatibleCount", { count: compatible.length })}</span> : null}
        </span>
        {toolbar}
      </div>

      <div className="flex flex-col gap-2.5 sm:flex-row">
        <div className="relative min-w-0 flex-1">
          <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 start-3.5 flex items-center text-orange-text"><SearchIcon size={18} /></span>
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            aria-label={t("search")}
            placeholder={t("search")}
            autoComplete="off"
            className={`${fieldClass} ps-11`}
          />
        </div>
        <div role="group" aria-label={t("conditionTabs")} className="flex shrink-0 gap-1 rounded-full bg-sunken p-1 ring-1 ring-line">
          {tabs.map((tab) => {
            const Icon = conditionIcon(tab.value);
            return (
              <button
                key={tab.label}
                type="button"
                aria-pressed={condition === tab.value}
                onClick={() => setCondition(tab.value)}
                className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-full px-3.5 text-[13px] font-semibold text-ink-muted transition-colors hover:text-ink aria-pressed:bg-surface aria-pressed:text-orange-text aria-pressed:shadow-soft"
              >
                <Icon size={15} />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      <p className="m-0 flex items-start gap-2 text-xs leading-5 text-ink-muted">
        <span aria-hidden="true" className="mt-0.5 flex shrink-0 text-violet-text"><InfoIcon size={14} /></span>
        {takesSeveralParts(slot) ? t("hintSeveral", { max: slotLimit(slot).units }) : t("hint")}
      </p>

      {failed ? (
        <p role="alert" className="m-0 text-sm text-error-text">{t("failed")}</p>
      ) : groups.length === 0 && !loading ? (
        <p role="status" className="m-0 py-8 text-center text-sm font-medium text-ink-muted">{t("empty")}</p>
      ) : (
        <div aria-busy={loading} className="flex flex-col gap-4">
          {groups.length === 0 ? (
            <ul className="m-0 flex list-none flex-col gap-3 p-0">
              {Array.from({ length: 3 }, (_, index) => <li key={index}><Skeleton className="h-[156px] w-full rounded-card" /></li>)}
            </ul>
          ) : null}

          {compatible.length > 0 ? (
            <ul className="m-0 flex list-none flex-col gap-3 p-0">
              {compatible.map((group) => (
                <OptionRow
                  key={group.key}
                  group={group}
                  slotNames={slotNames}
                  specNames={specNames}
                  onPick={onPick}
                />
              ))}
            </ul>
          ) : null}

          {incompatible.length > 0 ? (
            <div className="flex flex-col gap-2.5 border-t border-line pt-3">
              <button
                type="button"
                aria-expanded={showIncompatible}
                onClick={() => setShowIncompatible((curr) => !curr)}
                className="flex items-center justify-between gap-2 rounded-control border border-warning/35 bg-warning/10 px-3.5 py-2.5 text-start text-xs font-bold text-ink transition-colors hover:bg-warning/15"
              >
                <span className="flex items-center gap-2">
                  <span aria-hidden="true" className="text-warning"><AlertIcon size={15} /></span>
                  <span>{t("incompatibleSection", { count: incompatible.length })}</span>
                </span>
                <span className="inline-flex items-center gap-1 text-ink-muted">
                  <span>{showIncompatible ? t("hideIncompatible") : t("showIncompatible")}</span>
                  <span className={`flex transition-transform duration-200 ${showIncompatible ? "rotate-180" : ""}`}>
                    <ChevronDownIcon size={14} />
                  </span>
                </span>
              </button>

              {showIncompatible ? (
                <ul className="m-0 flex list-none flex-col gap-3 p-0">
                  {incompatible.map((group) => (
                    <OptionRow
                      key={group.key}
                      group={group}
                      slotNames={slotNames}
                      specNames={specNames}
                      onPick={onPick}
                    />
                  ))}
                </ul>
              ) : null}
            </div>
          ) : null}
        </div>
      )}

      {hasMore ? (
        <Button type="button" variant="secondary" loading={loading} onClick={more} className="self-center">{t("more")}</Button>
      ) : null}
    </section>
  );
}
