import { useLocale, useTranslations } from "next-intl";
import { LayersIcon, ShieldIcon, SparkleIcon } from "@/components/ui/icons";
import { formatEgp } from "@/lib/format";
import { FactLabel } from "./FactLabel";
import { IssueList } from "./IssueList";
import { withoutPowerIssues } from "./issue-text";
import { PowerMeter } from "./PowerMeter";
import { conditionCounts, type Evaluation } from "./builder-summary";

/** Tone of a compatibility result: green when fine, orange for a warning, red for a conflict (the build cannot be ordered). */
const TONE = { ok: "bg-success/12 text-success", warning: "bg-orange-soft text-orange-text", conflict: "bg-error/12 text-error-text" } as const;
const DOT = { ok: "ok", warning: "warn", conflict: "bad" } as const;
const WELL = "flex items-center justify-between gap-2.5 rounded-[14px] bg-sunken px-3 py-2.5 ring-1 ring-line";

interface BuildFactsProps {
  evaluation: Evaluation;
  slotNames: Readonly<Record<string, string>>;
  specNames: Readonly<Record<string, string>>;
  /** In the builder: tell the buyer how build pricing is unlocked while it is not on yet. */
  bundleHint?: boolean;
}

/**
 * The build's facts as soft wells, in the order a buyer checks them: compatibility (a pill with a dot that pulses green, amber or red),
 * the power draw with its bar and advice, how many parts are new and used; then any problem in words, and the total on a dark band.
 * The same block in the builder and on a shared build.
 */
export function BuildFacts({ evaluation, slotNames, specNames, bundleHint = false }: BuildFactsProps) {
  const t = useTranslations("builder.summary");
  const locale = useLocale();
  const conflicts = evaluation.issues.some((issue) => issue.level === "Conflict");
  const status = evaluation.parts.length === 0 ? null : conflicts ? "conflict" : evaluation.issues.length > 0 ? "warning" : "ok";
  const counts = conditionCounts(evaluation.parts);
  const bundleLine = evaluation.usesBuildPrice ? t("bundleUnlocked") : bundleHint ? t("bundleHint") : null;

  return (
    <>
      <div className="flex flex-col gap-2 text-sm">
        <div className={WELL}>
          <FactLabel icon={ShieldIcon}>{t("compatibility")}</FactLabel>
          <span className={`inline-flex items-center gap-2 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-bold ${status ? TONE[status] : "bg-surface text-ink-muted ring-1 ring-line"}`}>
            <span aria-hidden="true" className="status-dot" data-tone={status ? DOT[status] : "idle"} />
            {status ? t(`status.${status}`) : t("status.none")}
          </span>
        </div>
        <PowerMeter evaluation={evaluation} />
        <div className={WELL}>
          <FactLabel icon={LayersIcon}>{t("conditions")}</FactLabel>
          <span className="flex items-center gap-1.5 text-xs font-bold">
            <span className="rounded-full bg-surface px-2.5 py-1 tabular-nums ring-1 ring-line">{t("newCount", { count: counts.New })}</span>
            <span className="rounded-full bg-surface px-2.5 py-1 tabular-nums ring-1 ring-line">{t("usedCount", { count: counts.Used })}</span>
          </span>
        </div>
      </div>
      <IssueList issues={withoutPowerIssues(evaluation.issues)} slotNames={slotNames} specNames={specNames} />
      <div data-theme="dark" className="bg-forge relative isolate flex items-center justify-between gap-3 overflow-hidden rounded-[18px] border border-line px-4 py-3.5 text-ink">
        <span aria-hidden="true" className="pointer-events-none absolute -end-10 -top-12 -z-10 size-32 rounded-full bg-orange/25 blur-[50px]" />
        <span className="flex min-w-0 flex-col gap-0.5">
          <span className="text-sm font-bold">{t("total")}</span>
          <span className="text-xs text-ink-muted">{t("partsCount", { count: evaluation.parts.reduce((sum, part) => sum + part.quantity, 0) })}</span>
          {bundleLine ? (
            <span className="flex items-center gap-1 text-[11.5px] font-semibold text-orange-text">
              <SparkleIcon size={12} />
              {bundleLine}
            </span>
          ) : null}
        </span>
        <span className="type-figure whitespace-nowrap text-[28px] leading-none">{formatEgp(evaluation.total, locale)}</span>
      </div>
    </>
  );
}
