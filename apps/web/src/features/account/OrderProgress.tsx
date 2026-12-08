import { useTranslations } from "next-intl";
import { trackingSteps, type TrackingStep } from "@/features/tracking/tracking-steps";
import type { Order } from "./account-api";

const BAR: Record<TrackingStep["state"], string> = { done: "bg-success", current: "bg-orange step-pulse", upcoming: "bg-sunken ring-1 ring-line ring-inset" };
const LABEL: Record<TrackingStep["state"], string> = { done: "text-ink", current: "font-bold text-orange-text", upcoming: "text-ink-muted" };

/**
 * A compact progress strip for an order card: one bar per step with its name under it (names from a small tablet up; the card's
 * status pill names the current step on a phone).
 */
export function OrderProgress({ order }: { order: Pick<Order, "status" | "fulfillmentMethod" | "timeline"> }) {
  const t = useTranslations("orderStatus");
  const steps = trackingSteps(order.status, order.fulfillmentMethod, order.timeline);
  if (steps.length === 0) return null;

  return (
    <ol className="m-0 grid list-none gap-1.5 p-0" style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` }}>
      {steps.map((step) => (
        <li key={step.status} aria-current={step.state === "current" ? "step" : undefined} className="flex min-w-0 flex-col gap-1.5">
          <span aria-hidden="true" className={`h-1.5 rounded-full ${step.status === "Cancelled" ? "bg-error" : BAR[step.state]}`} />
          <span className={`truncate text-[11.5px] font-medium max-sm:sr-only ${step.status === "Cancelled" ? "font-bold text-error-text" : LABEL[step.state]}`}>{t(step.status)}</span>
        </li>
      ))}
    </ol>
  );
}
