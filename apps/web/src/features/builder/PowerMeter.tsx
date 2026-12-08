import { useTranslations } from "next-intl";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { BoltIcon, PlugIcon } from "@/components/ui/icons";
import { FactLabel } from "./FactLabel";
import { POWER_WARNING_SHARE, powerAdvice, powerFillPercent, type PowerState } from "./builder-summary";

const FILL: Record<PowerState, string> = {
  ok: "bg-success",
  near: "bg-orange",
  over: "bg-error",
  noSupply: "bg-orange/80",
  unknown: "bg-line"
};
const TEXT: Record<PowerState, string> = {
  ok: "text-success",
  near: "text-orange-text",
  over: "text-error-text",
  noSupply: "text-orange-text",
  unknown: "text-ink-muted"
};

/** Hardware Power & Headroom Gauge: segmented rail bar, 80% safe-headroom marker, live preview before PSU selection, and actionable advice. */
export function PowerMeter({ evaluation }: { evaluation: Parameters<typeof powerAdvice>[0] }) {
  const t = useTranslations("builder.power");
  const advice = powerAdvice(evaluation);
  const shown =
    advice.estimate === null
      ? "—"
      : advice.capacity === null
        ? t("estimateOnly", { estimate: advice.estimate })
        : t("of", { estimate: advice.estimate, capacity: advice.capacity });

  const fillWidth =
    advice.share !== null
      ? powerFillPercent(advice)
      : advice.state === "noSupply" && advice.estimate !== null && advice.recommended !== null && advice.recommended > 0
        ? Math.min(80, Math.round((advice.estimate / advice.recommended) * 100))
        : 0;

  const loadPct = advice.share !== null ? Math.round(advice.share * 100) : null;
  const headroom =
    advice.state === "ok" && advice.capacity !== null && advice.estimate !== null
      ? Math.max(0, advice.capacity - advice.estimate)
      : null;

  return (
    <div className="flex flex-col gap-2.5 rounded-[14px] bg-sunken p-3 ring-1 ring-line">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <FactLabel icon={BoltIcon}>{t("label")}</FactLabel>
        <div className="flex items-center gap-1.5">
          <span className={`whitespace-nowrap text-[14px] font-bold tabular-nums ${TEXT[advice.state]}`}>{shown}</span>
          {loadPct !== null ? (
            <StatusBadge tone={advice.state === "ok" ? "success" : advice.state === "near" ? "warning" : "danger"}>
              {loadPct}%
            </StatusBadge>
          ) : advice.state === "noSupply" && advice.recommended !== null ? (
            <StatusBadge tone="warning" icon={PlugIcon}>
              {t("recommendedShort", { watts: advice.recommended })}
            </StatusBadge>
          ) : null}
        </div>
      </div>

      <div
        role="meter"
        aria-label={t("meter")}
        aria-valuemin={0}
        aria-valuemax={advice.capacity ?? advice.recommended ?? 0}
        aria-valuenow={advice.estimate ?? 0}
        aria-valuetext={shown}
        className="relative h-3 overflow-hidden rounded-full bg-surface ring-1 ring-line"
      >
        <div
          className={`power-fill h-full transition-[width] duration-300 motion-reduce:transition-none ${FILL[advice.state]}`}
          style={{ width: `${fillWidth}%` }}
        />
        <span aria-hidden="true" className="pointer-events-none absolute inset-0 grid grid-cols-10">
          {Array.from({ length: 10 }, (_, idx) => (
            <span key={idx} className="border-e border-surface/50 last:border-e-0" />
          ))}
        </span>
        {(advice.capacity !== null || advice.recommended !== null) ? (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 w-0.5 bg-ink/60"
            style={{ insetInlineStart: `${POWER_WARNING_SHARE * 100}%` }}
          />
        ) : null}
      </div>

      {(advice.capacity !== null || advice.recommended !== null) ? (
        <div className="flex items-center justify-between text-[11px] font-medium tabular-nums text-ink-muted">
          <span dir="ltr" className="font-mono text-[10px]">0W</span>
          <span>{t("safeMark")}</span>
          <span dir="ltr" className="font-mono text-[10px]">{advice.capacity ?? advice.recommended}W</span>
        </div>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-2">
        <p role="status" className={`m-0 text-xs font-medium leading-5 ${TEXT[advice.state]}`}>
          {t(advice.state, { watts: advice.recommended ?? 0 })}
        </p>
        {headroom !== null ? (
          <span className="text-[11px] font-bold tabular-nums text-success">{t("headroom", { watts: headroom })}</span>
        ) : null}
      </div>
    </div>
  );
}
