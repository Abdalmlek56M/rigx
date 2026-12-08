import { useLocale, useTranslations } from "next-intl";
import { formatDateTime } from "@/lib/format";
import type { TrackingStep } from "./tracking-steps";
import { CheckIcon, CloseIcon } from "@/components/ui/icons";

const DOT: Record<TrackingStep["state"], string> = {
  done: "border-success bg-success text-surface",
  current: "dot-pulse border-orange accent-strong",
  upcoming: "border-input-line bg-surface text-transparent"
};

/** The order's steps, top to bottom, with the date-time each was reached (Cairo time). */
export function TrackingTimeline({ steps }: { steps: TrackingStep[] }) {
  const t = useTranslations("orderStatus");
  const locale = useLocale();

  return (
    <ol className="m-0 flex list-none flex-col p-0">
      {steps.map((step, index) => {
        const isCurrent = step.state === "current";
        return (
          <li key={step.status} aria-current={isCurrent ? "step" : undefined} className="flex gap-3.5">
            <span className="flex flex-col items-center">
              <span
                aria-hidden="true"
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 text-xs font-bold ${step.status === "Cancelled" ? "border-error bg-error text-white" : DOT[step.state]}`}
              >
                {step.state === "done" ? <CheckIcon size={14} /> : step.status === "Cancelled" ? <CloseIcon size={14} /> : <span className="h-2 w-2 rounded-full bg-current" />}
              </span>
              {index < steps.length - 1 ? <span aria-hidden="true" className={`w-0.5 flex-1 ${step.state === "done" ? "bg-success" : "bg-line"}`} /> : null}
            </span>
            <span className={`mb-3 flex flex-1 flex-col gap-0.5 rounded-control px-3.5 py-2 ${isCurrent ? "border border-orange/35 bg-orange-soft/65 shadow-soft" : ""} ${step.state === "upcoming" ? "text-ink-muted" : ""}`}>
              <b className="text-[15px]">{t(step.status)}</b>
              {step.at ? <span className="text-start text-xs font-medium tabular-nums text-ink-muted">{formatDateTime(step.at, locale)}</span> : null}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
