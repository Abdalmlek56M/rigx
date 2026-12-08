"use client";

import { useState, type ComponentProps } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Button } from "@/components/ui/Button";
import { CpuIcon, RefreshIcon } from "@/components/ui/icons";
import { formatEgp } from "@/lib/format";
import { BuildFacts } from "./BuildFacts";
import { SummaryActions } from "./SummaryActions";
import type { Evaluation } from "./builder-summary";

type ActionProps = Omit<ComponentProps<typeof SummaryActions>, "evaluation" | "checking" | "slotNames">;

interface SummaryPanelProps extends ActionProps {
  evaluation: Evaluation;
  checking: boolean;
  checkFailed: boolean;
  slotCount: number;
  slotNames: Readonly<Record<string, string>>;
  specNames: Readonly<Record<string, string>>;
  /** Empties every slot. */
  onReset: () => void;
}

const RESET_CLASS = "inline-flex h-8 shrink-0 items-center gap-1.5 rounded-[10px] px-2.5 text-xs font-semibold text-ink-muted transition-colors hover:bg-error/10 hover:text-error-text";

/**
 * "تجميعتك", the builder's one status dock: the title with how many slots are filled (a segment per slot) and a way to clear them,
 * the build's facts and total, then the actions and the share box. Below the three-column layout (phones, tablets, small laptops) it is a
 * bottom bar with the total that expands.
 */
export function SummaryPanel({ evaluation, checking, checkFailed, slotCount, slotNames, specNames, onReset, ...actions }: SummaryPanelProps) {
  const t = useTranslations("builder.summary");
  const locale = useLocale();
  const [expanded, setExpanded] = useState(false);
  const filled = new Set(evaluation.parts.map((part) => part.slot)).size;
  const hasParts = evaluation.parts.length > 0;

  return (
    <aside
      aria-label={t("label")}
      aria-busy={checking}
      data-sticky-bar="xl"
      className="fixed inset-x-0 bottom-0 z-40 flex max-h-[85dvh] flex-col gap-4 overflow-y-auto rounded-t-[22px] border-t border-line bg-surface p-4 pb-[max(1rem,env(safe-area-inset-bottom))] shadow-lift xl:sticky xl:top-24 xl:z-auto xl:max-h-[calc(100dvh-7rem)] xl:rounded-panel xl:border xl:p-5 xl:shadow-soft"
    >
      <div className="flex flex-col gap-3">
        <div className="flex items-center gap-3">
          <span aria-hidden="true" className="flex size-10 shrink-0 items-center justify-center rounded-[13px] bg-flame text-white shadow-[0_10px_22px_-12px_var(--orange-glow)] max-xl:hidden">
            <CpuIcon size={20} />
          </span>
          <span className="flex min-w-0 flex-col">
            <h2 className="m-0 type-section-title">{t("title")}</h2>
            <span className="text-xs font-medium text-ink-muted max-xl:hidden">{t("filled", { count: filled, total: slotCount })}</span>
          </span>
          <span className="type-figure ms-auto whitespace-nowrap text-xl xl:hidden">{formatEgp(evaluation.total, locale)}</span>
          {hasParts ? (
            <button type="button" onClick={onReset} className={`${RESET_CLASS} ms-auto max-xl:hidden`}>
              <RefreshIcon size={13} />
              {t("reset")}
            </button>
          ) : null}
          <Button type="button" variant="secondary" size="sm" aria-expanded={expanded} onClick={() => setExpanded(!expanded)} className="xl:hidden">
            {expanded ? t("hide") : t("show")}
          </Button>
        </div>
        <div aria-hidden="true" className="flex gap-1">
          {Array.from({ length: slotCount }, (_, index) => (
            <span key={index} className={`h-1.5 flex-1 rounded-full transition-colors duration-300 motion-reduce:transition-none ${index < filled ? "bg-flame" : "bg-sunken ring-1 ring-line ring-inset"}`} />
          ))}
        </div>
      </div>
      <div className={`${expanded ? "flex" : "hidden"} flex-col gap-4 xl:flex`}>
        {checkFailed ? <p role="alert" className="m-0 rounded-[14px] bg-error/10 px-3.5 py-2.5 text-sm font-medium text-error-text">{t("checkFailed")}</p> : null}
        <BuildFacts evaluation={evaluation} slotNames={slotNames} specNames={specNames} bundleHint />
        <SummaryActions evaluation={evaluation} checking={checking} slotNames={slotNames} {...actions} />
        {hasParts ? (
          <button type="button" onClick={onReset} className={`${RESET_CLASS} self-center xl:hidden`}>
            <RefreshIcon size={13} />
            {t("reset")}
          </button>
        ) : null}
      </div>
    </aside>
  );
}
